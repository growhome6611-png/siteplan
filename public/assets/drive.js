(() => {
  const config = window.SITEPLAN_CONFIG || {};
  const clientKey = 'siteplan_oauth_client_id';
  const clientPattern = /^[A-Za-z0-9-]+\.apps\.googleusercontent\.com$/;
  let deviceClientId = '';
  try { deviceClientId = localStorage.getItem(clientKey) || ''; } catch {}
  const googleClientId = config.googleClientId || (clientPattern.test(deviceClientId) ? deviceClientId : '');
  const scope = 'https://www.googleapis.com/auth/drive.readonly';
  const writeScope = 'https://www.googleapis.com/auth/drive';
  const idPattern = /^[A-Za-z0-9_-]{1,256}$/;
  const folderMime = 'application/vnd.google-apps.folder';
  const filePattern = /\.(mpp|xml|xlsx?|csv)$/i;
  const storageKey = 'siteplan_drive_folder';
  const latestStorageKey = 'siteplan_drive_latest_folder';
  const el = (id) => document.getElementById(id);
  const dialog = el('driveDialog');
  const folderInput = el('driveFolder');
  const status = el('driveStatus');
  const fileList = el('driveFiles');
  let apiSession;
  let client;
  let editorSession;
  let editorTimer;
  let requestingWriter = false;
  let identityScript;
  let pendingCredential = false;
  let action;
  let trail = [];
  let folderName = '';
  let expiryTimer;
  let sessionMode = 'checking';
  let productionOrigin = '';
  let sessionCheck;
  let signingOut = false;
  const sessionPath = '/api/google-session';
  const search = new URLSearchParams(location.search);
  const sharedFolder = search.get('folder');
  const sharedKey = search.get('resourcekey');
  const driveFields = 'id,name,mimeType,modifiedTime,resourceKey,size,md5Checksum,version,capabilities(canDownload,canEdit)';
  let pendingUpdate;
  let updateCheck;
  let rememberedFolder = '';
  let rememberedLatest = '';
  try {
    rememberedFolder = localStorage.getItem(storageKey) || '';
    rememberedLatest = localStorage.getItem(latestStorageKey) || '';
  } catch {}
  const hasSharedFolder = idPattern.test(sharedFolder || '');
  const autoOpenLatest = hasSharedFolder ? search.get('latest') === '1' : Boolean(rememberedLatest);
  folderInput.value = hasSharedFolder
    ? folderLink({ id: sharedFolder, key: idPattern.test(sharedKey || '') ? sharedKey : '' })
    : rememberedLatest || rememberedFolder || config.defaultFolder || '';
  let launchLatest = autoOpenLatest;

  function folderLink(folder) {
    const url = new URL('https://drive.google.com/drive/folders/' + folder.id);
    if (folder.key) url.searchParams.set('resourcekey', folder.key);
    return url.href;
  }

  function readFolder(value) {
    const input = value.trim();
    if (idPattern.test(input)) return { id: input, key: '' };
    if (!input) throw new Error(ui('Dán đường dẫn thư mục Google Drive trước khi mở.'));
    try {
      const url = new URL(input);
      const id = url.pathname.match(/\/folders\/([^/]+)/)?.[1]
        || (url.pathname === '/open' ? url.searchParams.get('id') : '');
      const key = url.searchParams.get('resourcekey') || '';
      if (url.origin === 'https://drive.google.com' && idPattern.test(id || '') && (!key || idPattern.test(key))) {
        return { id, key };
      }
    } catch {}
    throw new Error(ui('Link thư mục không hợp lệ. Hãy sao chép link thư mục từ Google Drive.'));
  }

  function message(text) {
    status.textContent = text;
  }

  function updateControls() {
    const connected = Boolean(apiSession);
    el('driveConnect').classList.toggle('hidden', connected);
    el('driveConnect').disabled = !googleClientId || sessionMode === 'checking' || signingOut;
    el('driveConnect').textContent = sessionMode === 'checking' ? ui('Đang kiểm tra phiên…')
      : sessionMode === 'retry' ? ui('Thử lại kết nối Google') : ui('Đăng nhập Google');
    el('driveDisconnect').disabled = signingOut;
    el('googleSessionBadge').textContent = connected
      ? 'Google · ' + (apiSession.user?.emailAddress || ui('Đã đăng nhập'))
      : sessionMode === 'checking' ? ui('Google · Đang kiểm tra phiên') : ui('Google · Chưa đăng nhập');
    el('googleSessionDetail').textContent = sessionMode === 'persistent'
      ? ui('Phiên xem được khôi phục khi mở lại app trên thiết bị này.')
      : sessionMode === 'temporary'
        ? ui('Phiên tạm thời. Quản trị viên cần bật phiên lưu trên địa chỉ chính để giữ đăng nhập.')
        : sessionMode === 'retry' ? ui('Chưa kết nối được dịch vụ phiên Google.') : '';
    const productionLink = el('googleProductionLink');
    productionLink.classList.toggle('hidden', !productionOrigin);
    if (productionOrigin) productionLink.href = productionOrigin + location.pathname + location.search;
    el('driveSetup').hidden = Boolean(config.googleClientId);
    el('driveDisconnect').classList.toggle('hidden', !connected);
    el('driveRefresh').classList.toggle('hidden', !connected || !trail.length);
    el('driveCopy').classList.toggle('hidden', !connected || !trail.length);
    el('driveCopyLatest').classList.toggle('hidden', !connected || !trail.length);
    el('driveListButton').disabled = !googleClientId;
    el('driveLocation').hidden = !connected || !trail.length;
    el('driveUp').hidden = trail.length < 2;
    el('driveFolderName').textContent = folderName;
  }

  function disconnect() {
    action?.abort();
    action = null;
    apiSession = null;
    stopEditing();
    updateCheck?.abort();
    pendingUpdate = null;
    clearTimeout(expiryTimer);
    pendingCredential = false;
    trail = [];
    folderName = '';
    fileList.replaceChildren();
    dialog.removeAttribute('aria-busy');
    el('driveAccount').textContent = ui('Đăng nhập Gmail đã được cấp quyền xem.');
    clearDriveProject();
    updateControls();
  }

  function handleError(error) {
    if (error.name === 'AbortError') return;
    if (error.status === 401) {
      disconnect();
      message(ui('Phiên Google đã hết hạn. Hãy đăng nhập lại.'));
    } else {
      message(error.message || ui('Không thể kết nối Google Drive.'));
    }
  }

  function loadIdentity() {
    if (window.google?.accounts?.oauth2) return Promise.resolve();
    if (!identityScript) {
      identityScript = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.onload = resolve;
        script.onerror = () => {
          script.remove();
          identityScript = null;
          reject(new Error(ui('Chưa tải được dịch vụ đăng nhập Google. Kiểm tra mạng rồi thử lại.')));
        };
        document.head.append(script);
      });
    }
    return identityScript;
  }

  function requestSignIn() {
    if (!googleClientId || pendingCredential || signingOut || sessionMode === 'checking') return;
    if (sessionMode === 'retry') return restoreGoogleSession();
    if (sessionMode === 'persistent') {
      const url = new URL(sessionPath, location.origin);
      url.searchParams.set('action', 'start');
      url.searchParams.set('return', location.pathname + location.search);
      location.assign(url);
      return;
    }
    const oauth = window.google?.accounts?.oauth2;
    if (!oauth) {
      message(ui('Đang tải đăng nhập Google. Bấm lại sau khi cửa sổ sẵn sàng.'));
      loadIdentity().then(() => message(ui('Bấm Đăng nhập Google để chọn tài khoản.'))).catch(handleError);
      return;
    }
    try {
      client ||= oauth.initTokenClient({
        client_id: googleClientId,
        scope,
        include_granted_scopes: false,
        callback: receiveToken,
        error_callback: (error) => {
          pendingCredential = false;
          message(error.type === 'popup_failed_to_open'
            ? ui('Trình duyệt đã chặn cửa sổ Google. Cho phép cửa sổ bật lên rồi thử lại.')
            : ui('Đăng nhập Google chưa hoàn tất. Bấm để thử lại.'));
        }
      });
      pendingCredential = true;
      message(ui('Chọn tài khoản Google trong cửa sổ đăng nhập.'));
      client.requestAccessToken({ prompt: 'select_account' });
    } catch {
      pendingCredential = false;
      message(ui('Không khởi tạo được đăng nhập Google. Kiểm tra cấu hình OAuth của địa chỉ ứng dụng.'));
    }
  }

  function stopEditing() {
    editorSession = undefined;
    clearTimeout(editorTimer);
    document.dispatchEvent(new Event('siteplan:editor'));
  }

  function requestEditing(project) {
    if (editorSession) return stopEditing();
    if (!apiSession?.user || requestingWriter) return;
    if (!window.google?.accounts?.oauth2) {
      loadIdentity().then(() => showToast('Bấm Bật cập nhật thêm lần nữa để chọn tài khoản.', 'info'))
        .catch((error) => showToast(error.message, 'error'));
      return;
    }
    const session = apiSession;
    requestingWriter = true;
    try {
      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: googleClientId,
        scope: writeScope,
        include_granted_scopes: false,
        login_hint: session.user.emailAddress,
        callback: async (response) => {
          try {
            if (apiSession !== session) return;
            if (!response.access_token || !String(response.scope || '').split(/\s+/).includes(writeScope)) {
              throw new Error(ui('Google chưa cấp quyền ghi Drive.'));
            }
            const userInfo = await (await driveFetch('about', { fields: 'user(emailAddress,permissionId)' },
              [], undefined, { token: response.access_token })).json();
            const user = userInfo.user;
            if (apiSession !== session || project !== AppState.currentProject) return;
            const field = session.user.permissionId ? 'permissionId' : 'emailAddress';
            if (!user?.[field] || user[field] !== session.user[field]) {
              throw new Error(ui('Hãy chọn đúng tài khoản Google đang dùng để xem.'));
            }
            editorSession = { token: response.access_token };
            editorTimer = setTimeout(stopEditing, Math.max(1, (Number(response.expires_in) || 3600) - 30) * 1000);
            document.dispatchEvent(new Event('siteplan:editor'));
            showToast(ui('Đã bật cập nhật trên thiết bị này.'), 'success');
          } catch (error) {
            if (apiSession === session) showToast(error.message, 'error');
          } finally {
            requestingWriter = false;
          }
        },
        error_callback: () => {
          requestingWriter = false;
          showToast(ui('Chưa bật được cập nhật. Kiểm tra cửa sổ đăng nhập Google.'), 'error');
        }
      });
      tokenClient.requestAccessToken({ prompt: '' });
    } catch {
      requestingWriter = false;
      showToast(ui('Chưa mở được cửa sổ cấp quyền Google.'), 'error');
    }
  }

  async function receiveToken(response) {
    pendingCredential = false;
    if (!response.access_token || !String(response.scope ?? '').split(/\s+/).includes(scope)) {
      const errors = {
        origin_mismatch: ui('Google chưa cho phép địa chỉ ') + location.origin + ui('. Thêm địa chỉ này vào Authorized JavaScript origins.'),
        invalid_client: ui('Google không nhận OAuth Client ID. Kiểm tra cấu hình Web application.'),
        access_denied: ui('Google từ chối cấp quyền. Kiểm tra Test users và xác nhận quyền đọc Drive.')
      };
      message(errors[response.error] || ui('Google chưa cấp quyền đọc Drive. Đăng nhập lại và chọn quyền xem tệp Drive.'));
      return;
    }
    const session = apiSession = { token: response.access_token };
    scheduleExpiry(response.expires_in);
    el('driveAccount').textContent = ui('Đã kết nối Google Drive');
    updateControls();
    try {
      const info = await (await driveFetch('about', { fields: 'user(emailAddress,displayName,permissionId)' })).json();
      if (apiSession !== session) return;
      session.user = info.user;
      el('driveAccount').textContent = info.user?.emailAddress || info.user?.displayName || ui('Đã kết nối Google Drive');
      updateControls();
      document.dispatchEvent(new Event('siteplan:editor'));
    } catch (error) {
      if (apiSession !== session) return;
      if (error.status === 401) return handleError(error);
    }
    if (apiSession === session && folderInput.value.trim()) {
      await openRoot(launchLatest);
    } else if (apiSession === session) {
      message(ui('Dán link thư mục tiến độ đã được chia sẻ cho tài khoản này.'));
    }
  }

  function scheduleExpiry(seconds) {
    clearTimeout(expiryTimer);
    expiryTimer = setTimeout(() => {
      if (sessionMode === 'persistent' || sessionMode === 'retry') {
        restoreGoogleSession();
      } else {
        disconnect();
        message(ui('Phiên Google tạm thời đã hết hạn. Hãy đăng nhập lại.'));
      }
    }, Math.max(2, (Number(seconds) || 3600) - 45) * 1000);
  }

  const sessionRequest = (action) => fetch(sessionPath + '?action=' + action, {
    method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(12000)
  });

  function restoreGoogleSession() {
    if (sessionCheck) return sessionCheck;
    sessionCheck = (async () => {
      try {
        const response = await sessionRequest('status');
        if ([404, 405, 501, 503, 421].includes(response.status)) {
          if (response.status === 421) {
            const info = await response.json();
            const origin = new URL(info.origin);
            if (origin.protocol === 'https:' && origin.origin === info.origin) productionOrigin = info.origin;
            message('Địa chỉ này khác địa chỉ chính dùng để giữ phiên. Mở địa chỉ chính của SitePlan.');
          }
          sessionMode = 'temporary';
          return;
        }
        if (!response.ok) throw new Error('Session service unavailable');
        const result = await response.json();
        sessionMode = 'persistent';
        if (!result.connected) {
          if (apiSession) disconnect();
          if (result.code === 'expired') message(ui('Google đã kết thúc phiên. Hãy đăng nhập lại.'));
          return;
        }
        if (apiSession) {
          apiSession.token = result.access_token;
          scheduleExpiry(result.expires_in);
        } else {
          await receiveToken({ ...result, scope });
        }
        loadIdentity().catch(() => {});
      } catch {
        sessionMode = 'retry';
        message(ui('Chưa kiểm tra được phiên Google. Hãy thử lại khi có mạng.'));
        if (apiSession) {
          clearTimeout(expiryTimer);
          expiryTimer = setTimeout(restoreGoogleSession, 30000);
        }
      } finally {
        if (sessionMode === 'temporary' && dialog.open) loadIdentity().catch(handleError);
        updateControls();
      }
    })().finally(() => { sessionCheck = undefined; });
    return sessionCheck;
  }

  async function driveFetch(path, params, refs = [], signal, options = {}) {
    const token = options.token || apiSession?.token;
    if (!token) throw new Error(ui('Hãy đăng nhập Google để mở thư mục.'));
    const headers = { Authorization: 'Bearer ' + token };
    if (options.body) headers['Content-Type'] = 'application/json';
    const keys = refs.filter(({ id, key }) => idPattern.test(id || '') && idPattern.test(key || ''));
    if (keys.length) headers['X-Goog-Drive-Resource-Keys'] = keys.map(({ id, key }) => id + '/' + key).join(',');
    const url = new URL('https://www.googleapis.com/drive/v3/' + path);
    url.search = new URLSearchParams(params).toString();
    const response = await fetch(url, {
      headers, cache: 'no-store', signal,
      method: options.method || 'GET',
      body: options.body ? JSON.stringify(options.body) : undefined
    });
    if (response.ok) return response;
    const body = await response.json().catch(() => ({}));
    const reason = body.error?.errors?.[0]?.reason;
    const byStatus = {
      403: ui('Google Drive không cho phép thao tác. Hãy kiểm tra quyền xem và tải xuống của tài khoản này.'),
      404: ui('Không tìm thấy mục này. Hãy kiểm tra link và quyền chia sẻ cho đúng Gmail.'),
      429: ui('Google Drive đang giới hạn yêu cầu. Hãy thử lại sau.')
    };
    const error = new Error(reason === 'accessNotConfigured' || body.error?.status === 'SERVICE_DISABLED'
      ? ui('Google Drive API chưa được bật trong dự án Google Cloud.')
      : byStatus[response.status] || ui('Google Drive trả về lỗi ') + response.status + '.');
    error.status = response.status;
    throw error;
  }

  function startAction() {
    action?.abort();
    const current = action = new AbortController();
    dialog.setAttribute('aria-busy', 'true');
    return current;
  }

  function endAction(current) {
    if (action !== current) return;
    action = null;
    dialog.removeAttribute('aria-busy');
  }

  async function openRoot(latest = false) {
    try {
      const root = readFolder(folderInput.value);
      if (!apiSession) return requestSignIn();
      await showFolder([root], latest);
    } catch (error) {
      handleError(error);
    }
  }

  async function readFolderFiles(path, signal) {
    const folder = path.at(-1);
    const options = { supportsAllDrives: 'true' };
    const folderParams = { ...options, fields: 'id,name,mimeType,driveId,trashed,resourceKey,capabilities(canAddChildren)' };
    const metadata = await (await driveFetch('files/' + folder.id, folderParams, path, signal)).json();
    if (metadata.mimeType !== folderMime || metadata.trashed) {
      throw new Error(ui('Link này không trỏ tới thư mục Google Drive đang sử dụng.'));
    }
    const resolvedPath = [...path.slice(0, -1), {
      id: folder.id, key: metadata.resourceKey || folder.key,
      driveId: metadata.driveId, canAddChildren: metadata.capabilities?.canAddChildren === true
    }];
    const params = {
      ...options,
      includeItemsFromAllDrives: 'true',
      q: "'" + folder.id + "' in parents and trashed = false",
      fields: 'nextPageToken,files(' + driveFields + ')',
      pageSize: '1000',
      corpora: metadata.driveId ? 'drive' : 'user'
    };
    if (metadata.driveId) params.driveId = metadata.driveId;
    const items = [];
    do {
      const data = await (await driveFetch('files', params, resolvedPath, signal)).json();
      items.push(...(data.files || []).filter((file) => file.mimeType === folderMime || filePattern.test(file.name)));
      params.pageToken = data.nextPageToken;
    } while (params.pageToken);
    items.sort((a, b) => {
      if (a.mimeType === folderMime && b.mimeType !== folderMime) return -1;
      if (b.mimeType === folderMime && a.mimeType !== folderMime) return 1;
      return (b.modifiedTime || '').localeCompare(a.modifiedTime || '')
        || a.name.localeCompare(b.name, 'vi') || a.id.localeCompare(b.id);
    });
    return { items, path: resolvedPath, name: metadata.name };
  }

  async function showFolder(path, latest = false) {
    const request = startAction();
    message(ui('Đang tải danh sách tiến độ…'));
    fileList.replaceChildren();
    try {
      const folder = await readFolderFiles(path, request.signal);
      if (request.signal.aborted) return;
      trail = folder.path;
      folderName = folder.name;
      const rootUrl = folderLink(trail[0]);
      try { localStorage.setItem(storageKey, rootUrl); } catch {}
      folderInput.value = rootUrl;
      renderFiles(folder.items);
      const files = folder.items.filter((file) => file.mimeType !== folderMime);
      message(files.length ? files.length + ui(' tệp tiến độ • Bản cập nhật mới nhất ở trên') : ui('Thư mục này chưa có tệp tiến độ.'));
      updateControls();
      if (latest && files.length) await openDriveFile(files[0], trail, true);
      else checkForUpdate();
    } catch (error) {
      if (!request.signal.aborted) handleError(error);
    } finally {
      endAction(request);
    }
  }

  function renderFiles(items) {
    const rows = items.map((file) => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'w-full rounded-xl border border-slate-200 px-3 py-2.5 text-left hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800';
      const name = document.createElement('span');
      name.className = 'block break-all text-sm font-bold';
      name.textContent = file.name;
      const meta = document.createElement('span');
      meta.className = 'block text-xs text-slate-500 dark:text-slate-400';
      const isFolder = file.mimeType === folderMime;
      const modified = file.modifiedTime ? formatDateFull(file.modifiedTime) : '';
      meta.textContent = isFolder ? ui('Thư mục') : (modified ? ui('Cập nhật ') + modified : ui('Tệp tiến độ'));
      button.append(name, meta);
      button.addEventListener('click', () => {
        if (isFolder) showFolder([...trail, { id: file.id, key: file.resourceKey }]);
        else openDriveFile(file);
      });
      item.append(button);
      return item;
    });
    fileList.replaceChildren(...rows);
  }

  async function openDriveFile(file, path = trail, latest = false) {
    if (file.capabilities?.canDownload === false) {
      message(ui('Chủ sở hữu đã giới hạn quyền tải xuống của tệp này.'));
      return;
    }
    if (Number(file.size) > MAX_SCHEDULE_BYTES) {
      message(ui('Tệp vượt quá giới hạn 30 MB. Hãy mở tệp tiến độ nhỏ hơn.'));
      return;
    }
    updateCheck?.abort();
    const request = startAction();
    message(ui('Đang mở ') + file.name + '…');
    try {
      const ref = { id: file.id, key: file.resourceKey };
      const response = await driveFetch('files/' + file.id, { supportsAllDrives: 'true', alt: 'media' }, [...path, ref], request.signal);
      const blob = await response.blob();
      const project = await readSchedule(new File([blob], file.name), request.signal);
      if (request.signal.aborted) return;
      project.drive = true;
      project.driveRef = { file, path, latest };
      project.fileName = file.name;
      pendingUpdate = null;
      launchLatest = latest;
      try {
        if (latest) localStorage.setItem(latestStorageKey, folderLink(path.at(-1)));
        else localStorage.removeItem(latestStorageKey);
      } catch {}
      project.updatedAt = file.modifiedTime || project.updatedAt;
      project.sourceType += ' · Google Drive';
      await loadProjectIntoApp(project, false);
      if (request.signal.aborted) return;
      if (dialog.open) dialog.close();
      showToast(ui('Đã mở ') + file.name, 'success');
      message('');
    } catch (error) {
      if (!request.signal.aborted) handleError(error);
    } finally {
      endAction(request);
    }
  }

  el('driveOpen').addEventListener('click', () => {
    dialog.showModal();
    updateControls();
    if (!googleClientId) {
      el('driveSetup').open = true;
      message(ui('Chưa có Google OAuth Client ID. Điền cấu hình bên dưới để bật đăng nhập.'));
    } else if (!apiSession && sessionMode === 'temporary') {
      loadIdentity().catch(handleError);
    } else if (trail.length) {
      showFolder(trail);
    }
  });
  el('driveOrigin').textContent = location.origin;
  el('driveClientId').value = deviceClientId;
  el('driveSetupForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const value = el('driveClientId').value.trim();
    if (value && !clientPattern.test(value)) {
      message('Nhập Client ID loại Web application có đuôi .apps.googleusercontent.com.');
      return;
    }
    try {
      if (value) localStorage.setItem(clientKey, value);
      else localStorage.removeItem(clientKey);
      sessionStorage.setItem('siteplan_reopen_drive', '1');
      location.reload();
    } catch {
      message('Trình duyệt chưa cho phép lưu cấu hình.');
    }
  });
  el('driveConnect').addEventListener('pointerenter', () => {
    if (googleClientId && sessionMode === 'temporary') loadIdentity().catch(handleError);
  });
  el('driveConnect').addEventListener('click', requestSignIn);
  el('driveDisconnect').addEventListener('click', async () => {
    if (signingOut) return;
    signingOut = true;
    updateControls();
    try {
      if (sessionCheck) await sessionCheck;
      if (sessionMode === 'persistent' || sessionMode === 'retry') {
        const response = await sessionRequest('logout');
        if (!response.ok) throw new Error('Unable to end saved session');
      }
      disconnect();
      message(ui('Đã đăng xuất khỏi SitePlan trên thiết bị này.'));
    } catch {
      message(ui('Chưa đăng xuất được phiên đã lưu. Kiểm tra kết nối và thử lại.'));
    } finally {
      signingOut = false;
      updateControls();
    }
  });
  el('driveFolderForm').addEventListener('submit', (event) => {
    event.preventDefault();
    launchLatest = false;
    openRoot();
  });
  el('driveRefresh').addEventListener('click', () => showFolder(trail));
  el('driveUp').addEventListener('click', () => showFolder(trail.slice(0, -1)));
  function openProjectFolder() {
    if (!dialog.open) dialog.showModal();
  }

  function sameVersion(a, b) {
    if (a.id !== b.id) return false;
    if (a.md5Checksum && b.md5Checksum) return a.md5Checksum === b.md5Checksum;
    return a.modifiedTime === b.modifiedTime && a.version === b.version;
  }

  async function checkForUpdate() {
    const project = AppState.currentProject;
    const ref = project?.driveRef;
    if (!apiSession || !ref || updateCheck || document.hidden || !navigator.onLine) return;
    const request = updateCheck = new AbortController();
    try {
      let candidate;
      let path = ref.path;
      if (ref.latest) {
        const folder = await readFolderFiles(path, request.signal);
        candidate = folder.items.find((file) => file.mimeType !== folderMime);
        path = folder.path;
      } else {
        const { id, resourceKey: key } = ref.file;
        const fields = driveFields + ',trashed';
        candidate = await (await driveFetch('files/' + id, {
          fields, supportsAllDrives: 'true'
        }, [...path, { id, key }], request.signal)).json();
        if (candidate.trashed) candidate = null;
      }
      if (request.signal.aborted || AppState.currentProject !== project) return;
      pendingUpdate = candidate && !sameVersion(ref.file, candidate)
        ? { project, file: candidate, path, latest: ref.latest } : null;
      el('driveUpdateBadge').classList.toggle('hidden', !pendingUpdate);
    } catch (error) {
      if (!request.signal.aborted && error.status === 401) handleError(error);
      if (!request.signal.aborted && [403, 404].includes(error.status) && AppState.currentProject === project) {
        pendingUpdate = null;
        el('driveUpdateBadge').classList.add('hidden');
      }
    } finally {
      if (updateCheck === request) updateCheck = null;
    }
  }

  async function copyFolderUrl(latest) {
    const current = trail.at(-1);
    if (!current) return;
    const url = new URL(location.origin + location.pathname);
    url.searchParams.set('folder', current.id);
    if (current.key) url.searchParams.set('resourcekey', current.key);
    if (latest) url.searchParams.set('latest', '1');
    try {
      await navigator.clipboard.writeText(url.href);
      message(latest ? ui('Đã sao chép link mở bản mới nhất. Dùng một thư mục riêng cho mỗi công trình.') : ui('Đã sao chép link thư mục. Người nhận cần được cấp quyền trên Drive.'));
    } catch {
      window.prompt(ui('Sao chép link ứng dụng'), url.href);
    }
  }

  el('driveCopy').addEventListener('click', () => copyFolderUrl(false));
  el('driveCopyLatest').addEventListener('click', () => copyFolderUrl(true));
  el('driveUpdateBadge').addEventListener('click', () => {
    if (!pendingUpdate || pendingUpdate.project !== AppState.currentProject) return;
    const { file, path, latest } = pendingUpdate;
    openProjectFolder();
    openDriveFile(file, path, latest);
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkForUpdate(); });
  window.addEventListener('online', checkForUpdate);
  setInterval(checkForUpdate, 60000);
  dialog.addEventListener('close', () => {
    action?.abort();
    if (action) endAction(action);
  });
  connectProgressSync({
    read: driveFetch,
    write(path, params, refs, signal, body) {
      if (!editorSession) throw new Error(ui('Hãy bật cập nhật trước khi lưu.'));
      return driveFetch(path, params, refs, signal, { token: editorSession.token, method: body ? 'POST' : 'GET', body })
        .catch((error) => {
          if (error.status === 401) stopEditing();
          throw error;
        });
    },
    writerActive: () => Boolean(editorSession),
    user: () => apiSession?.user,
    requestEditing,
    readError: (error) => { if (error.status === 401) handleError(error); },
    validId: (id) => typeof id === 'string' && idPattern.test(id)
  });
  updateControls();
  let reopen = false;
  try {
    reopen = sessionStorage.getItem('siteplan_reopen_drive') === '1';
    sessionStorage.removeItem('siteplan_reopen_drive');
  } catch {}
  const callback = search.get('google_session');
  if (callback) {
    search.delete('google_session');
    const query = search.toString();
    history.replaceState(null, '', location.pathname + (query ? '?' + query : '') + location.hash);
    const states = {
      denied: ui('Google chưa cấp quyền đọc Drive.'),
      expired: ui('Yêu cầu đăng nhập đã hết hạn. Hãy thử lại.'),
      no_refresh: ui('Google chưa cấp quyền giữ phiên. Hãy chọn đồng ý khi đăng nhập.'),
      setup: ui('Kiểm tra OAuth Client Secret và Authorized redirect URIs trên Google Cloud.'),
      failed: ui('Google chưa hoàn tất đăng nhập. Hãy thử lại.')
    };
    if (states[callback]) message(states[callback]);
  }
  if (callback || reopen || (googleClientId && (hasSharedFolder || autoOpenLatest))) el('driveOpen').click();
  restoreGoogleSession();
  window.addEventListener('online', () => {
    if (sessionMode === 'persistent' || sessionMode === 'retry') restoreGoogleSession();
  });
})();
