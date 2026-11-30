const ganttColumns = [
  { key: 'id', label: 'STT', width: 44 },
  { key: 'wbs', label: 'WBS', width: 64 },
  { key: 'name', label: 'Nội dung công việc', width: 176 },
  { key: 'start', label: 'Bắt đầu', width: 68 },
  { key: 'duration', label: 'Thời lượng', width: 73 },
  { key: 'finish', label: 'Kết thúc', width: 68 },
  { key: 'progress', label: 'Hoàn thành (%)', width: 83 }
];
const standardColumnCount = ganttColumns.length;
ganttColumns.push(
  ...Object.entries(siteplanTaskFields.fields).map(([key, field]) => ({
    key, label: field.label, width: key === 'resourceNote' ? 158 : 105
  })),
  { key: 'predecessors', label: 'Liên kết trước', width: 135 },
  { key: 'successors', label: 'Liên kết sau', width: 135 }
);
const columnKey = 'siteplan_gantt_columns_v1';
let customGanttColumns = null;
let ganttOutlineDepth = 0;
let ganttSort = 'original';
let splitDrag;
let landscapeRequested = false;
const splitKey = 'siteplan_gantt_width_v1';
const initialSplits = { portrait: .49, landscape: .45 };
const splitRatios = { ...initialSplits };
try {
  const chosen = JSON.parse(localStorage.getItem(columnKey) || 'null');
  if (Array.isArray(chosen)) customGanttColumns = new Set(['name', ...chosen]);
  const stored = JSON.parse(localStorage.getItem(splitKey) || '{}');
  for (const layout of Object.keys(splitRatios)) {
    if (Number.isFinite(stored[layout])) splitRatios[layout] = Math.min(.9, Math.max(.1, stored[layout]));
  }
} catch {}

function ganttColumnsFor(full) {
  if (customGanttColumns) return ganttColumns.filter(column => customGanttColumns.has(column.key));
  return full ? ganttColumns.slice(0, AppState.chartColumns ? ganttColumns.length : standardColumnCount) : ganttColumns.filter(column => column.key === 'name').map(column => ({ ...column, width: 125 }));
}

function ganttOrderedTasks(tasks) {
  const depth = task => Number(task.outlineLevel) || 1;
  const visible = ganttOutlineDepth ? tasks.filter(task => depth(task) <= ganttOutlineDepth) : tasks;
  if (ganttSort === 'original') return visible;
  const keys = new Set(visible.map(task => task.uid));
  if (keys.size !== visible.length) return visible;
  const groups = new Map();
  for (const task of visible) {
    const parent = keys.has(task.parentUid) && task.uid !== task.parentUid ? task.parentUid : null;
    if (!groups.has(parent)) groups.set(parent, []);
    groups.get(parent).push(task);
  }
  const rank = task => ganttSort === 'progress'
    ? -(Number(task.percentComplete) || 0) : scheduleDay(task[ganttSort]) ?? Number.MAX_SAFE_INTEGER;
  for (const siblings of groups.values()) {
    const ranks = new Map(siblings.map(task => [task, rank(task)]));
    siblings.sort((a, b) => ranks.get(a) - ranks.get(b));
  }
  const ordered = [];
  const stack = [...(groups.get(null) || [])].reverse();
  while (stack.length) {
    const task = stack.pop();
    ordered.push(task);
    for (const child of (groups.get(task.uid) || []).slice().reverse()) stack.push(child);
  }
  return ordered.length === visible.length ? ordered : visible;
}

function syncGanttSettings(project, columns) {
  fieldEl('chartColumns').setAttribute('aria-pressed', String(columns.length === ganttColumns.length));
  const critical = fieldEl('chartFilter').querySelector('[value="critical"]');
  critical.disabled = project.sourceType.startsWith('MS Project MPP');
  const outline = fieldEl('chartOutline');
  const levels = [...new Set(project.tasks.map(task => Number(task.outlineLevel) || 1))].sort((a,b) => a-b);
  const levelKey = levels.join(',');
  if (outline.dataset.levels !== levelKey) {
    outline.replaceChildren(new Option(ui('Tất cả các cấp'), '0'), ...levels.map(level => new Option(ui('Cấp') + ' ' + level, String(level))));
    outline.dataset.levels = levelKey;
    if (!levels.includes(ganttOutlineDepth)) ganttOutlineDepth = 0;
  }
  outline.value = String(ganttOutlineDepth);
  fieldEl('chartSort').value = ganttSort;
  fieldEl('chartFilter').value = AppState.filter;
  const search = fieldEl('chartSearch');
  if (search.value !== AppState.searchQuery) search.value = AppState.searchQuery;
  const shown = new Set(columns.map(col => col.key));
  for (const input of fieldEl('chartColumnChoices').querySelectorAll('input')) input.checked = shown.has(input.value);
  for (const button of document.querySelectorAll('.gantt-zoom-btn')) {
    button.setAttribute('aria-pressed', String(button.dataset.zoom === AppState.ganttZoom));
  }
}

function ganttLayoutKey() {
  return matchMedia('(orientation: landscape)').matches ? 'landscape' : 'portrait';
}

function sizeGanttSplit(ratio = splitRatios[ganttLayoutKey()]) {
  const canvas = fieldEl('ganttCanvas');
  const divider = fieldEl('ganttDivider');
  if (divider.hidden || canvas.clientWidth === 0) return;
  const width = canvas.clientWidth - divider.offsetWidth;
  const min = Math.min(90, Math.floor(width * .32));
  const max = Math.max(min, width - min);
  const pixels = Math.max(min, Math.min(max, Math.round(ratio * width)));
  canvas.style.setProperty('--gantt-table-width', pixels + 'px');
  divider.setAttribute('aria-valuemin', String(min));
  divider.setAttribute('aria-valuemax', String(max));
  divider.setAttribute('aria-valuenow', String(pixels));
  return pixels / width;
}

function storeGanttSplit(ratio) {
  if (!Number.isFinite(ratio)) return;
  splitRatios[ganttLayoutKey()] = ratio;
  try { localStorage.setItem(splitKey, JSON.stringify(splitRatios)); } catch {}
}

const divider = fieldEl('ganttDivider');
divider.addEventListener('pointerdown', event => {
  if (event.button !== 0 || splitDrag) return;
  const layout = fieldEl('ganttCanvas');
  splitDrag = { pointer: event.pointerId, left: layout.getBoundingClientRect().left,
    width: layout.clientWidth - divider.offsetWidth, half: divider.offsetWidth / 2 };
  divider.setPointerCapture(event.pointerId);
});
divider.addEventListener('pointermove', event => {
  if (splitDrag?.pointer !== event.pointerId) return;
  const { left, width, half } = splitDrag;
  splitDrag.ratio = sizeGanttSplit((event.clientX - left - half) / width);
});
function finishSplit(event) {
  if (splitDrag?.pointer !== event.pointerId) return;
  storeGanttSplit(splitDrag.ratio);
  splitDrag = undefined;
}
for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) divider.addEventListener(event, finishSplit);
divider.addEventListener('keydown', event => {
  const deltas = { ArrowLeft: -.04, ArrowRight: .04, Home: -1, End: 1 };
  if (!(event.key in deltas)) return;
  event.preventDefault();
  storeGanttSplit(sizeGanttSplit(splitRatios[ganttLayoutKey()] + deltas[event.key]));
});
fieldEl('chartResetSplit').addEventListener('click', () => storeGanttSplit(sizeGanttSplit(.5)));

const tablePane = fieldEl('ganttTaskPane');
const timePane = fieldEl('ganttWrapper');
function followScroll(source, destination) {
  if (Math.abs(source.scrollTop - destination.scrollTop) > .5) destination.scrollTop = source.scrollTop;
}
tablePane.addEventListener('scroll', () => followScroll(tablePane, timePane), { passive: true });
timePane.addEventListener('scroll', () => followScroll(timePane, tablePane), { passive: true });

for (const item of ganttColumns) {
  const label = document.createElement('label');
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.value = item.key;
  input.disabled = item.key === 'name';
  label.append(input, document.createTextNode(ui(item.label)));
  fieldEl('chartColumnChoices').append(label);
}
fieldEl('chartColumnChoices').addEventListener('change', () => {
  customGanttColumns = new Set([...fieldEl('chartColumnChoices').querySelectorAll('input:checked')].map(input => input.value));
  try { localStorage.setItem(columnKey, JSON.stringify([...customGanttColumns])); } catch {}
  renderAll();
});
fieldEl('chartOutline').addEventListener('change', event => {
  ganttOutlineDepth = Number(event.target.value);
  AppState.collapsedIds.clear();
  AppState.allCollapsed = false;
  fieldEl('toggleExpandAllBtn').textContent = ui('Thu gọn');
  renderAll();
});
fieldEl('chartSort').addEventListener('change', event => { ganttSort = event.target.value; renderAll(); });
fieldEl('chartFilter').addEventListener('change', event => { AppState.filter = event.target.value; renderAll(); });
fieldEl('chartSearch').addEventListener('input', event => {
  AppState.searchQuery = event.target.value;
  fieldEl('searchInput').value = AppState.searchQuery;
  fieldEl('clearSearchBtn').classList.toggle('hidden', !AppState.searchQuery);
  renderAll();
});
fieldEl('chartSettingsOpen').addEventListener('click', () => fieldEl('chartSettingsDialog').showModal());
fieldEl('chartSettingsDialog').addEventListener('click', event => {
  const target = event.target.closest('[data-chart-view]');
  if (!target) return;
  fieldEl('chartSettingsDialog').close();
  toggleExpandedChart(false);
  showScheduleTab(target.dataset.chartView);
});

function exitGanttLandscape() {
  if (!landscapeRequested) return;
  landscapeRequested = false;
  screen.orientation?.unlock?.();
  if (document.fullscreenElement === document.documentElement) document.exitFullscreen?.().catch(() => {});
}

async function openGanttLandscape() {
  toggleExpandedChart(true);
  renderAll();
  let canRotate = matchMedia('(orientation: landscape)').matches;
  if (!canRotate && matchMedia('(pointer: coarse)').matches && document.documentElement.requestFullscreen && screen.orientation?.lock) {
    try {
      await document.documentElement.requestFullscreen();
      landscapeRequested = true;
      await screen.orientation.lock('landscape');
      canRotate = true;
    } catch { exitGanttLandscape(); }
  }
  const help = canRotate ? '' : ui('Hãy xoay ngang điện thoại để xem bảng và Gantt rộng hơn.');
  fieldEl('chartOrientationHelp').textContent = help;
  if (help) showToast(help, 'info');
}
fieldEl('chartLandscape').addEventListener('click', openGanttLandscape);
document.addEventListener('fullscreenchange', () => {
  if (landscapeRequested && !document.fullscreenElement) {
    landscapeRequested = false;
    if (document.body.classList.contains('chart-expanded')) toggleExpandedChart(false);
  }
});
