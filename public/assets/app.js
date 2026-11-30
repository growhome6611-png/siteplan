const MAX_SCHEDULE_BYTES = 30 * 1024 * 1024;

const AppState = {
  currentProject: null, // { id, name, updatedAt, sourceType, tasks: [] }
  activeTab: 'list',    // 'list' | 'gantt'
  filter: 'all',        // 'all' | 'inprogress' | 'delayed' | 'critical' | 'completed'
  searchQuery: '',
  collapsedIds: new Set(),
  allCollapsed: false,
  ganttZoom: 'week',    // 'day' | 'week' | 'month'
};

const PREDECESSOR_TYPES = {
  0: 'FF',
  1: 'FS',
  2: 'SF',
  3: 'SS'
};

/**
 * =========================================================================
 * 3. LƯU TRỮ CỤC BỘ BẰNG INDEXEDDB (TỰ ĐỘNG NHỚ DỰ ÁN VỪA MỞ)
 * =========================================================================
 */
const ProjectDB = {
  dbName: 'SitePlanProDB',
  storeName: 'projects',
  version: 1,

  open() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error('Trình duyệt không hỗ trợ IndexedDB'));
        return;
      }
      const req = indexedDB.open(this.dbName, this.version);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          const store = db.createObjectStore(this.storeName, { keyPath: 'id' });
          store.createIndex('lastOpened', 'lastOpened', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  },

  async saveProject(project) {
    try {
      const db = await this.open();
      const tx = db.transaction(this.storeName, 'readwrite');
      const store = tx.objectStore(this.storeName);
      project.lastOpened = Date.now();
      store.put(project);
      localStorage.setItem('siteplan_last_project_id', project.id);
      return new Promise((resolve) => {
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      });
    } catch (e) {
      console.warn('Lỗi lưu IndexedDB:', e);
      return false;
    }
  },

  async getAllProjects() {
    try {
      const db = await this.open();
      const tx = db.transaction(this.storeName, 'readonly');
      const store = tx.objectStore(this.storeName);
      return new Promise((resolve) => {
        const req = store.getAll();
        req.onsuccess = () => {
          const list = req.result || [];
          list.sort((a, b) => (b.lastOpened || 0) - (a.lastOpened || 0));
          resolve(list);
        };
        req.onerror = () => resolve([]);
      });
    } catch (e) {
      return [];
    }
  },

  async getProjectById(id) {
    try {
      const db = await this.open();
      const tx = db.transaction(this.storeName, 'readonly');
      const store = tx.objectStore(this.storeName);
      return new Promise((resolve) => {
        const req = store.get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
    } catch (e) {
      return null;
    }
  },

  async deleteProject(id) {
    try {
      const db = await this.open();
      const tx = db.transaction(this.storeName, 'readwrite');
      tx.objectStore(this.storeName).delete(id);
      return new Promise((resolve) => {
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      });
    } catch (e) {
      return false;
    }
  }
};

/**
 * =========================================================================
 * 4. CÁC HÀM XỬ LÝ NGÀY THÁNG & TIỆN ÍCH CHUYÊN NGÀNH XÂY DỰNG
 * =========================================================================
 */
function parseFlexibleDate(val) {
  if (!val) return null;
  if (val instanceof Date && !isNaN(val.getTime())) return val;

  // Số serial của Excel (VD: 46355)
  if (typeof val === 'number' && val > 20000 && val < 90000) {
    const utcDays = Math.floor(val - 25569);
    const utcValue = utcDays * 86400;
    const dateInfo = new Date(utcValue * 1000);
    return new Date(dateInfo.getUTCFullYear(), dateInfo.getUTCMonth(), dateInfo.getUTCDate(), 8, 0, 0);
  }

  const str = String(val).trim();
  if (!str) return null;

  // Định dạng ISO của MS Project: 2026-11-29T08:00:00
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    const d = new Date(str);
    if (!isNaN(d.getTime())) return d;
  }

  // Định dạng phổ biến Việt Nam: DD/MM/YYYY hoặc DD-MM-YYYY (có thể kèm giờ)
  const vnMatch = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})(?:\s+(\d{1,2}):(\d{1,2}))?/);
  if (vnMatch) {
    const day = parseInt(vnMatch[1], 10);
    const month = parseInt(vnMatch[2], 10) - 1;
    let year = parseInt(vnMatch[3], 10);
    if (year < 100) year += 2000;
    const hour = vnMatch[4] ? parseInt(vnMatch[4], 10) : 8;
    const min = vnMatch[5] ? parseInt(vnMatch[5], 10) : 0;
    const d = new Date(year, month, day, hour, min, 0);
    if (!isNaN(d.getTime())) return d;
  }

  const fallback = new Date(str);
  return isNaN(fallback.getTime()) ? null : fallback;
}

function formatDateShort(dateStr) {
  const d = parseFlexibleDate(dateStr);
  if (!d) return '--/--';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(-2);
  return `${dd}/${mm}/${yy}`;
}

function formatDateFull(dateStr) {
  const d = parseFlexibleDate(dateStr);
  if (!d) return 'Chưa xác định';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} (${hh}:${min})`;
}

// Chuyển đổi Duration chuẩn ISO 8601 của MS Project (VD: PT80H0M0S -> 10 ngày)
function parseMSProjectDuration(durStr, startDate, finishDate, minutesPerDay = 480) {
  if (typeof durStr === 'number') return Math.round(durStr * 10) / 10;
  if (durStr) {
    const s = String(durStr).trim();
    const isoMatch = s.match(/^P(?:(\d+(?:\.\d+)?)D)?(?:T(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+(?:\.\d+)?)S)?)?$/i);
    if (isoMatch) {
      const [days, hours, minutes, seconds] = isoMatch.slice(1).map((part) => Number(part || 0));
      return Math.round((days + (hours * 60 + minutes + seconds / 60) / minutesPerDay) * 100) / 100;
    }
    // Dạng số kèm chữ: "12 ngày", "15d", "10 days"
    const numMatch = s.match(/([\d.,]+)/);
    if (numMatch) {
      return parseFloat(numMatch[1].replace(',', '.'));
    }
  }
  // Tính theo chênh lệch ngày nếu thiếu cột Duration
  const d1 = parseFlexibleDate(startDate);
  const d2 = parseFlexibleDate(finishDate);
  if (d1 && d2) {
    const diff = Math.max(0, Math.round((d2 - d1) / (1000 * 60 * 60 * 24)));
    return diff === 0 ? 1 : diff;
  }
  return 0;
}

function isTaskDelayed(task) {
  if (task.percentComplete >= 100) return false;
  const finish = parseFlexibleDate(task.finish);
  if (!finish) return false;
  const todayEnd = new Date();
  todayEnd.setHours(0, 0, 0, 0);
  const finishDay = new Date(finish);
  finishDay.setHours(0, 0, 0, 0);
  return finishDay < todayEnd;
}

function isTaskInProgress(task) {
  if (task.percentComplete >= 100) return false;
  if (task.percentComplete > 0) return true;
  const start = parseFlexibleDate(task.start);
  const finish = parseFlexibleDate(task.finish);
  if (!start || !finish) return false;
  const today = new Date();
  return start <= today && today <= finish;
}

function escapeHTML(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  const colors = {
    info: 'bg-slate-900 text-white dark:bg-slate-800 border-slate-700',
    success: 'bg-emerald-600 text-white border-emerald-500',
    error: 'bg-rose-600 text-white border-rose-500'
  };
  toast.className = `px-4 py-3 rounded-2xl border shadow-xl text-xs sm:text-sm font-semibold text-center transition-all duration-300 transform translate-y-2 opacity-0 ${colors[type] || colors.info}`;
  toast.textContent = message;
  container.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-2', 'opacity-0');
  });

  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

/**
 * =========================================================================
 * 5. BỘ ĐỌC FILE MS PROJECT XML (.XML) & EXCEL (.XLSX, .XLS, .CSV)
 * =========================================================================
 */
function parseMSProjectXML(xmlText, fileName) {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
  const parserError = xmlDoc.querySelector('parsererror');
  if (parserError) {
    throw new Error('Tệp XML không hợp lệ hoặc bị lỗi định dạng.');
  }

  if (xmlDoc.doctype) throw new Error('Tệp XML có khai báo DTD. Hãy xuất lại XML từ Microsoft Project.');

  // Lấy tên dự án từ thẻ <Title> hoặc <Name> của <Project>
  const projectNode = xmlDoc.querySelector('Project');
  if (!projectNode) {
    throw new Error('Không tìm thấy cấu trúc <Project> chuẩn của Microsoft Project.');
  }

  const rawTitle =
    projectNode.querySelector(':scope > Title')?.textContent?.trim() ||
    projectNode.querySelector(':scope > Name')?.textContent?.trim() ||
    fileName.replace(/\.xml$/i, '');

  const taskNodes = Array.from(xmlDoc.querySelectorAll('Tasks > Task'));
  if (taskNodes.length === 0) {
    throw new Error('Tệp XML không chứa danh sách công việc (<Task>).');
  }

  const getTagText = (parent, tagName) => {
    const el = parent.querySelector(`:scope > ${tagName}`);
    return el ? el.textContent.trim() : '';
  };

  const minutesPerDay = Math.max(1, Number(getTagText(projectNode, 'MinutesPerDay')) || 480);
  const rawTasks = [];
  taskNodes.forEach((node) => {
    const uid = getTagText(node, 'UID');
    const id = getTagText(node, 'ID');
    const name = getTagText(node, 'Name');
    const outlineLevel = parseInt(getTagText(node, 'OutlineLevel') || '1', 10);

    // Bỏ qua dòng 0 (Project Summary Task ẩn của MS Project nếu trùng tên hoặc outlineLevel === 0)
    if (outlineLevel === 0 || id === '0' || !name && !getTagText(node, 'Start')) return;

    const wbs = getTagText(node, 'WBS') || getTagText(node, 'OutlineNumber') || id;
    const start = getTagText(node, 'Start');
    const finish = getTagText(node, 'Finish');
    const durationRaw = getTagText(node, 'Duration');
    const percentComplete = Math.min(100, Math.max(0, parseInt(getTagText(node, 'PercentComplete'), 10) || 0));
    const critical = /^(1|true)$/i.test(getTagText(node, 'Critical'));
    const summary = /^(1|true)$/i.test(getTagText(node, 'Summary'));
    const notes = getTagText(node, 'Notes');

    // Đọc PredecessorLink
    const predNodes = Array.from(node.querySelectorAll(':scope > PredecessorLink'));
    const predecessors = predNodes.map((pNode) => {
      const predUID = getTagText(pNode, 'PredecessorUID');
      const typeCode = parseInt(getTagText(pNode, 'Type') || '1', 10);
      const linkLag = parseInt(getTagText(pNode, 'LinkLag') || '0', 10);
      return {
        uid: predUID,
        type: PREDECESSOR_TYPES[typeCode] || 'FS',
        lagDays: getTagText(pNode, 'LagFormat') === '19' ? 0 : Math.round(linkLag / minutesPerDay) / 10,
        lagLabel: getTagText(pNode, 'LagFormat') === '19' && linkLag ? linkLag / 10 + '%' : ''
      };
    });

    rawTasks.push({
      uid: uid || String(rawTasks.length + 1),
      id: id || String(rawTasks.length + 1),
      name: name || `Công việc #${id}`,
      outlineLevel: Math.max(1, outlineLevel),
      wbs,
      start,
      finish,
      duration: parseMSProjectDuration(durationRaw, start, finish, minutesPerDay),
      percentComplete,
      critical,
      summary,
      milestone: /^(1|true)$/i.test(getTagText(node, 'Milestone')),
      notes,
      predecessors,
      hasChildren: false,
      parentUid: null
    });
  });

  if (!rawTasks.length) throw new Error('Tệp XML không có công việc để hiển thị.');
  const structuredTasks = buildHierarchyFromOutline(rawTasks);
  return {
    id: 'proj_' + Date.now(),
    name: rawTitle,
    updatedAt: new Date().toISOString(),
    sourceType: 'MS Project XML',
    tasks: structuredTasks
  };
}

function parseExcelWorkbook(arrayBuffer, fileName) {
  if (typeof XLSX === 'undefined') {
    throw new Error('Thư viện đọc Excel chưa sẵn sàng. Vui lòng kiểm tra kết nối mạng.');
  }
  const workbook = XLSX.read(arrayBuffer, { type: 'array', cellDates: true });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

  if (!rows || rows.length < 2) {
    throw new Error('Tệp Excel trống hoặc không đủ dữ liệu.');
  }

  // Tìm dòng tiêu đề (header row) trong 10 dòng đầu tiên
  let headerRowIndex = 0;
  const keywords = ['tên', 'công việc', 'hạng mục', 'task', 'name', 'bắt đầu', 'start', 'kết thúc', 'finish', 'wbs', 'stt'];
  for (let i = 0; i < Math.min(10, rows.length); i++) {
    const rowStr = rows[i].map((c) => String(c).toLowerCase()).join(' ');
    const matchCount = keywords.filter((kw) => rowStr.includes(kw)).length;
    if (matchCount >= 2) {
      headerRowIndex = i;
      break;
    }
  }

  const headers = rows[headerRowIndex].map((h) => String(h).trim().toLowerCase());

  // Hàm tìm chỉ số cột linh hoạt
  const findCol = (patterns) => {
    for (const p of patterns) {
      const idx = headers.findIndex((h) => h === p || h.includes(p));
      if (idx !== -1) return idx;
    }
    return -1;
  };

  const colWbs = findCol(['wbs', 'mã cv', 'mã hạng mục', 'stt', 'id']);
  const colName = findCol(['tên công việc', 'tên hạng mục', 'nội dung công việc', 'công việc', 'hạng mục', 'task name', 'name', 'activity']);
  const colStart = findCol(['bắt đầu', 'ngày bắt đầu', 'khởi công', 'start', 'begin']);
  const colFinish = findCol(['kết thúc', 'ngày kết thúc', 'hoàn thành dự kiến', 'finish', 'end']);
  const colDur = findCol(['thời lượng', 'số ngày', 'thời gian', 'duration', 'days']);
  const colPercent = findCol(['% hoàn thành', 'hoàn thành', 'tiến độ', '%', 'percent', 'progress']);
  const colCritical = findCol(['đường găng', 'găng', 'critical']);
  const colNotes = findCol(['ghi chú', 'biện pháp', 'notes', 'note', 'remark', 'nhà thầu']);
  const colPred = findCol(['tiền nhiệm', 'công việc trước', 'predecessor']);

  if (colName === -1) {
    throw new Error('Không nhận diện được cột "Tên công việc / Hạng mục" trong file Excel.');
  }

  const rawTasks = [];
  for (let r = headerRowIndex + 1; r < rows.length; r++) {
    const row = rows[r];
    const rawName = String(row[colName] || '').trim();
    if (!rawName) continue;

    const wbsVal = colWbs !== -1 ? String(row[colWbs] || '').trim() : String(rawTasks.length + 1);
    const startDate = colStart !== -1 ? parseFlexibleDate(row[colStart]) : null;
    const finishDate = colFinish !== -1 ? parseFlexibleDate(row[colFinish]) : null;

    let pct = 0;
    if (colPercent !== -1 && row[colPercent] !== '') {
      let pVal = parseFloat(String(row[colPercent]).replace('%', '').replace(',', '.'));
      if (!isNaN(pVal)) {
        // Excel thường lưu 0.85 cho 85%
        if (pVal > 0 && pVal <= 1 && String(row[colPercent]).indexOf('%') === -1) {
          pVal = Math.round(pVal * 100);
        }
        pct = Math.min(100, Math.max(0, Math.round(pVal)));
      }
    }

    // Suy luận cấp độ OutlineLevel từ mã WBS (VD: "1.2.1" -> level 3) hoặc khoảng trắng đầu dòng
    let outlineLevel = 1;
    if (wbsVal && /^\d+(\.\d+)+$/.test(wbsVal)) {
      outlineLevel = wbsVal.split('.').length;
    } else {
      const leadingSpaces = (String(row[colName] || '').match(/^\s+/) || [''])[0].length;
      if (leadingSpaces >= 2) outlineLevel = Math.min(5, Math.floor(leadingSpaces / 2) + 1);
    }

    const critRaw = colCritical !== -1 ? String(row[colCritical] || '').toLowerCase() : '';
    const isCritical = ['1', 'true', 'yes', 'có', 'x', 'găng'].includes(critRaw);

    const predRaw = colPred !== -1 ? String(row[colPred] || '').trim() : '';
    const predecessors = predRaw
      ? predRaw.split(/[,;]/).map((p) => ({ uid: p.trim(), type: 'FS', lagDays: 0 }))
      : [];

    rawTasks.push({
      uid: String(rawTasks.length + 1),
      id: String(rawTasks.length + 1),
      name: rawName,
      outlineLevel,
      wbs: wbsVal || String(rawTasks.length + 1),
      start: startDate ? startDate.toISOString() : '',
      finish: finishDate ? finishDate.toISOString() : '',
      duration: parseMSProjectDuration(colDur !== -1 ? row[colDur] : '', startDate, finishDate),
      percentComplete: pct,
      critical: isCritical,
      summary: false,
      notes: colNotes !== -1 ? String(row[colNotes] || '').trim() : '',
      predecessors,
      hasChildren: false,
      parentUid: null
    });
  }

  if (rawTasks.length === 0) {
    throw new Error('Không trích xuất được công việc nào từ tệp Excel.');
  }

  const structuredTasks = buildHierarchyFromOutline(rawTasks);
  return {
    id: 'proj_' + Date.now(),
    name: fileName.replace(/\.(xlsx|xls|csv)$/i, ''),
    updatedAt: new Date().toISOString(),
    sourceType: 'Excel / CSV',
    tasks: structuredTasks
  };
}

/**
 * Xây dựng quan hệ Cha - Con tự động dựa trên OutlineLevel
 */
function buildHierarchyFromOutline(tasks) {
  const stack = []; // Lưu các node cha theo level
  for (let i = 0; i < tasks.length; i++) {
    const current = tasks[i];
    current.hasChildren = false;
    current.parentUid = null;

    // Kiểm tra xem phần tử kế tiếp có OutlineLevel lớn hơn không -> current là Summary/Cha
    if (i + 1 < tasks.length && tasks[i + 1].outlineLevel > current.outlineLevel) {
      current.hasChildren = true;
      current.summary = true;
    }

    while (stack.length > 0 && stack[stack.length - 1].outlineLevel >= current.outlineLevel) {
      stack.pop();
    }

    if (stack.length > 0) {
      const parent = stack[stack.length - 1];
      current.parentUid = parent.uid;
      parent.hasChildren = true;
      parent.summary = true;
    }

    stack.push(current);
  }
  return tasks;
}

/**
 * =========================================================================
 * 6. DỮ LIỆU MẪU THỰC TẾ: DỰ ÁN NHÀ XƯỞNG CÔNG NGHIỆP (TƯƠNG ĐỐI NGÀY HIỆN TẠI)
 * =========================================================================
 */
function createSampleIndustrialProject() {
  const today = new Date();
  const addDays = (offset) => {
    const d = new Date(today);
    d.setDate(d.getDate() + offset);
    d.setHours(8, 0, 0, 0);
    return d.toISOString();
  };

  const rawTasks = [
    { uid: '1', id: '1', wbs: '1', outlineLevel: 1, name: 'GĐ 1: CÔNG TÁC CHUẨN BỊ & SAN LẤP MẶT BẰNG', start: addDays(-45), finish: addDays(-30), duration: 15, percentComplete: 100, critical: true, summary: true, notes: 'Đã bàn giao mặt bằng sạch và mốc tọa độ VN2000.', predecessors: [] },
    { uid: '2', id: '2', wbs: '1.1', outlineLevel: 2, name: 'Định vị tim trục, dựng hàng rào & lán trại BCH', start: addDays(-45), finish: addDays(-40), duration: 5, percentComplete: 100, critical: false, summary: false, notes: 'Hoàn thành trạm cân và cầu rửa xe cổng chính.', predecessors: [] },
    { uid: '3', id: '3', wbs: '1.2', outlineLevel: 2, name: 'Đào bóc hữu cơ & lu lèn nền đạt K95', start: addDays(-42), finish: addDays(-30), duration: 12, percentComplete: 100, critical: true, summary: false, notes: 'Thí nghiệm độ chặt hiện trường đạt 18/18 điểm.', predecessors: [{ uid: '2', type: 'SS', lagDays: 3 }] },

    { uid: '4', id: '4', wbs: '2', outlineLevel: 1, name: 'GĐ 2: THI CÔNG CỌC & KẾT CẤU MÓNG NHÀ XƯỞNG', start: addDays(-29), finish: addDays(-5), duration: 24, percentComplete: 92, critical: true, summary: true, notes: 'Còn 2 đài móng trục G-H đang chờ tháo ván khuôn.', predecessors: [{ uid: '3', type: 'FS', lagDays: 0 }] },
    { uid: '5', id: '5', wbs: '2.1', outlineLevel: 2, name: 'Ép cọc BTCT D400 đại trà (180 tim cọc)', start: addDays(-29), finish: addDays(-16), duration: 13, percentComplete: 100, critical: true, summary: false, notes: 'Đã thí nghiệm nén tĩnh 2 cọc đạt 200% tải thiết kế.', predecessors: [{ uid: '3', type: 'FS', lagDays: 0 }] },
    { uid: '6', id: '6', wbs: '2.2', outlineLevel: 2, name: 'Đào đất hố móng, đập đầu cọc & đổ bê tông lót', start: addDays(-18), finish: addDays(-11), duration: 7, percentComplete: 100, critical: true, summary: false, notes: 'Bê tông lót M100 dày 100mm.', predecessors: [{ uid: '5', type: 'SS', lagDays: 10 }] },
    { uid: '7', id: '7', wbs: '2.3', outlineLevel: 2, name: 'Gia công lắp dựng cốt thép, bulông neo & đổ BT đài móng', start: addDays(-12), finish: addDays(-3), duration: 9, percentComplete: 85, critical: true, summary: false, notes: 'CẢNH BÁO: Trễ 3 ngày do mưa lớn khu vực trục 12-15. Kiểm tra kỹ cao độ bulông neo M30 trước khi đổ BT.', predecessors: [{ uid: '6', type: 'FS', lagDays: -1 }] },

    { uid: '8', id: '8', wbs: '3', outlineLevel: 1, name: 'GĐ 3: KẾT CẤU THÉP TIỀN CHẾ & BAO CHE', start: addDays(-4), finish: addDays(24), duration: 28, percentComplete: 35, critical: true, summary: true, notes: 'Nhà thầu kết cấu thép Zamil đang lắp khung kèo nhịp 1-8.', predecessors: [{ uid: '7', type: 'FS', lagDays: 0 }] },
    { uid: '9', id: '9', wbs: '3.1', outlineLevel: 2, name: 'Gia công cấu kiện kèo thép tại nhà máy & sơn chống gỉ', start: addDays(-15), finish: addDays(2), duration: 17, percentComplete: 90, critical: false, summary: false, notes: 'Đã tập kết 85% cấu kiện tại công trường.', predecessors: [] },
    { uid: '10', id: '10', wbs: '3.2', outlineLevel: 2, name: 'Lắp dựng cột, kèo thép chính & giằng mái', start: addDays(-2), finish: addDays(14), duration: 16, percentComplete: 25, critical: true, summary: false, notes: 'Sử dụng 02 cẩu bánh lốp 50T. Kiểm tra lực siết bulông cường độ cao 10.9 bằng cờ lê lực.', predecessors: [{ uid: '7', type: 'FS', lagDays: 0 }, { uid: '9', type: 'SS', lagDays: 12 }] },
    { uid: '11', id: '11', wbs: '3.3', outlineLevel: 2, name: 'Lợp tôn mái Seamlock 2 lớp cách nhiệt bông thủy tinh', start: addDays(10), finish: addDays(22), duration: 12, percentComplete: 0, critical: true, summary: false, notes: 'Bắt buộc lắp dây cứu sinh toàn tuyến mái trước khi thi công.', predecessors: [{ uid: '10', type: 'SS', lagDays: 11 }] },
    { uid: '12', id: '12', wbs: '3.4', outlineLevel: 2, name: 'Xây tường bao che gạch không nung & lắp tôn vách', start: addDays(8), finish: addDays(24), duration: 16, percentComplete: 0, critical: false, summary: false, notes: 'Xây tường cao 2.4m, giằng BTCT đỉnh tường.', predecessors: [{ uid: '10', type: 'SS', lagDays: 9 }] },

    { uid: '13', id: '13', wbs: '4', outlineLevel: 1, name: 'GĐ 4: NỀN NHÀ XƯỞNG BÊ TÔNG CỐT THÉP & SƠN EPOXY', start: addDays(15), finish: addDays(38), duration: 23, percentComplete: 0, critical: true, summary: true, notes: 'Yêu cầu độ phẳng mặt nền FF35 / FL25.', predecessors: [{ uid: '11', type: 'SS', lagDays: 5 }] },
    { uid: '14', id: '14', wbs: '4.1', outlineLevel: 2, name: 'Rải cấp phối đá dăm, lu lèn & trải nilon chống thấm', start: addDays(15), finish: addDays(21), duration: 6, percentComplete: 0, critical: true, summary: false, notes: 'Dày 200mm đầm chặt K98.', predecessors: [{ uid: '11', type: 'SS', lagDays: 5 }] },
    { uid: '15', id: '15', wbs: '4.2', outlineLevel: 2, name: 'Đổ bê tông nền M300 dày 180mm, xoa phẳng & cắt khe co giãn', start: addDays(22), finish: addDays(31), duration: 9, percentComplete: 0, critical: true, summary: false, notes: 'Dùng máy rải Laser Screed, rắc tăng cứng Sikafloor Chapdur xám.', predecessors: [{ uid: '14', type: 'FS', lagDays: 0 }] },
    { uid: '16', id: '16', wbs: '4.3', outlineLevel: 2, name: 'Thi công sơn Epoxy tự san phẳng 2mm (sau bảo dưỡng 21 ngày)', start: addDays(32), finish: addDays(38), duration: 6, percentComplete: 0, critical: false, summary: false, notes: 'Đo độ ẩm nền < 4% mới được lăn sơn lót.', predecessors: [{ uid: '15', type: 'FS', lagDays: 0 }] },

    { uid: '17', id: '17', wbs: '5', outlineLevel: 1, name: 'GĐ 5: HỆ THỐNG CƠ ĐIỆN (MEP) & PCCC NGHIỆM THU', start: addDays(14), finish: addDays(45), duration: 31, percentComplete: 5, critical: true, summary: true, notes: 'Hồ sơ thẩm duyệt PCCC số 412/TD-PCCC.', predecessors: [{ uid: '10', type: 'FS', lagDays: 0 }] },
    { uid: '18', id: '18', wbs: '5.1', outlineLevel: 2, name: 'Lắp đặt tuyến ống chữa cháy Sprinkler & tủ vách tường', start: addDays(14), finish: addDays(30), duration: 16, percentComplete: 10, critical: true, summary: false, notes: 'Thử áp lực đường ống 12 bar trong 2 giờ.', predecessors: [{ uid: '10', type: 'FS', lagDays: 0 }] },
    { uid: '19', id: '19', wbs: '5.2', outlineLevel: 2, name: 'Kéo cáp động lực, lắp thang máng cáp & đèn Highbay LED', start: addDays(20), finish: addDays(36), duration: 16, percentComplete: 0, critical: false, summary: false, notes: 'Đo điện trở cách điện và tiếp địa an toàn < 4 Ohm.', predecessors: [{ uid: '11', type: 'FS', lagDays: -2 }] },
    { uid: '20', id: '20', wbs: '5.3', outlineLevel: 2, name: 'Chạy thử liên động, nghiệm thu PCCC & Bàn giao đưa vào sử dụng', start: addDays(39), finish: addDays(45), duration: 6, percentComplete: 0, critical: true, summary: false, notes: 'Mốc bàn giao chìa khóa trao tay cho Chủ đầu tư.', predecessors: [{ uid: '16', type: 'FS', lagDays: 0 }, { uid: '18', type: 'FS', lagDays: 0 }, { uid: '19', type: 'FS', lagDays: 0 }] }
  ];

  return {
    id: 'sample_industrial_factory',
    name: 'Dự án Nhà Xưởng Công Nghiệp KCN VSIP - GĐ 1',
    updatedAt: new Date().toISOString(),
    sourceType: 'Dữ liệu mẫu',
    tasks: buildHierarchyFromOutline(rawTasks)
  };
}

/**
 * =========================================================================
 * 7. XỬ LÝ LỌC DỮ LIỆU & HIỂN THỊ GIAO DIỆN (LIST WBS + GANTT CHART)
 * =========================================================================
 */
function getFilteredTasks() {
  const project = AppState.currentProject;
  if (!project || !project.tasks) return [];

  const q = AppState.searchQuery.trim().toLowerCase();
  const filter = AppState.filter;

  // Bước 1: Xác định các task khớp điều kiện tìm kiếm / bộ lọc
  const matchedUids = new Set();
  const parentMap = new Map();
  project.tasks.forEach((t) => parentMap.set(t.uid, t.parentUid));

  const matchesCondition = (task) => {
    if (q) {
      const hay = `${task.wbs} ${task.name} ${task.notes}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (filter === 'inprogress') return isTaskInProgress(task);
    if (filter === 'delayed') return isTaskDelayed(task);
    if (filter === 'critical') return task.critical;
    if (filter === 'completed') return task.percentComplete >= 100;
    return true;
  };

  project.tasks.forEach((task) => {
    if (matchesCondition(task)) {
      matchedUids.add(task.uid);
      // Nếu đang lọc hoặc tìm kiếm, tự động giữ lại các hạng mục cha để giữ ngữ cảnh cây WBS
      if (q || filter !== 'all') {
        let pUid = task.parentUid;
        while (pUid) {
          matchedUids.add(pUid);
          pUid = parentMap.get(pUid);
        }
      }
    }
  });

  // Bước 2: Lọc bỏ các công việc con nếu hạng mục cha đang ở trạng thái thu gọn (collapse)
  // (Chỉ áp dụng collapse khi không tìm kiếm từ khóa)
  const visibleTasks = [];
  const hiddenParentUids = new Set();

  project.tasks.forEach((task) => {
    if (!matchedUids.has(task.uid)) return;

    if (!q && task.parentUid && (AppState.collapsedIds.has(task.parentUid) || hiddenParentUids.has(task.parentUid))) {
      hiddenParentUids.add(task.uid);
      return;
    }

    visibleTasks.push(task);
  });

  return visibleTasks;
}

function updateFilterCounts() {
  const tasks = AppState.currentProject?.tasks || [];
  let inprogress = 0;
  let delayed = 0;
  let critical = 0;
  let completed = 0;

  tasks.forEach((t) => {
    if (isTaskInProgress(t)) inprogress++;
    if (isTaskDelayed(t)) delayed++;
    if (t.critical) critical++;
    if (t.percentComplete >= 100) completed++;
  });

  document.querySelector('.count-all').textContent = tasks.length;
  document.querySelector('.count-inprogress').textContent = inprogress;
  document.querySelector('.count-delayed').textContent = delayed;
  document.querySelector('.count-critical').textContent = AppState.currentProject?.sourceType.startsWith('MS Project MPP') ? '—' : critical;
  document.querySelector('.count-completed').textContent = completed;

  const delayedBadge = document.getElementById('delayedCountBadge');
  if (delayed > 0) {
    delayedBadge.textContent = `${delayed} trễ hạn`;
    delayedBadge.classList.remove('hidden');
  } else {
    delayedBadge.classList.add('hidden');
  }
}

function renderProjectHeader() {
  const project = AppState.currentProject;
  if (!project) return;

  document.getElementById('projectTitle').textContent = project.name;
  document.getElementById('projectMeta').textContent = `${project.sourceType} • ${formatDateFull(project.updatedAt)}`;
  const criticalChip = document.querySelector('[data-filter=critical]');
  criticalChip.disabled = project.sourceType.startsWith('MS Project MPP');
  criticalChip.classList.toggle('opacity-50', criticalChip.disabled);
  criticalChip.title = criticalChip.disabled ? 'Mở bản Microsoft Project XML để xem đường găng' : '';

  const tasks = project.tasks;
  document.getElementById('totalTaskCount').textContent = tasks.length;

  // Tính tổng % hoàn thành (ưu tiên trung bình có trọng số theo thời lượng các đầu việc lá)
  const leafTasks = tasks.filter((t) => !t.hasChildren);
  const targetTasks = leafTasks.length > 0 ? leafTasks : tasks;
  let totalWeight = 0;
  let weightedDone = 0;
  let minStart = null;
  let maxFinish = null;

  targetTasks.forEach((t) => {
    const w = Math.max(1, t.duration || 1);
    totalWeight += w;
    weightedDone += w * (t.percentComplete || 0);
  });

  tasks.forEach((t) => {
    const s = parseFlexibleDate(t.start);
    const f = parseFlexibleDate(t.finish);
    if (s && (!minStart || s < minStart)) minStart = s;
    if (f && (!maxFinish || f > maxFinish)) maxFinish = f;
  });

  const overallPct = totalWeight > 0 ? Math.round(weightedDone / totalWeight) : 0;
  document.getElementById('overallPercent').textContent = `${overallPct}%`;
  document.getElementById('overallProgressBar').style.width = `${overallPct}%`;

  if (minStart && maxFinish) {
    document.getElementById('projectDateRange').textContent = `${formatDateShort(minStart)} → ${formatDateShort(maxFinish)}`;
  } else {
    document.getElementById('projectDateRange').textContent = '';
  }

  // Hiển thị các khu vực chức năng
  document.getElementById('emptyState').classList.add('hidden');
  document.getElementById('projectSummaryBar').classList.remove('hidden');
  document.getElementById('filterSection').classList.remove('hidden');
  document.getElementById('tabBar').classList.remove('hidden');
}

function renderAll() {
  if (!AppState.currentProject) return;
  renderProjectHeader();
  updateFilterCounts();

  const visibleTasks = getFilteredTasks();

  if (AppState.activeTab === 'list') {
    document.getElementById('listViewSection').classList.remove('hidden');
    document.getElementById('ganttViewSection').classList.add('hidden');
    renderWBSList(visibleTasks);
  } else {
    document.getElementById('listViewSection').classList.add('hidden');
    document.getElementById('ganttViewSection').classList.remove('hidden');
    renderGanttChart(visibleTasks);
  }
}

/**
 * RENDER TAB 1: DANH SÁCH WBS (TREE VIEW)
 */
function renderWBSList(tasks) {
  const container = document.getElementById('taskListContainer');
  const noResult = document.getElementById('noFilterResult');

  if (tasks.length === 0) {
    container.innerHTML = '';
    noResult.classList.remove('hidden');
    return;
  }
  noResult.classList.add('hidden');

  const html = tasks.map((task) => {
    const delayed = isTaskDelayed(task);
    const isDone = task.percentComplete >= 100;
    const isCollapsed = AppState.collapsedIds.has(task.uid);
    const indentPx = Math.min(36, (task.outlineLevel - 1) * 14);

    // Màu thanh tiến độ và viền trái
    let progressColor = 'bg-blue-600';
    let cardBorder = 'border-slate-200 dark:border-slate-800';
    if (isDone) {
      progressColor = 'bg-emerald-500';
    } else if (delayed) {
      progressColor = 'bg-amber-500';
      cardBorder = 'border-amber-300 dark:border-amber-800/80';
    } else if (task.critical) {
      progressColor = 'bg-rose-500';
    }

    const cardBg = task.hasChildren
      ? 'bg-slate-50/90 dark:bg-slate-900/95 shadow-sm'
      : 'bg-white dark:bg-slate-900';

    return `
      <div style="margin-left: ${indentPx}px"
           class="task-card group rounded-2xl border ${cardBorder} ${cardBg} p-3 transition active:scale-[0.99] cursor-pointer"
           data-uid="${escapeHTML(task.uid)}">
        <div class="flex items-start gap-2">
          <!-- Nút thu gọn / mở rộng nếu là hạng mục cha -->
          ${
            task.hasChildren
              ? `<button type="button" data-toggle-uid="${escapeHTML(task.uid)}"
                   class="collapse-btn mt-0.5 p-1.5 -ml-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-blue-100 dark:hover:bg-blue-900/50 shrink-0 transition">
                   <svg class="w-3.5 h-3.5 transform transition-transform ${isCollapsed ? '-rotate-90' : 'rotate-0'}" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                     <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/>
                   </svg>
                 </button>`
              : `<span class="mt-2 w-2 h-2 rounded-full shrink-0 ${
                  isDone ? 'bg-emerald-500' : task.critical ? 'bg-rose-500' : 'bg-blue-500'
                }"></span>`
          }

          <div class="min-w-0 flex-1">
            <!-- Dòng trên: WBS + Nhãn cảnh báo -->
            <div class="flex flex-wrap items-center gap-1.5 mb-1">
              <span class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-bold">
                ${escapeHTML(task.wbs)}
              </span>
              ${
                task.critical
                  ? `<span class="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 text-[10px] font-extrabold uppercase">Găng</span>`
                  : ''
              }
              ${
                delayed
                  ? `<span class="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 text-[10px] font-extrabold uppercase">Trễ hạn</span>`
                  : ''
              }
              ${
                task.notes
                  ? `<span class="text-slate-400 dark:text-slate-500" title="Có ghi chú">
                       <svg class="w-3.5 h-3.5 inline" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                         <path stroke-linecap="round" stroke-linejoin="round" d="M7 8h10M7 12h6m-6 4h8M5 4h14a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z"/>
                       </svg>
                     </span>`
                  : ''
              }
            </div>

            <!-- Tên công việc -->
            <div class="text-xs sm:text-sm ${task.hasChildren ? 'font-extrabold text-slate-900 dark:text-white' : 'font-semibold text-slate-800 dark:text-slate-100'} leading-snug">
              ${escapeHTML(task.name)}
            </div>

            <!-- Dòng dưới: Ngày BĐ - KT, Thời lượng & Thanh % -->
            <div class="mt-2 flex items-center justify-between gap-3">
              <div class="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5 shrink-0">
                <span>${formatDateShort(task.start)} - ${formatDateShort(task.finish)}</span>
                <span class="text-slate-300 dark:text-slate-700">•</span>
                <span class="font-semibold text-slate-600 dark:text-slate-300">${task.duration == null ? '—' : task.duration + 'd'}</span>
              </div>

              <!-- Thanh % mini -->
              <div class="flex items-center gap-2 flex-1 max-w-[130px] justify-end">
                <div class="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div class="h-full ${progressColor} rounded-full" style="width: ${task.percentComplete}%"></div>
                </div>
                <span class="text-[11px] font-extrabold w-8 text-right ${
                  isDone ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-200'
                }">${task.percentComplete}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');

  container.innerHTML = html;
}

/**
 * RENDER TAB 2: BIỂU ĐỒ GANTT THU GỌN CHO MOBILE
 */
function renderGanttChart(tasks) {
  const canvas = document.getElementById('ganttCanvas');
  if (tasks.length === 0) {
    canvas.innerHTML = `<div class="p-10 text-center text-xs text-slate-500">Không có dữ liệu hiển thị trên biểu đồ Gantt.</div>`;
    return;
  }

  // Tìm khoảng thời gian min - max của các công việc đang hiển thị
  let minTime = Infinity;
  let maxTime = -Infinity;

  tasks.forEach((t) => {
    const s = parseFlexibleDate(t.start);
    const f = parseFlexibleDate(t.finish);
    if (s && s.getTime() < minTime) minTime = s.getTime();
    if (f && f.getTime() > maxTime) maxTime = f.getTime();
  });

  if (!isFinite(minTime) || !isFinite(maxTime)) {
    canvas.innerHTML = `<div class="p-10 text-center text-xs text-slate-500">Các công việc chưa có thông tin ngày Bắt đầu / Kết thúc hợp lệ.</div>`;
    return;
  }

  // Mở rộng biên 3 ngày mỗi đầu cho thoáng biểu đồ
  const dayMs = 24 * 60 * 60 * 1000;
  const startDate = new Date(minTime - 3 * dayMs);
  startDate.setHours(0, 0, 0, 0);
  const endDate = new Date(maxTime + 4 * dayMs);
  endDate.setHours(23, 59, 59, 999);

  const totalDays = Math.max(7, Math.ceil((endDate - startDate) / dayMs));

  // Độ rộng mỗi ngày theo mức Zoom
  const pxPerDayMap = {
    day: 32,
    week: 14,
    month: 5.5
  };
  const pxPerDay = pxPerDayMap[AppState.ganttZoom] || 14;
  const timelineWidth = Math.max(320, Math.round(totalDays * pxPerDay));
  const leftColWidth = window.innerWidth < 420 ? 138 : 185;

  // Tạo các cột mốc thời gian trên trục X
  const ticks = [];
  const cursor = new Date(startDate);
  while (cursor <= endDate) {
    const offsetDays = (cursor - startDate) / dayMs;
    const leftPx = Math.round(offsetDays * pxPerDay);
    let label = '';
    let showTick = false;

    if (AppState.ganttZoom === 'day') {
      showTick = true;
      label = `${cursor.getDate()}/${cursor.getMonth() + 1}`;
    } else if (AppState.ganttZoom === 'week') {
      // Hiển thị ngày Thứ 2 hàng tuần
      if (cursor.getDay() === 1 || offsetDays === 0) {
        showTick = true;
        label = `${String(cursor.getDate()).padStart(2, '0')}/${String(cursor.getMonth() + 1).padStart(2, '0')}`;
      }
    } else {
      // Hiển thị ngày mùng 1 hàng tháng
      if (cursor.getDate() === 1 || offsetDays === 0) {
        showTick = true;
        label = `T${cursor.getMonth() + 1}/${String(cursor.getFullYear()).slice(-2)}`;
      }
    }

    if (showTick) {
      ticks.push({ leftPx, label });
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  // Vị trí đường kẻ "Hôm nay" (Today line)
  const today = new Date();
  const todayOffsetDays = (today - startDate) / dayMs;
  const showTodayLine = todayOffsetDays >= 0 && todayOffsetDays <= totalDays;
  const todayLeftPx = Math.round(todayOffsetDays * pxPerDay);

  // Header trục thời gian
  const headerHtml = `
    <div class="flex border-b border-slate-200 dark:border-slate-800 bg-slate-100/90 dark:bg-slate-800/90 sticky top-0 z-20" style="width: ${leftColWidth + timelineWidth}px">
      <div style="width: ${leftColWidth}px" class="sticky left-0 z-30 bg-slate-100 dark:bg-slate-800 px-2.5 py-2 text-[11px] font-extrabold text-slate-700 dark:text-slate-200 border-r border-slate-200 dark:border-slate-700 shrink-0">
        Hạng mục / WBS
      </div>
      <div class="relative h-8" style="width: ${timelineWidth}px">
        ${ticks
          .map(
            (tk) => `
            <div style="left: ${tk.leftPx}px" class="absolute top-0 bottom-0 border-l border-slate-300/70 dark:border-slate-700 pl-1 flex items-center text-[10px] font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
              ${tk.label}
            </div>`
          )
          .join('')}
        ${
          showTodayLine
            ? `<div style="left: ${todayLeftPx}px" class="absolute top-0 bottom-0 w-0.5 bg-amber-500 z-10">
                 <span class="bg-amber-500 text-white text-[9px] font-extrabold px-1 rounded-sm -ml-3">Nay</span>
               </div>`
            : ''
        }
      </div>
    </div>
  `;

  // Các hàng công việc
  const rowsHtml = tasks
    .map((task) => {
      const plannedStart = parseFlexibleDate(task.start);
      const plannedFinish = parseFlexibleDate(task.finish);
      const hasSchedule = plannedStart && plannedFinish && plannedFinish >= plannedStart;
      const s = plannedStart || startDate;
      const f = plannedFinish || s;
      const startOffset = Math.max(0, (s - startDate) / dayMs);
      const durationDays = Math.max(0.8, (f - s) / dayMs + 0.5);

      const barLeft = Math.round(startOffset * pxPerDay);
      const barWidth = Math.max(10, Math.round(durationDays * pxPerDay));

      // Màu thanh Gantt: Đỏ cho đường găng, Xanh cho việc thường, đậm hơn ở phần đã hoàn thành
      const baseBarClass = task.critical
        ? 'bg-rose-200 dark:bg-rose-950/90 border border-rose-400 dark:border-rose-700'
        : 'bg-blue-200 dark:bg-blue-950/90 border border-blue-400 dark:border-blue-700';

      const fillBarClass = task.critical ? 'bg-rose-600' : 'bg-blue-600';

      return `
        <div data-uid="${escapeHTML(task.uid)}"
             class="gantt-row flex items-center border-b border-slate-100 dark:border-slate-800/80 hover:bg-blue-50/40 dark:hover:bg-slate-800/40 cursor-pointer"
             style="width: ${leftColWidth + timelineWidth}px; height: 38px;">
          <!-- Cột tên công việc cố định bên trái -->
          <div style="width: ${leftColWidth}px"
               class="sticky left-0 z-10 h-full px-2.5 flex items-center gap-1.5 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shrink-0">
            <span class="text-[10px] font-bold text-slate-400 shrink-0">${escapeHTML(task.wbs)}</span>
            <span class="text-[11px] ${task.hasChildren ? 'font-extrabold text-slate-900 dark:text-white' : 'font-medium text-slate-700 dark:text-slate-300'} truncate">
              ${escapeHTML(task.name)}
            </span>
          </div>

          <!-- Vùng thanh tiến độ Gantt bên phải -->
          <div class="relative h-full flex items-center" style="width: ${timelineWidth}px">
            ${
              showTodayLine
                ? `<div style="left: ${todayLeftPx}px" class="absolute top-0 bottom-0 w-0.5 bg-amber-500/80 z-10 pointer-events-none"></div>`
                : ''
            }

            ${hasSchedule ? (task.milestone
              ? `<div style="left: ${barLeft}px" class="absolute h-3 w-3 rotate-45 ${fillBarClass}" title="Mốc tiến độ"></div>`
              : `<div style="left: ${barLeft}px; width: ${barWidth}px"
                       class="absolute h-4 rounded-md overflow-hidden ${baseBarClass} flex items-center">
                    <div class="h-full ${fillBarClass}" style="width: ${task.percentComplete}%"></div>
                  </div>
                  <span style="left: ${barLeft + barWidth + 5}px"
                        class="absolute text-[10px] font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    ${task.percentComplete}%
                  </span>`) : ''}
          </div>
        </div>
      `;
    })
    .join('');

  canvas.innerHTML = headerHtml + rowsHtml;

  // Tự động cuộn tới gần vị trí đường "Hôm nay" nếu đang ở chế độ Ngày/Tuần
  if (showTodayLine) {
    const wrapper = document.getElementById('ganttWrapper');
    const targetScroll = Math.max(0, todayLeftPx - (wrapper.clientWidth - leftColWidth) * 0.35);
    wrapper.scrollLeft = targetScroll;
  }
}

/**
 * =========================================================================
 * 8. BOTTOM SHEET CHI TIẾT CÔNG VIỆC & MODAL LỊCH SỬ DỰ ÁN
 * =========================================================================
 */
function openTaskDetail(uid) {
  const project = AppState.currentProject;
  if (!project) return;
  const task = project.tasks.find((t) => t.uid === uid);
  if (!task) return;

  document.getElementById('detailWbs').textContent = `WBS ${task.wbs}`;
  document.getElementById('detailName').textContent = task.name;
  document.getElementById('detailPercent').textContent = `${task.percentComplete}%`;
  document.getElementById('detailProgressBar').style.width = `${task.percentComplete}%`;
  document.getElementById('detailStart').textContent = formatDateFull(task.start);
  document.getElementById('detailFinish').textContent = formatDateFull(task.finish);
  document.getElementById('detailDuration').textContent = task.duration == null ? 'Chưa xác định' : `${task.duration} ngày`;
  document.getElementById('detailIds').textContent = `ID #${task.id} (UID: ${task.uid})`;

  document.getElementById('detailCriticalBadge').classList.toggle('hidden', !task.critical);
  document.getElementById('detailDelayedBadge').classList.toggle('hidden', !isTaskDelayed(task));
  document.getElementById('detailSummaryBadge').classList.toggle('hidden', !task.hasChildren);

  // Hiển thị công việc tiền nhiệm (Predecessors)
  const predContainer = document.getElementById('detailPredecessors');
  if (task.predecessors && task.predecessors.length > 0) {
    predContainer.innerHTML = task.predecessors
      .map((p) => {
        const refTask = project.tasks.find((item) => item.uid === p.uid || item.id === p.uid || item.wbs === p.uid);
        const refLabel = refTask ? `[${refTask.wbs}] ${refTask.name}` : `Mã công việc #${p.uid}`;
        const lagText = p.lagLabel ? ` ${p.lagLabel}` : p.lagDays ? (p.lagDays > 0 ? ` +${p.lagDays}d` : ` ${p.lagDays}d`) : '';
        return `
          <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
            <span class="font-semibold text-slate-700 dark:text-slate-200 truncate">${escapeHTML(refLabel)}</span>
            <span class="px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-bold shrink-0">
              ${escapeHTML(p.type)}${escapeHTML(lagText)}
            </span>
          </div>
        `;
      })
      .join('');
  } else {
    predContainer.innerHTML = `<p class="text-slate-400 italic">Không có ràng buộc công việc trước</p>`;
  }

  // Hiển thị ghi chú
  const notesEl = document.getElementById('detailNotes');
  notesEl.textContent = task.notes || (project.sourceType.startsWith('MS Project MPP') ? 'Mở bản Microsoft Project XML để xem ghi chú.' : 'Không có ghi chú kỹ thuật cho hạng mục này.');

  // Mở hiệu ứng Bottom Sheet
  const modal = document.getElementById('taskDetailModal');
  const backdrop = document.getElementById('taskDetailBackdrop');
  const panel = document.getElementById('taskDetailPanel');
  modal.classList.remove('hidden');
  requestAnimationFrame(() => {
    backdrop.classList.remove('opacity-0');
    panel.classList.remove('translate-y-full');
  });
}

function closeTaskDetail() {
  const modal = document.getElementById('taskDetailModal');
  const backdrop = document.getElementById('taskDetailBackdrop');
  const panel = document.getElementById('taskDetailPanel');
  backdrop.classList.add('opacity-0');
  panel.classList.add('translate-y-full');
  setTimeout(() => modal.classList.add('hidden'), 280);
}

async function refreshRecentProjectsUI() {
  const projects = await ProjectDB.getAllProjects();
  const badge = document.getElementById('historyBadge');
  if (projects.length > 0) {
    badge.textContent = projects.length;
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }

  // Cập nhật danh sách ở màn hình trống
  const emptyContainer = document.getElementById('emptyRecentContainer');
  const emptyList = document.getElementById('emptyRecentList');
  if (projects.length > 0 && !AppState.currentProject) {
    emptyContainer.classList.remove('hidden');
    emptyList.innerHTML = projects.slice(0, 3).map((p) => renderHistoryCardHTML(p)).join('');
  } else {
    emptyContainer.classList.add('hidden');
  }

  // Cập nhật danh sách trong Modal Lịch sử
  const historyList = document.getElementById('historyList');
  if (projects.length === 0) {
    historyList.innerHTML = `<div class="py-10 text-center text-xs text-slate-400">Chưa có dự án nào được lưu trên thiết bị này.</div>`;
  } else {
    historyList.innerHTML = projects.map((p) => renderHistoryCardHTML(p)).join('');
  }
}

function renderHistoryCardHTML(p) {
  const isCurrent = AppState.currentProject && AppState.currentProject.id === p.id;
  return `
    <div class="p-3 rounded-2xl border ${
      isCurrent ? 'border-blue-500 bg-blue-50/40 dark:bg-blue-950/30' : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50'
    } flex items-center justify-between gap-2">
      <div data-load-proj-id="${escapeHTML(p.id)}" class="min-w-0 flex-1 cursor-pointer">
        <div class="flex items-center gap-1.5">
          <span class="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">${escapeHTML(p.name)}</span>
          ${isCurrent ? `<span class="px-1.5 py-0.5 rounded bg-blue-600 text-white text-[10px] font-bold shrink-0">Đang xem</span>` : ''}
        </div>
        <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
          ${escapeHTML(p.sourceType)} • ${p.tasks?.length || 0} đầu việc • Mở lúc ${formatDateShort(p.lastOpened)}
        </div>
      </div>
      <button type="button" data-delete-proj-id="${escapeHTML(p.id)}" title="Xóa khỏi bộ nhớ máy"
        class="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 shrink-0 transition">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
        </svg>
      </button>
    </div>
  `;
}

function openHistoryModal() {
  refreshRecentProjectsUI();
  const modal = document.getElementById('historyModal');
  const backdrop = document.getElementById('historyBackdrop');
  const panel = document.getElementById('historyPanel');
  modal.classList.remove('hidden');
  requestAnimationFrame(() => {
    backdrop.classList.remove('opacity-0');
    panel.classList.remove('translate-y-full');
  });
}

function closeHistoryModal() {
  const modal = document.getElementById('historyModal');
  const backdrop = document.getElementById('historyBackdrop');
  const panel = document.getElementById('historyPanel');
  backdrop.classList.add('opacity-0');
  panel.classList.add('translate-y-full');
  setTimeout(() => modal.classList.add('hidden'), 280);
}

/**
 * =========================================================================
 * 9. NẠP DỰ ÁN & XỬ LÝ SỰ KIỆN TƯƠNG TÁC
 * =========================================================================
 */
async function loadProjectIntoApp(project, saveToDB = true) {
  AppState.currentProject = project;
  AppState.collapsedIds.clear();
  AppState.allCollapsed = false;
  AppState.filter = 'all';
  AppState.searchQuery = '';
  document.getElementById('searchInput').value = '';
  document.getElementById('clearSearchBtn').classList.add('hidden');
  document.getElementById('toggleExpandAllBtn').textContent = 'Thu gọn';

  // Reset trạng thái active chip bộ lọc
  document.querySelectorAll('.filter-chip').forEach((chip) => {
    const isAll = chip.dataset.filter === 'all';
    chip.className = isAll
      ? 'filter-chip active px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap bg-slate-900 text-white dark:bg-blue-600 transition'
      : 'filter-chip px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 transition';
  });

  if (saveToDB) {
    await ProjectDB.saveProject(project);
  }
  await refreshRecentProjectsUI();
  renderAll();
}

function parseMpp(buffer, signal) {
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted();
    const worker = new Worker('/assets/mpp-worker.js', { type: 'module' });
    const abort = () => finish(reject, signal.reason);
    const timeout = setTimeout(() => finish(reject, new Error('Đọc MPP quá thời gian. Hãy thử mở bản Microsoft Project XML.')), 20000);
    function finish(callback, result) {
      clearTimeout(timeout);
      signal?.removeEventListener('abort', abort);
      worker.terminate();
      callback(result);
    }
    signal?.addEventListener('abort', abort, { once: true });
    worker.onmessage = ({ data }) => {
      if (data.tasks?.length) {
        finish(resolve, buildHierarchyFromOutline(data.tasks));
        return;
      }
      const errors = {
        password: 'Tệp MPP có mật khẩu mở. Hãy xuất bản XML từ Microsoft Project để đọc trong ứng dụng.',
        'unsupported-version': 'Tệp MPP đời cũ. Hãy lưu lại bằng Project 2010 trở lên hoặc xuất XML.',
        'unsupported-structure': 'Chưa hỗ trợ cấu trúc MPP này. Hãy xuất XML từ Microsoft Project.'
      };
      finish(reject, new Error(errors[data.error] || 'Không đọc được công việc từ tệp MPP. Hãy kiểm tra tệp hoặc xuất bản XML.'));
    };
    worker.onerror = () => finish(reject, new Error('Không tải được bộ đọc MPP. Hãy tải lại ứng dụng hoặc dùng tệp XML.'));
    worker.postMessage({ buffer }, [buffer]);
  });
}

async function readSchedule(file, signal) {
  if (file.size > MAX_SCHEDULE_BYTES) throw new Error('Tệp vượt quá giới hạn 30 MB.');
  const name = file.name.toLowerCase();
  if (name.endsWith('.mpp')) {
    return {
      id: crypto.randomUUID(),
      name: file.name.replace(/\.mpp$/i, ''),
      updatedAt: new Date().toISOString(),
      sourceType: 'MS Project MPP',
      tasks: await parseMpp(await file.arrayBuffer(), signal)
    };
  }
  if (name.endsWith('.xml')) {
    const bytes = await file.arrayBuffer();
    const head = new Uint8Array(bytes, 0, Math.min(2, bytes.byteLength));
    const utf16 = head[0] === 0xff && head[1] === 0xfe || head[0] === 0x3c && head[1] === 0;
    const utf16be = head[0] === 0xfe && head[1] === 0xff || head[0] === 0 && head[1] === 0x3c;
    const encoding = utf16 ? 'utf-16le' : utf16be ? 'utf-16be' : 'utf-8';
    return parseMSProjectXML(new TextDecoder(encoding).decode(bytes), file.name);
  }
  if (/\.(xlsx?|csv)$/.test(name)) return parseExcelWorkbook(await file.arrayBuffer(), file.name);
  throw new Error('Định dạng chưa hỗ trợ. Chọn tệp MPP, XML, XLSX, XLS hoặc CSV.');
}

function clearDriveProject() {
  if (!AppState.currentProject?.drive) return;
  AppState.currentProject = null;
  for (const id of ['projectSummaryBar', 'filterSection', 'tabBar', 'listViewSection', 'ganttViewSection']) {
    document.getElementById(id).classList.add('hidden');
  }
  for (const id of ['ganttCanvas', 'detailName', 'detailNotes', 'detailPredecessors']) {
    document.getElementById(id).replaceChildren();
  }
  document.getElementById('taskListContainer').replaceChildren();
  document.getElementById('taskDetailModal').classList.add('hidden');
  document.getElementById('projectTitle').textContent = 'Chưa mở dự án';
  document.getElementById('projectMeta').textContent = 'Microsoft Project và Excel';
  document.getElementById('emptyState').classList.remove('hidden');
  refreshRecentProjectsUI();
}

async function handleFileSelection(file) {
  if (!file) return;
  try {
    const project = await readSchedule(file);
    await loadProjectIntoApp(project);
    showToast('Đã mở ' + project.tasks.length + ' đầu việc', 'success');
  } catch (error) {
    showToast(error.message || 'Không thể đọc tệp tiến độ.', 'error');
  }
}

function initTheme() {
  const savedTheme = localStorage.getItem('siteplan_theme');
  if (savedTheme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    // Mặc định Light mode tương phản cao giúp đọc rõ ngoài nắng công trường
    document.documentElement.classList.remove('dark');
  }
}

function bindEvents() {
  const fileInput = document.getElementById('fileInput');
  const triggerFileInput = () => {
    fileInput.value = '';
    fileInput.click();
  };

  document.getElementById('openFileBtn').addEventListener('click', triggerFileInput);
  document.getElementById('emptyOpenFileBtn').addEventListener('click', triggerFileInput);
  document.getElementById('historyOpenFileBtn').addEventListener('click', () => {
    closeHistoryModal();
    triggerFileInput();
  });

  fileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelection(e.target.files[0]);
    }
  });

  // Nút nạp dữ liệu mẫu Nhà xưởng công nghiệp
  const handleLoadSample = async () => {
    const sample = createSampleIndustrialProject();
    await loadProjectIntoApp(sample, true);
    closeHistoryModal();
    showToast('Đã mở dự án mẫu: Nhà xưởng công nghiệp', 'success');
  };
  document.getElementById('loadSampleBtn').addEventListener('click', handleLoadSample);
  document.getElementById('historyLoadSampleBtn').addEventListener('click', handleLoadSample);

  // Chuyển Dark / Light Mode
  document.getElementById('themeToggleBtn').addEventListener('click', () => {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('siteplan_theme', isDark ? 'dark' : 'light');
  });

  // Lịch sử dự án
  document.getElementById('historyBtn').addEventListener('click', openHistoryModal);
  document.getElementById('closeHistoryBtn').addEventListener('click', closeHistoryModal);
  document.getElementById('historyBackdrop').addEventListener('click', closeHistoryModal);

  // Ủy quyền click chọn / xóa dự án trong danh sách lịch sử
  document.body.addEventListener('click', async (e) => {
    const loadEl = e.target.closest('[data-load-proj-id]');
    if (loadEl) {
      const id = loadEl.dataset.loadProjId;
      const proj = await ProjectDB.getProjectById(id);
      if (proj) {
        await loadProjectIntoApp(proj, true);
        closeHistoryModal();
        showToast(`Đã mở lại: ${proj.name}`, 'info');
      }
      return;
    }

    const delEl = e.target.closest('[data-delete-proj-id]');
    if (delEl) {
      e.stopPropagation();
      const id = delEl.dataset.deleteProjId;
      await ProjectDB.deleteProject(id);
      await refreshRecentProjectsUI();
      showToast('Đã xóa dự án khỏi bộ nhớ máy', 'info');
      return;
    }
  });

  // Tìm kiếm nhanh
  const searchInput = document.getElementById('searchInput');
  const clearSearchBtn = document.getElementById('clearSearchBtn');
  searchInput.addEventListener('input', (e) => {
    AppState.searchQuery = e.target.value;
    clearSearchBtn.classList.toggle('hidden', !AppState.searchQuery);
    renderAll();
  });

  clearSearchBtn.addEventListener('click', () => {
    AppState.searchQuery = '';
    searchInput.value = '';
    clearSearchBtn.classList.add('hidden');
    renderAll();
  });

  // Nút Thu gọn / Mở rộng toàn bộ cây WBS
  document.getElementById('toggleExpandAllBtn').addEventListener('click', (e) => {
    if (!AppState.currentProject) return;
    AppState.allCollapsed = !AppState.allCollapsed;
    AppState.collapsedIds.clear();

    if (AppState.allCollapsed) {
      AppState.currentProject.tasks.forEach((t) => {
        if (t.hasChildren) AppState.collapsedIds.add(t.uid);
      });
      e.target.textContent = 'Mở rộng';
    } else {
      e.target.textContent = 'Thu gọn';
    }
    renderAll();
  });

  // Bộ lọc Chips
  document.getElementById('filterChips').addEventListener('click', (e) => {
    const chip = e.target.closest('.filter-chip');
    if (!chip) return;
    AppState.filter = chip.dataset.filter;

    document.querySelectorAll('.filter-chip').forEach((btn) => {
      const active = btn === chip;
      btn.className = active
        ? 'filter-chip active px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap bg-slate-900 text-white dark:bg-blue-600 transition'
        : 'filter-chip px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 transition';
    });

    renderAll();
  });

  // Chuyển Tab Danh sách WBS / Biểu đồ Gantt
  const tabListBtn = document.getElementById('tabListBtn');
  const tabGanttBtn = document.getElementById('tabGanttBtn');
  const activeTabClasses = 'tab-btn flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 transition';
  const inactiveTabClasses = 'tab-btn flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition';

  tabListBtn.addEventListener('click', () => {
    AppState.activeTab = 'list';
    tabListBtn.className = activeTabClasses;
    tabGanttBtn.className = inactiveTabClasses;
    renderAll();
  });

  tabGanttBtn.addEventListener('click', () => {
    AppState.activeTab = 'gantt';
    tabGanttBtn.className = activeTabClasses;
    tabListBtn.className = inactiveTabClasses;
    renderAll();
  });

  // Chuyển mức Zoom biểu đồ Gantt (Ngày / Tuần / Tháng)
  document.querySelectorAll('.gantt-zoom-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      AppState.ganttZoom = btn.dataset.zoom;
      document.querySelectorAll('.gantt-zoom-btn').forEach((b) => {
        const isSel = b === btn;
        b.className = isSel
          ? 'gantt-zoom-btn active px-2.5 py-1 rounded-md text-xs font-bold bg-white dark:bg-slate-700 text-blue-600 dark:text-white shadow-sm transition'
          : 'gantt-zoom-btn px-2.5 py-1 rounded-md text-xs font-bold text-slate-600 dark:text-slate-300 transition';
      });
      renderAll();
    });
  });

  // Tương tác trên Danh sách WBS: Thu gọn hạng mục cha hoặc Mở chi tiết công việc
  document.getElementById('taskListContainer').addEventListener('click', (e) => {
    const toggleBtn = e.target.closest('[data-toggle-uid]');
    if (toggleBtn) {
      e.stopPropagation();
      const uid = toggleBtn.dataset.toggleUid;
      if (AppState.collapsedIds.has(uid)) {
        AppState.collapsedIds.delete(uid);
      } else {
        AppState.collapsedIds.add(uid);
      }
      renderAll();
      return;
    }

    const card = e.target.closest('.task-card');
    if (card && card.dataset.uid) {
      openTaskDetail(card.dataset.uid);
    }
  });

  // Tương tác chạm trên Biểu đồ Gantt để xem chi tiết
  document.getElementById('ganttCanvas').addEventListener('click', (e) => {
    const row = e.target.closest('.gantt-row');
    if (row && row.dataset.uid) {
      openTaskDetail(row.dataset.uid);
    }
  });

  // Đóng Bottom Sheet chi tiết
  document.getElementById('closeDetailBtn').addEventListener('click', closeTaskDetail);
  document.getElementById('taskDetailBackdrop').addEventListener('click', closeTaskDetail);
}

/**
 * =========================================================================
 * 10. KHỞI ĐỘNG ỨNG DỤNG & TỰ ĐỘNG KHÔI PHỤC DỰ ÁN MỞ LẦN TRƯỚC
 * =========================================================================
 */
window.addEventListener('DOMContentLoaded', async () => {
  initTheme();
  bindEvents();

  // Tự động mở lại dự án vừa xem lần trước từ IndexedDB
  const lastId = localStorage.getItem('siteplan_last_project_id');
  if (lastId) {
    const lastProject = await ProjectDB.getProjectById(lastId);
    if (lastProject && lastProject.tasks && lastProject.tasks.length > 0) {
      await loadProjectIntoApp(lastProject, false);
      return;
    }
  }

  await refreshRecentProjectsUI();
});

let installPrompt;
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  installPrompt = event;
});

document.getElementById('installApp').addEventListener('click', async () => {
  if (installPrompt) {
    const prompt = installPrompt;
    installPrompt = null;
    try {
      await prompt.prompt();
      return;
    } catch {}
  }
  document.getElementById('installDialog').showModal();
});

if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) {
  document.getElementById('installApp').hidden = true;
}
window.addEventListener('appinstalled', () => {
  document.getElementById('installApp').hidden = true;
});
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(console.warn);
  });
}
