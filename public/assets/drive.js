(() => {
  const config = window.SITEPLAN_CONFIG || {};
  const scope = 'https://www.googleapis.com/auth/drive.readonly';
  const idPattern = /^[A-Za-z0-9_-]{1,256}$/;
  const folderMime = 'application/vnd.google-apps.folder';
  const filePattern = /\.(mpp|xml|xlsx?|csv)$/i;
  const storageKey = 'siteplan_drive_folder';
  const el = (id) => document.getElementById(id);
  const dialog = el('driveDialog');
  const folderInput = el('driveFolder');
  const status = el('driveStatus');
  const fileList = el('driveFiles');
  let apiSession;
  let client;
  let identityScript;
  let pendingCredential = false;
  let action;
  let trail = [];
  let folderName = '';
  let expiryTimer;
  const search = new URLSearchParams(location.search);
  const sharedFolder = search.get('folder');
  const sharedKey = search.get('resourcekey');
  let rememberedFolder = '';
  try { rememberedFolder = localStorage.getItem(storageKey) || ''; } catch {}
  folderInput.value = idPattern.test(sharedFolder || '') 
    ? folderLink({ id: sharedFolder, key: idPattern.test(sharedKey || '') ? sharedKey : '' })
    : config.defaultFolder || rememberedFolder;

  function folderLink(folder) {
    const url = new URL('https://drive.google.com/drive/folders/' + folder.id);
    if (folder.key) url.searchParams.set('resourcekey', folder.key);
    return url.href;
  }

  function readFolder(value) {
    const input = value.trim();
    if (idPattern.test(input)) return { id: input, key: '' };
    if (!input) throw new Error('Dán đường dẫn thư mục Google Drive trước khi mở.');
    try {
      const url = new URL(input);
      const id = url.pathname.match(/\/folders\/([^/]+)/)?.[1]
        || (url.pathname === '/open' ? url.searchParams.get('id') : '');
      const key = url.searchParams.get('resourcekey') || '';
      if (url.origin === 'https://drive.google.com' && idPattern.test(id || '') && (!key || idPattern.test(key))) {
        return { id, key };
      }
    } catch {}
    throw new Error('Link thư mục không hợp lệ. Hãy sao chép link thư mục từ Google Drive.');
  }

  function message(text) {
    status.textContent = text;
  }

  function updateControls() {
    const connected = Boolean(apiSession);
    el('driveConnect').classList.toggle('hidden', connected);
    el('driveConnect').disabled = !config.googleClientId;
    el('driveDisconnect').classList.toggle('hidden', !connected);
    el('driveRefresh').classList.toggle('hidden', !connected || !trail.length);
    el('driveCopy').classList.toggle('hidden', !connected || !trail.length);
    el('driveListButton').disabled = !config.googleClientId;
    el('driveLocation').hidden = !connected || !trail.length;
    el('driveUp').hidden = trail.length < 2;
    el('driveFolderName').textContent = folderName;
  }

  function disconnect() {
    action?.abort();
    action = null;
    apiSession = null;
    clearTimeout(expiryTimer);
    pendingCredential = false;
    trail = [];
    folderName = '';
    fileList.replaceChildren();
    dialog.removeAttribute('aria-busy');
    el('driveAccount').textContent = 'Đăng nhập Gmail đã được cấp quyền xem.';
    clearDriveProject();
    updateControls();
  }

  function handleError(error) {
    if (error.name === 'AbortError') return;
    if (error.status === 401) {
      disconnect();
      message('Phiên Google đã hết hạn. Hãy đăng nhập lại.');
    } else {
      message(error.message || 'Không thể kết nối Google Drive.');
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
          reject(new Error('Chưa tải được dịch vụ đăng nhập Google. Kiểm tra mạng rồi thử lại.'));
        };
        document.head.append(script);
      });
    }
    return identityScript;
  }

  function requestSignIn() {
    if (!config.googleClientId || pendingCredential) return;
    const oauth = window.google?.accounts?.oauth2;
    if (!oauth) {
      message('Đang tải đăng nhập Google. Bấm lại sau khi cửa sổ sẵn sàng.');
      loadIdentity().then(() => message('Bấm Đăng nhập Google để chọn tài khoản.')).catch(handleError);
      return;
    }
    try {
      client ||= oauth.initTokenClient({
        client_id: config.googleClientId,
        scope,
        include_granted_scopes: false,
        callback: receiveToken,
        error_callback: (error) => {
          pendingCredential = false;
          message(error.type === 'popup_failed_to_open'
            ? 'Trình duyệt đã chặn cửa sổ Google. Cho phép cửa sổ bật lên rồi thử lại.'
            : 'Đăng nhập Google chưa hoàn tất. Bấm để thử lại.');
        }
      });
      pendingCredential = true;
      message('Chọn tài khoản Google trong cửa sổ đăng nhập.');
      client.requestAccessToken({ prompt: 'select_account' });
    } catch {
      pendingCredential = false;
      message('Không khởi tạo được đăng nhập Google. Kiểm tra cấu hình OAuth của địa chỉ ứng dụng.');
    }
  }

  async function receiveToken(response) {
    pendingCredential = false;
    if (!response.access_token || !String(response.scope ?? '').split(/\s+/).includes(scope)) {
      message('Google chưa cấp quyền đọc Drive. Đăng nhập lại và chọn quyền xem tệp Drive.');
      return;
    }
    const session = apiSession = { token: response.access_token };
    expiryTimer = setTimeout(() => {
      disconnect();
      message('Phiên Google đã hết hạn. Hãy đăng nhập lại.');
    }, Math.max(1, (Number(response.expires_in) || 3600) - 30) * 1000);
    el('driveAccount').textContent = 'Đã kết nối Google Drive';
    updateControls();
    try {
      const info = await (await driveFetch('about', { fields: 'user(emailAddress,displayName)' })).json();
      if (apiSession !== session) return;
      el('driveAccount').textContent = info.user?.emailAddress || info.user?.displayName || 'Đã kết nối Google Drive';
    } catch (error) {
      if (apiSession !== session) return;
      if (error.status === 401) return handleError(error);
    }
    if (apiSession === session && folderInput.value.trim()) {
      await openRoot();
    } else if (apiSession === session) {
      message('Dán link thư mục tiến độ đã được chia sẻ cho tài khoản này.');
    }
  }

  async function driveFetch(path, params, refs = [], signal) {
    if (!apiSession) throw new Error('Hãy đăng nhập Google để mở thư mục.');
    const headers = { Authorization: 'Bearer ' + apiSession.token };
    const keys = refs.filter(({ id, key }) => idPattern.test(id || '') && idPattern.test(key || ''));
    if (keys.length) headers['X-Goog-Drive-Resource-Keys'] = keys.map(({ id, key }) => id + '/' + key).join(',');
    const url = new URL('https://www.googleapis.com/drive/v3/' + path);
    url.search = new URLSearchParams(params).toString();
    const response = await fetch(url, { headers, cache: 'no-store', signal });
    if (response.ok) return response;
    const body = await response.json().catch(() => ({}));
    const reason = body.error?.errors?.[0]?.reason;
    const byStatus = {
      403: 'Google Drive không cho phép thao tác. Hãy kiểm tra quyền xem và tải xuống của tài khoản này.',
      404: 'Không tìm thấy mục này. Hãy kiểm tra link và quyền chia sẻ cho đúng Gmail.',
      429: 'Google Drive đang giới hạn yêu cầu. Hãy thử lại sau.'
    };
    const error = new Error(reason === 'accessNotConfigured' || body.error?.status === 'SERVICE_DISABLED'
      ? 'Google Drive API chưa được bật trong dự án Google Cloud.'
      : byStatus[response.status] || 'Google Drive trả về lỗi ' + response.status + '.');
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

  async function openRoot() {
    try {
      const root = readFolder(folderInput.value);
      if (!apiSession) return requestSignIn();
      await showFolder([root]);
    } catch (error) {
      handleError(error);
    }
  }

  async function showFolder(path) {
    const request = startAction();
    const folder = path.at(-1);
    const options = { supportsAllDrives: 'true' };
    const folderParams = { ...options, fields: 'id,name,mimeType,driveId,trashed,resourceKey' };
    message('Đang tải danh sách tiến độ…');
    fileList.replaceChildren();
    try {
      const metadata = await (await driveFetch('files/' + folder.id, folderParams, path, request.signal)).json();
      if (metadata.mimeType !== folderMime || metadata.trashed) {
        throw new Error('Link này không trỏ tới thư mục Google Drive đang sử dụng.');
      }
      const ref = { id: folder.id, key: metadata.resourceKey || folder.key };
      const resolvedPath = [...path.slice(0, -1), ref];
      const params = {
        ...options,
        includeItemsFromAllDrives: 'true',
        q: "'" + folder.id + "' in parents and trashed = false",
        fields: 'nextPageToken,files(id,name,mimeType,modifiedTime,resourceKey,size,capabilities(canDownload))',
        pageSize: '1000',
        corpora: metadata.driveId ? 'drive' : 'user'
      };
      if (metadata.driveId) params.driveId = metadata.driveId;
      const items = [];
      do {
        const data = await (await driveFetch('files', params, resolvedPath, request.signal)).json();
        items.push(...(data.files || []).filter((file) => file.mimeType === folderMime || filePattern.test(file.name)));
        params.pageToken = data.nextPageToken;
      } while (params.pageToken);
      if (request.signal.aborted) return;
      trail = resolvedPath;
      folderName = metadata.name;
      const rootUrl = folderLink(trail[0]);
      try { localStorage.setItem(storageKey, rootUrl); } catch {}
      folderInput.value = rootUrl;
      renderFiles(items);
      const count = items.filter((file) => file.mimeType !== folderMime).length;
      message(count ? count + ' tệp tiến độ • Bản cập nhật mới nhất ở trên' : 'Thư mục này chưa có tệp tiến độ.');
      updateControls();
    } catch (error) {
      if (!request.signal.aborted) handleError(error);
    } finally {
      endAction(request);
    }
  }

  function renderFiles(items) {
    const sorted = items.sort((a, b) => {
      if (a.mimeType === folderMime && b.mimeType !== folderMime) return -1;
      if (b.mimeType === folderMime && a.mimeType !== folderMime) return 1;
      return (b.modifiedTime || '').localeCompare(a.modifiedTime || '') || a.name.localeCompare(b.name, 'vi');
    });
    const rows = sorted.map((file) => {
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
      meta.textContent = isFolder ? 'Thư mục' : (modified ? 'Cập nhật ' + modified : 'Tệp tiến độ');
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

  async function openDriveFile(file) {
    if (file.capabilities?.canDownload === false) {
      message('Chủ sở hữu đã giới hạn quyền tải xuống của tệp này.');
      return;
    }
    if (Number(file.size) > MAX_SCHEDULE_BYTES) {
      message('Tệp vượt quá giới hạn 30 MB. Hãy mở tệp tiến độ nhỏ hơn.');
      return;
    }
    const request = startAction();
    message('Đang mở ' + file.name + '…');
    try {
      const ref = { id: file.id, key: file.resourceKey };
      const response = await driveFetch('files/' + file.id, { supportsAllDrives: 'true', alt: 'media' }, [...trail, ref], request.signal);
      const blob = await response.blob();
      const project = await readSchedule(new File([blob], file.name), request.signal);
      if (request.signal.aborted) return;
      project.drive = true;
      project.updatedAt = file.modifiedTime || project.updatedAt;
      project.sourceType += ' · Google Drive';
      await loadProjectIntoApp(project, false);
      if (request.signal.aborted) return;
      dialog.close();
      showToast('Đã mở ' + file.name, 'success');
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
    if (!config.googleClientId) {
      message('Chưa cấu hình đăng nhập Drive. Có thể mở tệp trên thiết bị hoặc xem dữ liệu mẫu.');
    } else if (!apiSession) {
      loadIdentity().catch(handleError);
    } else if (trail.length) {
      showFolder(trail);
    }
  });
  el('driveConnect').addEventListener('pointerenter', () => {
    if (config.googleClientId) loadIdentity().catch(handleError);
  });
  el('driveConnect').addEventListener('click', requestSignIn);
  el('driveDisconnect').addEventListener('click', () => {
    disconnect();
    message('Đã thoát tài khoản trong ứng dụng.');
  });
  el('driveFolderForm').addEventListener('submit', (event) => {
    event.preventDefault();
    openRoot();
  });
  el('driveRefresh').addEventListener('click', () => showFolder(trail));
  el('driveUp').addEventListener('click', () => showFolder(trail.slice(0, -1)));
  el('driveCopy').addEventListener('click', async () => {
    const current = trail.at(-1);
    if (!current) return;
    const url = new URL(location.origin + location.pathname);
    url.searchParams.set('folder', current.id);
    if (current.key) url.searchParams.set('resourcekey', current.key);
    try {
      await navigator.clipboard.writeText(url.href);
      message('Đã sao chép link. Người nhận cần được cấp quyền trên Drive.');
    } catch {
      window.prompt('Sao chép link ứng dụng', url.href);
    }
  });
  dialog.addEventListener('close', () => {
    action?.abort();
    if (action) endAction(action);
  });
  updateControls();
  if (config.googleClientId && idPattern.test(sharedFolder || '')) el('driveOpen').click();
})();
