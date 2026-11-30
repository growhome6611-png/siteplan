const DAY_MS = 86400000;
const fieldEl = (id) => document.getElementById(id);
const monthLabel = new Intl.DateTimeFormat('vi-VN', { month: 'long', year: 'numeric', timeZone: 'UTC' });

function scheduleDay(value) {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const timestamp = Date.parse(value);
    return Number.isFinite(timestamp) ? timestamp / DAY_MS : null;
  }
  const date = parseFlexibleDate(value);
  if (!date) return null;
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS;
}

function shortDay(day) {
  if (day === null) return '—';
  const iso = dateInputValue(day);
  return iso.slice(8, 10) + '/' + iso.slice(5, 7);
}

AppState.todayArea = '';
AppState.chartColumns = null;
AppState.chartLinks = true;
AppState.chartFocus = '';
let chartOrigin = { key: '' };
let comparedVersions;

function showScheduleTab(tab) {
  AppState.activeTab = tab;
  renderAll();
}

function renderGanttChart(tasks) {
  const canvas = fieldEl('ganttCanvas');
  const wrapper = fieldEl('ganttWrapper');
  const project = AppState.currentProject;
  const full = AppState.chartColumns ?? (wrapper.clientWidth >= 780);
  fieldEl('chartColumns').setAttribute('aria-pressed', String(full));
  fieldEl('chartCriticalLegend').classList.toggle('hidden', project.sourceType.startsWith('MS Project MPP'));

  if (!tasks.length) {
    chartOrigin = { key: '' };
    fieldEl('chartToday').disabled = true;
    fieldEl('chartDate').disabled = true;
    fieldEl('chartPrintOpen').disabled = true;
    canvas.innerHTML = '<p class="p-6 text-sm">Không có công việc phù hợp.</p>';
    return;
  }

  const wholeProject = AppState.filter === 'all' && !AppState.searchQuery.trim();
  const rows = (wholeProject && project.summaryTask ? [project.summaryTask, ...tasks] : tasks)
    .map((task) => ({ task, start: scheduleDay(task.start), finish: scheduleDay(task.finish) }));
  let minDate = Infinity;
  let maxDate = -Infinity;
  for (const { start, finish } of rows) {
    if (start !== null) minDate = Math.min(minDate, start);
    if (finish !== null) maxDate = Math.max(maxDate, finish);
  }

  const now = scheduleDay(new Date());
  const hasDates = Number.isFinite(minDate) && Number.isFinite(maxDate) && minDate <= maxDate;
  const first = hasDates ? minDate - 4 : now - 4;
  const last = hasDates ? Math.max(first + 8, maxDate + 6) : now + 6;
  fieldEl('chartDate').disabled = !hasDates;
  fieldEl('chartPrintOpen').disabled = !hasDates;
  if (hasDates) {
    fieldEl('chartDate').min = dateInputValue(minDate);
    fieldEl('chartDate').max = dateInputValue(maxDate);
  }
  const density = { day: 41, week: 11, month: 3.4 }[AppState.ganttZoom];
  const scale = Math.min(density, 115000 / (last - first));
  const x = (day) => Math.round((day - first) * scale);
  const width = Math.max(430, x(last) + 48);
  const step = AppState.ganttZoom === 'day' ? 1 : 7;
  const ticks = [];
  const months = [];
  const monthStart = new Date(first * DAY_MS);
  monthStart.setUTCDate(1);
  while (monthStart.valueOf() / DAY_MS <= last) {
    const left = Math.max(0, x(monthStart.valueOf() / DAY_MS));
    const name = monthLabel.format(monthStart);
    monthStart.setUTCMonth(monthStart.getUTCMonth() + 1);
    months.push({ left, width: Math.min(width, x(monthStart.valueOf() / DAY_MS)) - left, name });
  }
  if (AppState.ganttZoom === 'month' || scale < 1.5) {
    months.forEach(({ left }) => ticks.push({ left, label: '' }));
  } else {
    let day = first;
    if (step === 7) day += (8 - new Date(day * DAY_MS).getUTCDay()) % 7;
    for (; day <= last; day += step) ticks.push({ left: x(day), label: shortDay(day) });
  }

  const todayX = now >= first && now <= last ? x(now) : null;
  const bars = new Map();
  const rowHeight = 38;
  const rowsHtml = rows.map(({ task, start, finish }, index) => {
    const isSummary = task.hasChildren || task.summary;
    const isProject = task === project.summaryTask;
    const indent = Math.min(full ? 62 : 26, Math.max(0, (task.outlineLevel || 1) - 1) * (full ? 13 : 7));
    const collapsed = AppState.collapsedIds.has(task.uid);
    const duration = Number.isFinite(task.duration) ? task.duration + ' ngày' : '—';
    const pct = Math.max(0, Math.min(100, Number(task.percentComplete) || 0));
    let bar = '';
    if (start !== null && finish !== null && finish >= start) {
      const milestone = Boolean(task.milestone);
      const left = x(start);
      const right = left + (milestone ? 10 : Math.max(5, x(finish + 1) - left));
      bars.set(task.uid, { left, right, y: index * rowHeight + rowHeight / 2 });
      const title = milestone ? 'Mốc tiến độ' : duration + ' · ' + pct + '%';
      const endLabel = milestone ? shortDay(finish) : duration !== '—' ? shortDay(finish) + ' · ' + duration : shortDay(finish);
      bar = `<span class="gantt-mark start" style="left:${left - 4}px">${shortDay(start)}</span>
        <span class="gantt-bar ${task.critical && !isSummary ? 'gantt-critical' : ''} ${milestone ? 'gantt-milestone' : ''}" title="${title}" style="left:${left}px;width:${right - left}px"><span style="width:${pct}%"></span></span>
        <span class="gantt-mark" style="left:${right + 5}px">${endLabel}</span>`;
    }
    const name = escapeHTML(isProject ? '总进度 / TỔNG TIẾN ĐỘ' : task.name);
    return `<div class="gantt-row ${isSummary ? 'gantt-summary' : ''}" data-uid="${escapeHTML(task.uid)}" data-selected="${task.uid === AppState.chartFocus}" ${isProject ? 'data-project-row' : ''}>
      <div class="gantt-cells">
        <span class="gantt-extra" title="${escapeHTML(task.wbs || '')}">${escapeHTML(task.id || '—')}</span>
        <div class="gantt-name-cell" style="padding-left:${4 + indent}px">
          ${task.hasChildren ? `<button type="button" class="gantt-toggle" data-chart-toggle aria-expanded="${!collapsed}" aria-label="${collapsed ? 'Mở rộng' : 'Thu gọn'} ${name}">${collapsed ? '+' : '−'}</button>` : ''}
          ${isProject ? `<span class="gantt-tree-name">${name}</span>` : `<button type="button" class="gantt-tree-name" title="${name}">${name}</button>`}
        </div>
        <span class="gantt-extra">${shortDay(start)}</span>
        <span class="gantt-extra">${duration}</span>
        <span class="gantt-extra">${shortDay(finish)}</span>
      </div>
      <div class="gantt-lane">${bar}</div>
    </div>`;
  }).join('');

  const height = rows.length * rowHeight;
  const axis = `<div class="gantt-head">
    <div class="gantt-cells">
      <span class="gantt-extra"><span lang="zh-Hans">序号</span>STT</span>
      <span class="gantt-name-cell"><span lang="zh-Hans">工作内容</span>Nội dung công việc</span>
      <span class="gantt-extra"><span lang="zh-Hans">开始</span>Bắt đầu</span>
      <span class="gantt-extra"><span lang="zh-Hans">工期</span>Thời lượng</span>
      <span class="gantt-extra"><span lang="zh-Hans">完成</span>Kết thúc</span>
    </div>
    <div class="gantt-axis">
      ${months.map((month) => `<span class="gantt-month" style="left:${month.left}px;width:${month.width}px">${month.name}</span>`).join('')}
      ${ticks.map((tick) => `<span class="gantt-tick" style="left:${tick.left}px">${tick.label}</span>`).join('')}
      ${todayX === null ? '' : `<span class="gantt-now-label" style="left:${todayX}px">Hôm nay</span>`}
    </div></div>`;
  const grid = `<svg class="gantt-overlay gantt-grid" width="${width}" height="${height}" aria-hidden="true">
    ${ticks.map(({ left }) => `<line x1="${left}" x2="${left}" y2="${height}"></line>`).join('')}
    ${todayX === null ? '' : `<line class="gantt-now" x1="${todayX}" x2="${todayX}" y2="${height}"></line>`}
  </svg>`;
  const links = AppState.chartLinks ? chartArrows(rows, bars, width, height) : '';
  canvas.innerHTML = `<div class="gantt-board" data-columns="${full ? 'full' : 'compact'}" style="--timeline-width:${width}px">${axis}<div class="gantt-body">${grid}${rowsHtml}${links}</div></div>`;
  const originKey = project.id + ':' + AppState.ganttZoom + ':' + full;
  if (chartOrigin.key !== originKey) {
    const cells = canvas.querySelector('.gantt-head .gantt-cells');
    const mobileFull = getComputedStyle(cells).position !== 'sticky';
    wrapper.scrollLeft = mobileFull ? 0 : Math.max(0, (todayX ?? 0) - 45);
    wrapper.scrollTop = 0;
  }
  chartOrigin = { key: originKey, todayX, bars, x, minDate, maxDate, rows };
  fieldEl('chartToday').disabled = todayX === null;
}

function chartArrows(rows, bars, width, height) {
  const paths = [];
  for (const { task } of rows) {
    const target = bars.get(task.uid);
    if (!target) continue;
    for (const relation of task.predecessors || []) {
      const source = bars.get(relation.uid);
      if (!source || source === target) continue;
      const type = relation.type || 'FS';
      const fromStart = type[0] === 'S';
      const toStart = type[1] !== 'F';
      const x1 = fromStart ? source.left : source.right;
      const x2 = toStart ? target.left : target.right;
      const out = x1 + (fromStart ? -8 : 8);
      const end = x2 + (toStart ? -7 : 7);
      const bendY = target.y + (source.y < target.y ? -11 : 11);
      paths.push(`<path d="M${x1},${source.y} H${out} V${bendY} H${end} V${target.y} H${x2}" marker-end="url(#ganttArrow)"></path>`);
    }
  }
  if (!paths.length) return '';
  return `<svg class="gantt-overlay gantt-relations" width="${width}" height="${height}" aria-hidden="true">
    <defs><marker id="ganttArrow" viewBox="0 0 8 8" markerWidth="6" markerHeight="6" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z"></path></marker></defs>
    ${paths.join('')}</svg>`;
}

function goToGanttTask(uid) {
  AppState.collapsedIds.clear();
  AppState.allCollapsed = false;
  AppState.searchQuery = '';
  AppState.filter = 'all';
  fieldEl('searchInput').value = '';
  fieldEl('clearSearchBtn').classList.add('hidden');
  fieldEl('toggleExpandAllBtn').textContent = 'Thu gọn';
  AppState.chartFocus = uid;
  showScheduleTab('gantt');
  const row = [...fieldEl('ganttCanvas').querySelectorAll('.gantt-row')].find((entry) => entry.dataset.uid === uid);
  if (!row) return;
  const wrapper = fieldEl('ganttWrapper');
  const headHeight = fieldEl('ganttCanvas').querySelector('.gantt-head').offsetHeight;
  const top = row.offsetTop + fieldEl('ganttCanvas').querySelector('.gantt-body').offsetTop;
  wrapper.scrollTop = Math.max(0, top - headHeight - 40);
  const bar = chartOrigin.bars.get(uid);
  if (bar) {
    const cells = row.querySelector('.gantt-cells');
    const movable = getComputedStyle(cells).position !== 'sticky' ? cells.offsetWidth : 0;
    wrapper.scrollLeft = Math.max(0, bar.left + movable - 38);
  }
  wrapper.scrollIntoView({ block: 'nearest' });
}

const todayGroupDefs = [
  ['active', 'Đang theo kế hoạch hôm nay'],
  ['due', 'Đến hạn trong 7 ngày'],
  ['late', 'Quá hạn']
];

function getTodayRows(project) {
  const today = scheduleDay(new Date());
  const byUid = new Map(project.tasks.map((task) => [task.uid, task]));
  const areas = project.tasks.filter((task) => !task.parentUid && (task.hasChildren || task.summary));
  const select = fieldEl('todayArea');
  const choice = AppState.todayArea;
  if (select.dataset.project !== project.id) {
    select.replaceChildren(new Option('Tất cả hạng mục', ''), ...areas.map((task) => new Option(task.wbs + ' · ' + task.name, task.uid)));
    select.dataset.project = project.id;
  }
  select.value = choice;
  const groups = { active: [], due: [], late: [] };
  for (const task of project.tasks) {
    if (task.hasChildren || task.summary || task.percentComplete >= 100) continue;
    let parent = task;
    while (choice && parent && parent.uid !== choice) parent = byUid.get(parent.parentUid);
    if (choice && !parent) continue;
    const start = scheduleDay(task.start);
    const finish = scheduleDay(task.finish);
    if (finish === null || start !== null && finish < start) continue;
    const row = { task, finish };
    if (finish < today) groups.late.push(row);
    if (finish >= today && finish < today + 7) groups.due.push(row);
    if (start !== null && start <= today && finish >= today) groups.active.push(row);
  }
  Object.values(groups).forEach((rows) => rows.sort((a, b) => a.finish - b.finish));
  return groups;
}

function renderToday(project) {
  fieldEl('todayMeta').textContent = new Date().toLocaleDateString('vi-VN') + ' · Theo ngày và % hoàn thành trong bản đang xem';
  const groups = getTodayRows(project);
  fieldEl('todayGroups').innerHTML = todayGroupDefs.map(([key, label]) => {
    const rows = groups[key];
    const list = rows.map(({ task, finish }) => `<li class="field-task">
      <button class="field-task-name" type="button" data-task-detail="${escapeHTML(task.uid)}">
        <strong>${escapeHTML(task.name)}</strong><small>${escapeHTML(task.wbs)} · Hạn ${shortDay(finish)} · ${task.percentComplete}%</small>
      </button>
      <button type="button" class="field-button" data-go-gantt="${escapeHTML(task.uid)}" aria-label="Xem Gantt: ${escapeHTML(task.name)}">Gantt</button>
    </li>`).join('');
    return `<section class="field-card"><h3 class="mb-2 text-base font-extrabold">${label} (${rows.length})</h3>${list ? `<ul>${list}</ul>` : '<p class="text-sm">Không có công việc.</p>'}</section>`;
  }).join('');
}

function versionLabel(project) {
  return project.fileName || project.name;
}

function compareSchedules(previous, current) {
  const isProject = (item) => item.sourceType.startsWith('MS Project');
  if (!isProject(previous) || !isProject(current)) {
    throw new Error('Hãy chọn hai bản Microsoft Project MPP hoặc XML lưu từ cùng một dự án để đối chiếu theo UID.');
  }
  const before = new Map(previous.tasks.map((task) => [task.uid, task]));
  const after = new Map(current.tasks.map((task) => [task.uid, task]));
  if (before.size !== previous.tasks.length || after.size !== current.tasks.length) {
    throw new Error('Có UID trùng trong tệp. Hãy xuất lại hai bản từ Microsoft Project.');
  }
  if (!current.tasks.some((task) => before.has(task.uid))) {
    throw new Error('Hai bản không có công việc trùng UID. Hãy kiểm tra lại tệp đã chọn.');
  }
  const result = [];
  for (const task of current.tasks) {
    const old = before.get(task.uid);
    if (!old) {
      result.push({ task, label: 'Thêm mới', kind: 'added' });
      continue;
    }
    const changes = [];
    for (const [key, label] of [['start', 'Bắt đầu'], ['finish', 'Kết thúc']]) {
      const a = scheduleDay(old[key]);
      const b = scheduleDay(task[key]);
      if (a === b) continue;
      const dayChange = a !== null && b !== null ? b - a : null;
      const shift = dayChange === null ? '' : ` (${dayChange > 0 ? 'lùi' : 'sớm'} ${Math.abs(dayChange)} ngày)`;
      changes.push(`${label} ${shortDay(a)} → ${shortDay(b)}${shift}`);
    }
    if (old.percentComplete !== task.percentComplete) {
      changes.push(`Hoàn thành ${old.percentComplete}% → ${task.percentComplete}%`);
    }
    if (old.name !== task.name) changes.push('Đổi tên từ ' + old.name);
    if (changes.length) result.push({ task, label: changes.join(' · '), kind: 'changed' });
  }
  for (const task of previous.tasks) {
    if (!after.has(task.uid)) result.push({ task, label: 'Đã bỏ khỏi bản mới', kind: 'removed' });
  }
  return result;
}

function clearFieldState() {
  toggleExpandedChart(false);
  AppState.todayArea = '';
  fieldEl('planArea').replaceChildren();
  delete fieldEl('planArea').dataset.project;
  AppState.chartFocus = '';
  chartOrigin = { key: '' };
  comparedVersions = null;
  fieldEl('todayGroups').replaceChildren();
  fieldEl('resourceRows').replaceChildren();
  fieldEl('resourceSearch').value = '';
  fieldEl('chartDate').value = '';
  fieldEl('todayArea').replaceChildren();
  delete fieldEl('todayArea').dataset.project;
  for (const id of ['compareDialog', 'reportDialog', 'chartPrintDialog', 'planPrintDialog']) {
    const dialog = fieldEl(id);
    if (dialog.open) dialog.close();
  }
  for (const id of ['compareCurrent', 'compareStatus', 'compareResults', 'reportContent', 'chartPrintPages', 'planPrintContent', 'planRows']) {
    fieldEl(id).replaceChildren();
  }
}

function makeFieldReport(project) {
  const groups = getTodayRows(project);
  const compactRows = (rows) => rows.slice(0, 4).map(({ task, finish }) => `<tr>
    <td>${escapeHTML(task.wbs)} · ${escapeHTML(task.name)}</td><td>${shortDay(finish)}</td><td>${task.percentComplete}%</td></tr>`).join('');
  const area = fieldEl('todayArea').selectedOptions[0]?.textContent || 'Tất cả hạng mục';
  const diff = comparedVersions?.id === project.id ? comparedVersions : null;
  const importantChanges = diff?.changes.slice().sort((a, b) =>
    Number(Boolean(b.task.milestone || b.task.summary)) - Number(Boolean(a.task.milestone || a.task.summary))) || [];
  return `<h2 id="reportHeading" class="text-xl font-extrabold">Tóm tắt tiến độ công trường</h2>
    <p class="mt-2"><strong>${escapeHTML(project.name)}</strong></p>
    <p class="text-sm">Ngày xem ${new Date().toLocaleDateString('vi-VN')} · ${escapeHTML(area)}</p>
    <p class="text-sm">Tệp ${escapeHTML(versionLabel(project))} · ${escapeHTML(project.drive ? 'Sửa trên Drive ' + formatDateFull(project.updatedAt) : 'Mở trên thiết bị ' + formatDateFull(project.updatedAt))}</p>
    ${todayGroupDefs.filter(([key]) => key !== 'active').map(([key, label]) => `<h3>${label} (${groups[key].length})</h3>
      ${groups[key].length ? `<table><thead><tr><th>Công việc</th><th>Hạn</th><th>%</th></tr></thead><tbody>${compactRows(groups[key])}</tbody></table>` : '<p>Không có công việc.</p>'}
      ${groups[key].length > 4 ? '<p class="text-sm">Hiển thị 4 công việc đến hạn sớm nhất.</p>' : ''}`).join('')}
    ${diff ? `<h3>Thay đổi so với ${escapeHTML(diff.previous)} (${importantChanges.length})</h3>
      <ul>${importantChanges.slice(0, 4).map(({ task, label }) => `<li class="text-sm">${escapeHTML(task.wbs + ' · ' + task.name + ' — ' + label)}</li>`).join('')}</ul>` : ''}`;
}

for (const [id, tab] of [['tabTodayBtn', 'today'], ['tabListBtn', 'list'], ['tabGanttBtn', 'gantt'], ['tabResourcesBtn', 'resources']]) {
  fieldEl(id).className = 'schedule-tab';
  fieldEl(id).addEventListener('click', () => showScheduleTab(tab));
}
fieldEl('todayArea').addEventListener('change', (event) => {
  AppState.todayArea = event.target.value;
  renderToday(AppState.currentProject);
});
fieldEl('todayGroups').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (button?.dataset.goGantt) goToGanttTask(button.dataset.goGantt);
  if (button?.dataset.taskDetail) openTaskDetail(button.dataset.taskDetail);
});
fieldEl('chartColumns').addEventListener('click', (event) => {
  AppState.chartColumns = event.currentTarget.getAttribute('aria-pressed') !== 'true';
  renderAll();
});
fieldEl('chartLinks').addEventListener('click', (event) => {
  AppState.chartLinks = !AppState.chartLinks;
  event.currentTarget.setAttribute('aria-pressed', String(AppState.chartLinks));
  renderAll();
});
fieldEl('chartToday').addEventListener('click', () => {
  const cells = document.querySelector('.gantt-head .gantt-cells');
  const movable = cells && getComputedStyle(cells).position !== 'sticky' ? cells.offsetWidth : 0;
  fieldEl('ganttWrapper').scrollLeft = Math.max(0, (chartOrigin.todayX || 0) + movable - 45);
});
function toggleExpandedChart(expanded) {
  document.body.classList.toggle('chart-expanded', expanded);
  const button = fieldEl('chartExpand');
  button.setAttribute('aria-pressed', String(expanded));
  button.textContent = expanded ? 'Thoát toàn màn hình' : 'Toàn màn hình';
}

fieldEl('chartExpand').addEventListener('click', () => {
  toggleExpandedChart(!document.body.classList.contains('chart-expanded'));
  renderAll();
});
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && document.body.classList.contains('chart-expanded')
    && !document.querySelector('dialog[open]') && fieldEl('taskDetailModal').classList.contains('hidden')) {
    toggleExpandedChart(false);
    renderAll();
  }
});
window.addEventListener('resize', () => {
  if (AppState.currentProject && AppState.activeTab === 'gantt' && AppState.chartColumns === null) renderAll();
});
fieldEl('compareOpen').addEventListener('click', () => {
  const project = AppState.currentProject;
  fieldEl('compareCurrent').textContent = 'Bản đang xem ' + versionLabel(project) + ' · Chọn hai bản lưu từ cùng một dự án để đối chiếu theo UID.';
  fieldEl('compareFile').value = '';
  fieldEl('compareDialog').showModal();
});
fieldEl('compareFile').addEventListener('change', async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  const current = AppState.currentProject;
  const input = event.currentTarget;
  comparedVersions = null;
  fieldEl('compareStatus').textContent = 'Đang đọc bản cũ…';
  fieldEl('compareResults').replaceChildren();
  input.disabled = true;
  try {
    const previous = await readSchedule(file);
    if (current !== AppState.currentProject || !fieldEl('compareDialog').open) return;
    const changes = compareSchedules(previous, current);
    comparedVersions = { id: current.id, previous: file.name, changes };
    const counts = { changed: 0, added: 0, removed: 0 };
    for (const change of changes) counts[change.kind]++;
    fieldEl('compareStatus').textContent = `${counts.changed} thay đổi · ${counts.added} thêm mới · ${counts.removed} bỏ khỏi bản mới`;
    fieldEl('compareResults').innerHTML = changes.map(({ task, label }) =>
      `<div class="field-card text-sm"><strong>${escapeHTML(task.wbs + ' · ' + task.name)}</strong><p>${escapeHTML(label)}</p></div>`).join('');
  } catch (error) {
    if (current === AppState.currentProject) fieldEl('compareStatus').textContent = error.message;
  } finally {
    input.disabled = false;
  }
});
fieldEl('reportOpen').addEventListener('click', () => {
  fieldEl('reportContent').innerHTML = makeFieldReport(AppState.currentProject);
  fieldEl('reportDialog').showModal();
});
fieldEl('reportPrint').addEventListener('click', () => {
  fieldEl('chartPrintSheet').media = 'not all';
  window.print();
});

function renderResources(project) {
  const container = fieldEl('resourceRows');
  const resourceLabels = { WORK: 'Nhân công / thiết bị', MATERIAL: 'Vật liệu', COST: 'Chi phí' };
  if (!project.resources?.length) {
    container.innerHTML = '<p class="text-sm">Chưa có danh sách nguồn lực đọc được. Danh sách lấy từ bảng Resources trong tệp Project.</p>';
    return;
  }
  const query = fieldEl('resourceSearch').value.trim().toLocaleLowerCase('vi');
  const tasks = new Map(project.tasks.map((task) => [task.uid, task]));
  const byResource = new Map();
  for (const { taskUid, resourceUid } of project.assignments || []) {
    if (!tasks.has(taskUid)) continue;
    if (!byResource.has(resourceUid)) byResource.set(resourceUid, new Set());
    byResource.get(resourceUid).add(taskUid);
  }
  const visible = project.resources.filter((resource) =>
    (resource.name + ' ' + (resource.group || '')).toLocaleLowerCase('vi').includes(query));
  container.innerHTML = visible.map((resource) => {
    const assigned = Array.from(byResource.get(resource.uid) || [], (uid) => tasks.get(uid));
    const subtitle = [resourceLabels[resource.type], resource.group, assigned.length + ' công việc'].filter(Boolean).join(' · ');
    return `<details class="resource-item"><summary><strong>${escapeHTML(resource.name)}</strong>
      <small>${escapeHTML(subtitle)}</small></summary>
      ${assigned.length ? `<ul>${assigned.map((task) => `<li class="field-task">
        <span>${escapeHTML(task.wbs + ' · ' + task.name)}</span>
        <button type="button" class="field-button" data-resource-task="${escapeHTML(task.uid)}">Gantt</button>
      </li>`).join('')}</ul>` : '<p class="py-2 text-sm">Chưa có công việc được phân công.</p>'}
    </details>`;
  }).join('') || '<p class="text-sm">Không tìm thấy nguồn lực phù hợp.</p>';
}

function dateInputValue(day) {
  return new Date(day * DAY_MS).toISOString().slice(0, 10);
}

function makeGanttPrintPages(project, rows, first, last) {
  const sectionDays = 56;
  const linesPerPage = 13;
  const sections = [];
  for (let start = first; start <= last; start += sectionDays) {
    const end = Math.min(start + sectionDays - 1, last);
    const dated = rows.filter((row) => row.start !== null && row.finish !== null
      && row.start <= end && row.finish >= start && row.start <= row.finish);
    if (dated.length) sections.push({ start, end, dated });
  }
  const pages = sections.reduce((total, section) => total + Math.ceil(section.dated.length / linesPerPage), 0);
  if (!pages) throw new Error('Khoảng thời gian này không có công việc đang hiển thị.');
  if (pages > 100) throw new Error('Báo cáo vượt 100 trang. Hãy thu hẹp khoảng thời gian hoặc lọc theo hạng mục.');
  let page = 0;
  return sections.flatMap(({ start, end, dated }) => {
    const days = end - start + 1;
    const offset = (value) => (value - start) * 100 / days;
    const weeks = Math.ceil(days / 7);
    const labels = Array.from({ length: weeks }, (_, i) =>
      `<span style="left:${offset(start + i * 7)}%">${shortDay(start + i * 7)}</span>`).join('');
    const style = `--print-grid:${700 / days}%`;
    const parts = [];
    for (let i = 0; i < dated.length; i += linesPerPage) {
      const lines = dated.slice(i, i + linesPerPage).map(({ task, start: begin, finish }) => {
        const clipped = Math.max(begin, start);
        const percent = Math.max(0, Math.min(100, Number(task.percentComplete) || 0));
        const barSize = Math.max(0.8, offset(Math.min(finish, end) + 1) - offset(clipped));
        const css = task.milestone ? 'print-mark' : task.hasChildren || task.summary ? 'print-summary' : task.critical ? 'print-critical' : '';
        const name = task === project.summaryTask ? 'TỔNG TIẾN ĐỘ' : `${task.wbs} ${task.name}`;
        return `<div class="print-gantt-row">
          <span class="print-gantt-name" style="padding-left:${Math.min(30, Math.max(0, (task.outlineLevel || 1) - 1) * 6) + 4}px">${escapeHTML(name)}</span><span>${shortDay(begin)}</span>
          <span>${Number.isFinite(task.duration) ? task.duration + ' ngày' : '—'}</span><span>${shortDay(finish)}</span>
          <span class="print-gantt-lane"><i class="${css}" style="left:${offset(clipped)}%;width:${barSize}%"><b style="width:${percent}%"></b></i></span>
        </div>`;
      }).join('');
      parts.push(`<section class="print-gantt-page">
        <h2>Bảng & Gantt · ${escapeHTML(project.name)}</h2>
        <p>${escapeHTML(versionLabel(project))} · ${dateInputValue(start)} – ${dateInputValue(end)} · Trang ${++page}/${pages}</p>
        <div class="print-gantt-row print-gantt-head"><span>Nội dung công việc</span><span>Bắt đầu</span><span>Thời lượng</span><span>Kết thúc</span>
          <span class="print-gantt-lane">${labels}</span>
        </div>
        <div style="${style}">${lines}</div>
      </section>`);
    }
    return parts;
  }).join('');
}

fieldEl('resourceSearch').addEventListener('input', () => renderResources(AppState.currentProject));
fieldEl('resourceRows').addEventListener('click', (event) => {
  const button = event.target.closest('[data-resource-task]');
  if (button) goToGanttTask(button.dataset.resourceTask);
});
fieldEl('chartDate').addEventListener('change', (event) => {
  const day = scheduleDay(event.target.value);
  if (day === null || !chartOrigin.x) return;
  if (day < chartOrigin.minDate || day > chartOrigin.maxDate) {
    showToast('Ngày nằm ngoài phạm vi biểu đồ.', 'info');
    return;
  }
  const cells = document.querySelector('.gantt-head .gantt-cells');
  const movable = getComputedStyle(cells).position !== 'sticky' ? cells.offsetWidth : 0;
  fieldEl('ganttWrapper').scrollLeft = Math.max(0, chartOrigin.x(day) + movable - 24);
});
fieldEl('chartPrintOpen').addEventListener('click', () => {
  fieldEl('chartPrintFrom').value = dateInputValue(chartOrigin.minDate);
  fieldEl('chartPrintTo').value = dateInputValue(chartOrigin.maxDate);
  fieldEl('chartPrintStatus').textContent = '';
  fieldEl('chartPrintDialog').showModal();
});
fieldEl('chartPrintForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const from = scheduleDay(fieldEl('chartPrintFrom').value);
  const to = scheduleDay(fieldEl('chartPrintTo').value);
  const status = fieldEl('chartPrintStatus');
  status.textContent = '';
  try {
    if (from === null || to === null || from > to) throw new Error('Hãy chọn khoảng ngày hợp lệ.');
    fieldEl('chartPrintPages').innerHTML = makeGanttPrintPages(
      AppState.currentProject, chartOrigin.rows, Math.max(from, chartOrigin.minDate), Math.min(to, chartOrigin.maxDate)
    );
    fieldEl('chartPrintSheet').media = 'print';
    document.body.classList.add('print-gantt');
    window.print();
  } catch (error) {
    status.textContent = error.message;
  }
});
window.addEventListener('afterprint', () => {
  fieldEl('chartPrintSheet').media = 'not all';
  document.body.classList.remove('print-gantt');
  fieldEl('chartPrintPages').replaceChildren();
});
