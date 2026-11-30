function connectProgressSync(drive) {
  const el = (id) => document.getElementById(id);
  const editDialog = el('progressDialog');
  const historyDialog = el('progressHistoryDialog');
  const percentInput = el('progressPercent');
  const percentValue = el('progressPercentValue');
  const schema = 'siteplan-progress-v1';
  const { fields, parseLink, linkText, types } = siteplanTaskFields;
  const fieldEntries = Object.entries(fields);
  const authorKey = 'siteplan_progress_author';
  const validDate = (value) => value === '' || (
    typeof value === 'string' && /^(?:19|20|21)\d\d-\d\d-\d\d$/.test(value)
    && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value
  );
  let active;
  let draft;
  let saving = false;

  function refreshPercentValue() {
    percentValue.textContent = percentInput.value + '%';
  }

  function supported(project) {
    return project?.driveRef && project.sourceType.startsWith('MS Project')
      && drive.validId(project.driveRef.file.id) && drive.validId(project.driveRef.path.at(-1)?.id)
      && new Set(project.tasks.map((task) => String(task.uid))).size === project.tasks.length;
  }

  function canWrite(state) {
    return Boolean(state?.ref && drive.user() && state.ref.path.at(-1).canAddChildren && state.ref.file.capabilities?.canEdit);
  }

  function refreshControls() {
    el('progressToolbar').classList.toggle('hidden', !active?.ref);
    el('progressMode').hidden = !canWrite(active);
    el('progressMode').textContent = drive.writerActive() ? ui('Tắt cập nhật') : ui('Bật cập nhật');
    el('progressMode').setAttribute('aria-pressed', String(drive.writerActive()));
    refreshTask();
  }

  function currentTask() {
    return active?.project.tasks.find((item) => String(item.uid) === String(AppState.detailUid));
  }

  function refreshTask() {
    const task = currentTask();
    const events = task ? active.history.get(String(task.uid)) : undefined;
    const last = events?.at(-1);
    const leaf = task && !task.hasChildren && !task.summary;
    const editable = leaf && active.ready && (!active.ref || canWrite(active));
    const direct = editable && (!active.ref || drive.writerActive());
    el('progressTask').hidden = !task;
    el('progressEdit').hidden = !editable;
    el('progressEdit').textContent = direct ? ui('Cập nhật công việc') : ui('Bật cập nhật để chỉnh sửa');
    el('progressHistory').hidden = !last;
    el('progressTaskLatest').textContent = !leaf
      ? ui('Hạng mục tổng lấy % từ các công việc cấp chi tiết khi có cập nhật.')
      : last ? ui('Cập nhật ') + formatDateFull(last.createdTime) + ' · ' + last.author
      : !active.ref ? ui('Tệp trên thiết bị · thay đổi lưu trong ứng dụng trên máy này.')
      : !active.ready ? ui('Đang chờ đồng bộ dữ liệu.')
      : !canWrite(active) ? ui('Chế độ xem · tài khoản cần quyền chỉnh sửa tệp và thư mục trên Drive.')
      : ui('Có thể cập nhật công việc này.');
    if (historyDialog.open) renderHistory();
  }

  function resetProject() {
    active?.sync?.abort();
    active?.write?.abort();
    active = undefined;
    draft = undefined;
    saving = false;
    el('progressSave').disabled = false;
    el('progressCancel').disabled = false;
    el('progressForm').reset();
    refreshPercentValue();
    el('progressFormStatus').textContent = '';
    el('progressEditName').textContent = '';
    el('progressHistoryRows').replaceChildren();
    if (editDialog.open) editDialog.close();
    if (historyDialog.open) historyDialog.close();
    el('progressStatus').textContent = '';
    el('progressRefresh').disabled = false;
    const project = AppState.currentProject;
    const shared = supported(project);
    if (shared || (project && !project.drive)) {
      active = {
        project,
        ref: shared ? project.driveRef : null,
        originals: new Map(project.tasks.map((task) => [String(task.uid), task])),
        originalSummary: project.summaryTask,
        records: new Map(),
        confirmed: new Map(),
        history: new Map(),
        ready: !shared,
        latest: 0,
        lastFullScan: 0
      };
      if (shared) el('progressStatus').textContent = ui('Đang tải cập nhật từ Drive…');
    }
    refreshControls();
    if (shared) syncProgress();
  }

  function decode(file) {
    try {
      const data = JSON.parse(file.description);
      if (data.schema !== schema || !drive.validId(file.id) || !Number.isFinite(Date.parse(file.createdTime))
        || typeof data.uid !== 'string' || data.uid.length > 80 || typeof data.author !== 'string'
        || !data.patch || typeof data.patch !== 'object') return null;
      const patch = {};
      const src = data.patch;
      if (Number.isInteger(src.percentComplete) && src.percentComplete >= 0 && src.percentComplete <= 100) {
        patch.percentComplete = src.percentComplete;
      }
      if (typeof src.name === 'string' && src.name.trim() && src.name.length <= 180) patch.name = src.name;
      if (typeof src.notes === 'string' && src.notes.length <= 1000) patch.notes = src.notes;
      if (validDate(src.start) && validDate(src.finish) && (!src.start || !src.finish || src.start <= src.finish)) {
        patch.start = src.start;
        patch.finish = src.finish;
      }
      for (const [key, field] of fieldEntries) {
        if (typeof src[key] === 'string' && src[key].length <= field.limit) patch[key] = src[key].trim();
      }
      if (Array.isArray(src.predecessors) && src.predecessors.length <= 100
        && src.predecessors.every(link => link && typeof link.uid === 'string' && link.uid.length <= 80
          && types.includes(link.type) && Number.isFinite(link.lagDays) && Math.abs(link.lagDays) <= 36500
          && typeof link.lagLabel === 'string' && /^(?:-?\d+(?:\.\d+)?%)?$/.test(link.lagLabel) && link.lagLabel.length <= 20)) {
        patch.predecessors = src.predecessors.map(({ uid, type, lagDays, lagLabel }) => ({ uid, type, lagDays, lagLabel }));
      }
      if (!Object.keys(patch).length) return null;
      return { uid: data.uid, author: data.author.slice(0, 120), patch, createdTime: file.createdTime, id: file.id };
    } catch {
      return null;
    }
  }

  async function syncProgress(force = false) {
    const state = active;
    if (!state?.ref || state.sync || !navigator.onLine) {
      if (state?.ref && !navigator.onLine) el('progressStatus').textContent = ui('Ngoại tuyến · đang xem bản đã tải.');
      return;
    }
    const request = state.sync = new AbortController();
    const timeout = setTimeout(() => request.abort(), 12000);
    const { path, file } = state.ref;
    const folder = path.at(-1);
    const full = force || !state.ready || Date.now() - state.lastFullScan > 300000;
    const windowStart = !full && state.latest ? new Date(state.latest - 120000).toISOString() : '';
    const records = new Map(windowStart ? state.records : []);
    const params = {
      q: `'${folder.id}' in parents and trashed = false and appProperties has { key='siteplan_progress' and value='${file.id}' }`,
      fields: 'nextPageToken,incompleteSearch,files(id,createdTime,description)',
      pageSize: '100',
      supportsAllDrives: 'true',
      includeItemsFromAllDrives: 'true',
      corpora: folder.driveId ? 'drive' : 'user'
    };
    if (folder.driveId) params.driveId = folder.driveId;
    if (windowStart) params.q += ` and createdTime >= '${windowStart}'`;
    el('progressRefresh').disabled = true;
    try {
      do {
        const response = await drive.read('files', params, path, request.signal);
        const data = await response.json();
        if (data.incompleteSearch) throw new Error(ui('Google Drive chưa trả về đầy đủ dữ liệu.'));
        for (const file of data.files || []) {
          const record = decode(file);
          if (record && state.originals.has(record.uid)) {
            records.set(record.id, record);
            state.latest = Math.max(state.latest, Date.parse(record.createdTime));
          }
          if (file.id) state.confirmed.delete(file.id);
        }
        params.pageToken = data.nextPageToken;
      } while (params.pageToken);
      if (active !== state || request.signal.aborted) return;
      for (const [id, record] of state.confirmed) records.set(id, record);
      state.ready = true;
      if (full) state.lastFullScan = Date.now();
      applyRecords(state, records);
      refreshTask();
      el('progressStatus').textContent = ui('Đã đồng bộ ') + new Date().toLocaleTimeString(siteplanLocale, { hour: '2-digit', minute: '2-digit' });
    } catch (error) {
      if (active === state) {
        el('progressStatus').textContent = ui('Chưa đồng bộ được. Bấm Đồng bộ để thử lại.');
        drive.readError(error);
      }
    } finally {
      clearTimeout(timeout);
      if (state.sync === request) state.sync = undefined;
      if (active === state) el('progressRefresh').disabled = false;
    }
  }

  function wouldCreateCycle(uid, links, graph) {
    const visited = new Set();
    const remaining = links.map(link => link.uid);
    while (remaining.length) {
      const next = remaining.pop();
      if (next === uid) return true;
      if (visited.has(next)) continue;
      visited.add(next);
      for (const link of graph.get(next) || []) remaining.push(String(link.uid));
    }
    return false;
  }

  function applyRecords(state, records) {
    const unchanged = records.size === state.records.size && [...records].every(([id, value]) => {
      const old = state.records.get(id);
      return old && old.uid === value.uid && old.createdTime === value.createdTime
        && old.author === value.author && JSON.stringify(old.patch) === JSON.stringify(value.patch);
    });
    if (unchanged) return;
    state.records = records;
    const history = new Map();
    const ordered = [...records.values()].sort((a, b) =>
      Date.parse(a.createdTime) - Date.parse(b.createdTime) || a.id.localeCompare(b.id, 'en'));
    const graph = new Map([...state.originals].map(([uid, task]) => [uid, task.predecessors]));
    for (const record of ordered) {
      const original = state.originals.get(record.uid);
      if (!original || original.hasChildren || original.summary) continue;
      const patch = { ...record.patch };
      if ('predecessors' in patch) {
        const ids = new Set(patch.predecessors.map(link => link.uid));
        if (ids.size !== patch.predecessors.length || [...ids].some(uid => !graph.has(uid))
          || wouldCreateCycle(record.uid, patch.predecessors, graph)) delete patch.predecessors;
        else graph.set(record.uid, patch.predecessors);
      }
      if (!Object.keys(patch).length) continue;
      if (!history.has(record.uid)) history.set(record.uid, []);
      history.get(record.uid).push({ ...record, patch });
    }
    state.history = history;
    state.project.tasks = state.project.tasks.map((task) => {
      const uid = String(task.uid);
      const original = state.originals.get(uid);
      if (!original || original.summary || original.hasChildren) return original || task;
      const revisions = history.get(uid) || [];
      const merged = { ...original };
      for (const { patch } of revisions) {
        const next = { ...patch };
        if ('start' in next && next.start === inputDate(merged.start)) delete next.start;
        if ('finish' in next && next.finish === inputDate(merged.finish)) delete next.finish;
        Object.assign(merged, next);
      }
      return merged;
    });
    updateSummaryProgress(state);
    renderAll();
    if (AppState.detailUid) openTaskDetail(AppState.detailUid);
    else refreshTask();
  }

  function updateSummaryProgress(state) {
    const project = state.project;
    const rollups = new Map();
    const amendedParents = new Set();
    const root = { duration: 0, progress: 0 };
    let projectAmended = false;
    for (const task of project.tasks) {
      if (task.summary || task.hasChildren) continue;
      const duration = Math.max(1, task.duration || 1);
      const progress = duration * task.percentComplete;
      const amended = task.percentComplete !== state.originals.get(String(task.uid)).percentComplete;
      root.duration += duration;
      root.progress += progress;
      projectAmended ||= amended;
      let uid = task.parentUid;
      while (uid) {
        const key = String(uid);
        if (!rollups.has(key)) rollups.set(key, { duration: 0, progress: 0 });
        const sum = rollups.get(key);
        sum.duration += duration;
        sum.progress += progress;
        if (amended) amendedParents.add(key);
        uid = state.originals.get(key)?.parentUid;
      }
    }
    const percent = (sum) => Math.round(sum.progress / sum.duration);
    if (state.originalSummary) {
      project.summaryTask = projectAmended
        ? { ...state.originalSummary, percentComplete: percent(root) }
        : state.originalSummary;
    }
    for (let i = 0; i < project.tasks.length; i++) {
      const task = project.tasks[i];
      const key = String(task.uid);
      if (amendedParents.has(key)) project.tasks[i] = { ...task, percentComplete: percent(rollups.get(key)) };
    }
  }

  function inputDate(value) {
    const day = scheduleDay(value);
    return day == null ? '' : dateInputValue(day);
  }

  function editValues(task) {
    return {
      name: String(task.name || '').slice(0, 180),
      percentComplete: Number(task.percentComplete) || 0,
      start: inputDate(task.start),
      finish: inputDate(task.finish),
      notes: String(task.notes || '').slice(0, 1000),
      ...Object.fromEntries(fieldEntries.map(([key]) => [key, String(task[key] ?? '')])),
      predecessorText: predecessorText(task.predecessors)
    };
  }

  function predecessorText(links = []) {
    const byUid = new Map(active.project.tasks.map(task => [String(task.uid), task.id]));
    return links.map(link => linkText(byUid.get(String(link.uid)) ?? '#' + link.uid, link)).join(', ');
  }

  function readPredecessors(value) {
    const tasks = active.project.tasks;
    const byId = new Map();
    for (const task of tasks) {
      const id = String(task.id);
      byId.set(id, byId.has(id) ? null : String(task.uid));
    }
    const links = value ? value.split(/[,;\n]/).map(part => parseLink(part, byId)) : [];
    if (links.length > 100 || links.some(link => !link?.uid)) {
      throw new Error(ui('Liên kết không hợp lệ. Hãy dùng STT trong dự án, ví dụ 12FS+2d, 15SS.'));
    }
    if (new Set(links.map(link => link.uid)).size !== links.length) {
      throw new Error(ui('Một công việc chỉ được chọn một lần trong danh sách liên kết trước.'));
    }
    const graph = new Map(tasks.map(task => [String(task.uid), task.predecessors]));
    if (wouldCreateCycle(draft.uid, links, graph)) {
      throw new Error(ui('Liên kết này tạo vòng lặp giữa các công việc.'));
    }
    return links;
  }

  function readInput() {
    const name = el('progressTaskName').value.trim();
    if (!name || name.length > 180) throw new Error(ui('Tên công việc phải có từ 1 đến 180 ký tự.'));
    const percentComplete = percentInput.valueAsNumber;
    const start = el('progressStart').value;
    const finish = el('progressFinish').value;
    const notes = el('progressNotes').value;
    if (!Number.isInteger(percentComplete) || percentComplete < 0 || percentComplete > 100) {
      throw new Error(ui('Nhập % hoàn thành là số nguyên từ 0 đến 100.'));
    }
    if (!validDate(start) || !validDate(finish) || start && finish && start > finish) {
      throw new Error(ui('Ngày bắt đầu phải trước hoặc bằng ngày kết thúc.'));
    }
    const values = { name, percentComplete, start, finish, notes };
    for (const [key, field] of fieldEntries) {
      const value = el('edit-' + key).value.trim();
      if (value === draft.original[key]) continue;
      if (value.length > field.limit) throw new Error(ui('Thông số vượt quá độ dài cho phép.'));
      values[key] = value;
    }
    const linkInput = el('edit-predecessors').value.trim();
    if (linkInput !== draft.original.predecessorText) values.predecessors = readPredecessors(linkInput);
    return values;
  }

  function formPatch(values, old) {
    const patch = {};
    if (values.name !== old.name.trim()) patch.name = values.name;
    if (values.percentComplete !== old.percentComplete) patch.percentComplete = values.percentComplete;
    if (values.notes !== old.notes) patch.notes = values.notes;
    for (const [key] of fieldEntries) {
      if (key in values) patch[key] = values[key];
    }
    if ('predecessors' in values) patch.predecessors = values.predecessors;
    if (values.start !== old.start || values.finish !== old.finish) {
      patch.start = values.start;
      patch.finish = values.finish;
    }
    return patch;
  }

  function renderHistory() {
    const task = currentTask();
    const rows = task ? active.history.get(String(task.uid)) || [] : [];
    el('progressHistoryRows').innerHTML = rows.slice(-30).reverse().map((entry) => {
      const patch = entry.patch;
      const parts = [];
      if ('name' in patch) parts.push(ui('Tên công việc: ') + patch.name);
      if ('percentComplete' in patch) parts.push(ui('Hoàn thành ') + patch.percentComplete + '%');
      if ('start' in patch) parts.push(ui('Bắt đầu ') + (patch.start || '—') + ui(' · Kết thúc ') + (patch.finish || '—'));
      if ('notes' in patch) parts.push(patch.notes ? ui('Ghi chú: ') + patch.notes : ui('Đã xóa ghi chú'));
      for (const [key, field] of fieldEntries) {
        if (key in patch) parts.push(ui(field.label) + ' · ' + (patch[key] || '—'));
      }
      if ('predecessors' in patch) parts.push(ui('Liên kết trước') + ' · ' + (predecessorText(patch.predecessors) || '—'));
      return `<article class="field-card text-sm"><strong>${escapeHTML(entry.author)}</strong>
        <p class="text-xs">${escapeHTML(formatDateFull(entry.createdTime))}</p>
        <p class="mt-1 whitespace-pre-wrap break-words">${escapeHTML(parts.join('\n'))}</p></article>`;
    }).join('') || uiMarkup('<p>Chưa có cập nhật.</p>');
  }

  async function saveProgress(event) {
    event.preventDefault();
    if (saving || !active || !draft || draft.state !== active) return;
    if (!active.ref) return saveLocalProgress(active, draft);
    if (!canWrite(active) || !drive.writerActive()) return;
    const state = active;
    const editing = draft;
    const info = el('progressFormStatus');
    const name = el('progressAuthor').value.trim().slice(0, 60);
    const account = drive.user();
    const author = (name || account.emailAddress || account.displayName || 'Google').slice(0, 120);
    const request = state.write = new AbortController();
    const timeout = setTimeout(() => request.abort(), 20000);
    try {
      if (!navigator.onLine) throw new Error(ui('Cần có mạng để lưu lên Drive.'));
      const patch = formPatch(readInput(), editing.original);
      if (!Object.keys(patch).length) throw new Error(ui('Chưa có thay đổi để lưu.'));
      const description = JSON.stringify({ schema, uid: editing.uid, author, patch });
      saving = true;
      el('progressSave').disabled = true;
      el('progressCancel').disabled = true;
      info.textContent = ui('Đang lưu lên Drive…');
      const { path, file } = state.ref;
      if (editing.pending?.description !== description) {
        const data = await (await drive.write('files/generateIds', { count: '1', space: 'drive', type: 'files' }, path, request.signal)).json();
        if (!drive.validId(data.ids?.[0])) throw new Error(ui('Drive chưa cấp mã lưu. Hãy thử lại.'));
        editing.pending = { id: data.ids[0], description };
      }
      const { id } = editing.pending;
      const fields = 'id,description,createdTime,parents,appProperties';
      let saved;
      try {
        saved = await (await drive.write('files', { supportsAllDrives: 'true', fields }, path, request.signal, {
          id,
          name: 'SitePlan - cập nhật ' + editing.uid + ' - ' + id + '.json',
          parents: [path.at(-1).id],
          description,
          appProperties: { siteplan_progress: file.id },
          mimeType: 'application/octet-stream'
        })).json();
      } catch (error) {
        if (error.status !== 409) throw error;
        saved = await (await drive.write('files/' + id, { supportsAllDrives: 'true', fields }, path, request.signal)).json();
      }
      if (active !== state) return;
      const record = decode(saved);
      if (!record || saved.id !== id || saved.description !== description
        || !saved.parents?.includes(path.at(-1).id) || saved.appProperties?.siteplan_progress !== file.id) {
        throw new Error(ui('Drive chưa xác nhận được bản cập nhật. Bấm lưu lại để kiểm tra.'));
      }
      state.confirmed.set(id, record);
      applyRecords(state, new Map([...state.records, [id, record]]));
      try { localStorage.setItem(authorKey, name); } catch {}
      editDialog.close();
      const applied = state.history.get(record.uid)?.find(entry => entry.id === record.id);
      if (patch.predecessors && !applied?.patch.predecessors) {
        showToast(ui('Liên kết chưa được áp dụng vì các liên kết trên Drive đã thay đổi.'), 'info');
      } else {
        showToast(ui('Đã lưu cập nhật lên Google Drive.'), 'success');
      }
      el('progressStatus').textContent = ui('Đã lưu lên Drive');
      syncProgress();
    } catch (error) {
      if (active === state) {
        info.textContent = error.name === 'AbortError'
          ? ui('Drive chưa xác nhận. Bấm lưu lại để kiểm tra.')
          : error.status === 401 ? ui('Phiên chỉnh sửa đã hết hạn. Đóng biểu mẫu rồi bật lại chế độ cập nhật.') : error.message;
      }
    } finally {
      clearTimeout(timeout);
      if (active === state) {
        state.write = undefined;
        saving = false;
        el('progressSave').disabled = false;
        el('progressCancel').disabled = false;
      }
    }
  }

  async function saveLocalProgress(state, editing) {
    const info = el('progressFormStatus');
    try {
      const patch = formPatch(readInput(), editing.original);
      if (!Object.keys(patch).length) throw new Error(ui('Chưa có thay đổi để lưu.'));
      if ('start' in patch && patch.start === editing.original.start) delete patch.start;
      if ('finish' in patch && patch.finish === editing.original.finish) delete patch.finish;
      const project = state.project;
      const updated = {
        ...project,
        tasks: project.tasks.map((task) => String(task.uid) === editing.uid ? { ...task, ...patch } : task),
        updatedAt: new Date().toISOString()
      };
      updateSummaryProgress({ ...state, project: updated });
      saving = true;
      el('progressSave').disabled = true;
      el('progressCancel').disabled = true;
      if (!await ProjectDB.saveProject(updated)) throw new Error(ui('Chưa lưu được trên thiết bị. Kiểm tra quyền lưu của trình duyệt.'));
      if (active !== state) return;
      Object.assign(project, updated);
      renderAll();
      openTaskDetail(editing.uid);
      editDialog.close();
      showToast(ui('Đã lưu thay đổi trên thiết bị.'), 'success');
    } catch (error) {
      if (active === state) info.textContent = error.message;
    } finally {
      if (active === state) {
        saving = false;
        el('progressSave').disabled = false;
        el('progressCancel').disabled = false;
      }
    }
  }

  el('progressMode').addEventListener('click', () => {
    if (canWrite(active)) drive.requestEditing(active.project);
  });
  el('progressRefresh').addEventListener('click', () => syncProgress(true));
  el('progressEdit').addEventListener('click', () => {
    const task = currentTask();
    if (!task || !active.ready || task.summary || task.hasChildren) return;
    if (active.ref && !drive.writerActive()) {
      if (canWrite(active)) drive.requestEditing(active.project);
      return;
    }
    el('progressAuthorLabel').classList.toggle('hidden', !active.ref);
    el('progressSave').textContent = active.ref ? ui('Lưu và đồng bộ') : ui('Lưu trên thiết bị');
    el('progressSaveHint').textContent = active.ref
      ? ui('Lưu thay đổi vào Drive. Ngày sửa dùng để theo dõi trên app.')
      : ui('Lưu vào ứng dụng trên máy này. Muốn chia sẻ, hãy mở tệp tiến độ từ Google Drive.');
    draft = { state: active, uid: String(task.uid), original: editValues(task) };
    const values = draft.original;
    el('progressEditName').textContent = task.wbs + ' · ' + task.name;
    el('progressTaskName').value = values.name;
    percentInput.value = values.percentComplete;
    refreshPercentValue();
    el('progressStart').value = values.start;
    el('progressFinish').value = values.finish;
    el('progressNotes').value = values.notes;
    for (const [key] of fieldEntries) el('edit-' + key).value = values[key];
    el('edit-resourceNote').placeholder = siteplanTaskFields.resourceText({ uid: task.uid }, siteplanTaskFields.resourceIndex(active.project));
    el('edit-predecessors').value = values.predecessorText;
    el('progressFormStatus').textContent = '';
    try { el('progressAuthor').value = localStorage.getItem(authorKey) || ''; } catch {}
    editDialog.showModal();
  });
  percentInput.addEventListener('input', refreshPercentValue);
  el('progressForm').addEventListener('submit', saveProgress);
  el('progressCancel').addEventListener('click', () => editDialog.close());
  editDialog.addEventListener('cancel', (event) => { if (saving) event.preventDefault(); });
  editDialog.addEventListener('close', () => { draft = undefined; });
  el('progressHistory').addEventListener('click', () => {
    renderHistory();
    historyDialog.showModal();
  });
  document.addEventListener('siteplan:editor', () => {
    refreshControls();
    if (active?.ref && !drive.writerActive() && editDialog.open && !saving) editDialog.close();
  });
  document.addEventListener('siteplan:project', resetProject);
  document.addEventListener('siteplan:detail', refreshTask);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) syncProgress(); });
  window.addEventListener('online', () => syncProgress());
  setInterval(() => { if (!document.hidden) syncProgress(); }, 15000);
}
