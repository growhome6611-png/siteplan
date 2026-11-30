const DAY_MS = 86400000;
const fieldEl = (id) => document.getElementById(id);
const monthLabel = new Intl.DateTimeFormat(siteplanLocale, { month: 'long', year: 'numeric', timeZone: 'UTC' });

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
  const wrapper = fieldEl('ganttWrapper');
  const tablePane = fieldEl('ganttTaskPane');
  const table = fieldEl('ganttTableContent');
  const timeline = fieldEl('ganttTimelineContent');
  const project = AppState.currentProject;
  fieldEl('chartToolbarProject').textContent = project.name;
  const full = AppState.chartColumns ?? (fieldEl('ganttCanvas').clientWidth >= 770);
  const columns = ganttColumnsFor(full);
  syncGanttSettings(project, columns);
  const oldTop = wrapper.scrollTop;
  const oldTime = wrapper.scrollLeft;
  const oldTable = tablePane.scrollLeft;
  const listedTasks = ganttOrderedTasks(tasks);
  const hasTasks = listedTasks.length > 0;
  for (const id of ['ganttTaskPane', 'ganttWrapper', 'ganttDivider']) fieldEl(id).hidden = !hasTasks;
  fieldEl('chartEmpty').classList.toggle('hidden', hasTasks);
  if (!hasTasks) {
    chartOrigin = { key: '' };
    for (const id of ['chartToday', 'chartDate', 'chartPrintOpen']) fieldEl(id).disabled = true;
    table.replaceChildren();
    timeline.replaceChildren();
    return;
  }
  sizeGanttSplit();

  const wholeProject = AppState.filter === 'all' && !AppState.searchQuery.trim();
  const rows = (wholeProject && project.summaryTask ? [project.summaryTask, ...listedTasks] : listedTasks)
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
  const rowHeight = 36;
  const tableRows = [];
  const timelineRows = [];
  const selectedColumns = new Set(columns.map(column => column.key));
  const fields = siteplanTaskFields;
  const assigned = selectedColumns.has('resourceNote') ? fields.resourceIndex(project) : new Map();
  const taskIds = new Map();
  const successors = new Map();
  if (selectedColumns.has('predecessors') || selectedColumns.has('successors')) {
    for (const task of project.tasks) taskIds.set(String(task.uid), task.id);
  }
  if (selectedColumns.has('successors')) {
    for (const task of project.tasks) {
      for (const link of task.predecessors || []) {
        const uid = String(link.uid);
        if (!successors.has(uid)) successors.set(uid, []);
        successors.get(uid).push(fields.linkText(task.id, link));
      }
    }
  }
  rows.forEach(({ task, start, finish }, index) => {
    const isSummary = task.hasChildren || task.summary;
    const isProject = task === project.summaryTask;
    const indent = Math.min(full ? 62 : 26, Math.max(0, (task.outlineLevel || 1) - 1) * (full ? 13 : 7));
    const collapsed = AppState.collapsedIds.has(task.uid);
    const duration = Number.isFinite(task.duration) ? task.duration + ui(' ngày') : '—';
    const pct = Math.max(0, Math.min(100, Number(task.percentComplete) || 0));
    let bar = '';
    if (start !== null && finish !== null && finish >= start) {
      const milestone = Boolean(task.milestone);
      const left = x(start);
      const right = left + (milestone ? 10 : Math.max(5, x(finish + 1) - left));
      bars.set(task.uid, { left, right, y: index * rowHeight + rowHeight / 2 });
      const title = milestone ? ui('Mốc tiến độ') : duration + ' · ' + pct + '%';
      const endLabel = milestone ? shortDay(finish) : duration !== '—' ? shortDay(finish) + ' · ' + duration : shortDay(finish);
      bar = `<span class="gantt-mark start" style="left:${left - 4}px">${shortDay(start)}</span>
        <span class="gantt-bar ${task.critical && !isSummary ? 'gantt-critical' : ''} ${milestone ? 'gantt-milestone' : ''}" title="${title}" style="left:${left}px;width:${right - left}px"><span style="width:${pct}%"></span></span>
        <span class="gantt-mark" style="left:${right + 5}px">${endLabel}</span>`;
    }
    const name = escapeHTML(isProject ? ui('总进度 / TỔNG TIẾN ĐỘ') : task.name);
    const attrs = `data-uid="${escapeHTML(task.uid)}" data-selected="${task.uid === AppState.chartFocus}" ${isProject ? 'data-project-row' : ''}`;
    const nameCell = `<div class="gantt-name-cell" style="padding-left:${4 + indent}px">
      ${task.hasChildren ? `<button type="button" class="gantt-toggle" data-chart-toggle aria-expanded="${!collapsed}" aria-label="${escapeHTML(collapsed ? ui('Mở rộng') : ui('Thu gọn'))} ${name}">${collapsed ? '+' : '−'}</button>` : ''}
      ${isProject ? `<span class="gantt-tree-name">${name}</span>` : `<button type="button" class="gantt-tree-name" title="${name}">${name}</button>`}
    </div>`;
    const values = {
      id: task.id, wbs: task.wbs, start: shortDay(start), duration, finish: shortDay(finish), progress: pct + '%',
      quantity: task.quantity, unit: task.unit, dailyQuantity: task.dailyQuantity, norm: task.norm,
      resourceNote: fields.resourceText(task, assigned),
      predecessors: selectedColumns.has('predecessors') ? (task.predecessors || [])
        .map(link => fields.linkText(taskIds.get(String(link.uid)) ?? '#' + link.uid, link)).join(', ') : '',
      successors: successors.get(String(task.uid))?.join(', ')
    };
    tableRows.push(`<div class="gantt-row ${isSummary ? 'gantt-summary' : ''}" ${attrs}>
      <div class="gantt-cells">
        ${columns.map(c => {
          if (c.key === 'name') return nameCell;
          const value = escapeHTML(values[c.key] || '—');
          return `<span data-column="${c.key}" title="${value}"><span class="gantt-cell-value">${value}</span></span>`;
        }).join('')}
      </div></div>`);
    timelineRows.push(`<div class="gantt-time-row ${isSummary ? 'gantt-summary' : ''}" ${attrs}><div class="gantt-lane">${bar}</div></div>`);
  });

  const height = rows.length * rowHeight;
  const tableHead = `<div class="gantt-head"><div class="gantt-cells">${columns.map(c =>
    `<span class="${c.key === 'name' ? 'gantt-name-cell' : ''}">${escapeHTML(ui(c.label))}</span>`).join('')}</div></div>`;
  const axis = uiTemplate`<div class="gantt-head"><div class="gantt-axis">
    ${months.map((month) => `<span class="gantt-month" style="left:${month.left}px;width:${month.width}px">${month.name}</span>`).join('')}
    ${ticks.map((tick) => `<span class="gantt-tick" style="left:${tick.left}px">${tick.label}</span>`).join('')}
    ${todayX === null ? '' : `<span class="gantt-now-label" style="left:${todayX}px" title="${escapeHTML(ui('Hôm nay'))}" aria-hidden="true"></span>`}
    </div></div>`;
  const grid = `<svg class="gantt-overlay gantt-grid" width="${width}" height="${height}" aria-hidden="true">
    ${ticks.map(({ left }) => `<line x1="${left}" x2="${left}" y2="${height}"></line>`).join('')}
    ${todayX === null ? '' : `<line class="gantt-now" x1="${todayX}" x2="${todayX}" y2="${height}"></line>`}
  </svg>`;
  const links = AppState.chartLinks ? chartArrows(rows, bars, width, height) : '';
  table.dataset.columns = full ? 'full' : 'compact';
  table.style.setProperty('--gantt-columns', columns.map(c => c.key === 'name' ? 'minmax(' + c.width + 'px, 1fr)' : c.width + 'px').join(' '));
  table.style.setProperty('--chart-content-size', columns.reduce((sum, col) => sum + col.width, 0) + 'px');
  timeline.style.setProperty('--chart-content-size', width + 'px');
  table.innerHTML = tableHead + '<div class="gantt-body">' + tableRows.join('') + '</div>';
  timeline.innerHTML = axis + '<div class="gantt-body">' + grid + timelineRows.join('') + links + '</div>';
  const originKey = project.id + ':' + AppState.ganttZoom;
  wrapper.scrollLeft = chartOrigin.key === originKey ? oldTime : Math.max(0, (todayX ?? 0) - 45);
  tablePane.scrollLeft = oldTable;
  wrapper.scrollTop = tablePane.scrollTop = chartOrigin.key ? oldTop : 0;
  chartOrigin = { key: originKey, todayX, bars, x, minDate, maxDate, rows };
  fieldEl('chartToday').disabled = todayX === null;
}

function chartArrows(rows, bars, width, height, options = {}) {
  const { marker = 'ganttArrow', inset = 7, bend = 11, print = false, linkVisible } = options;
  const paths = [];
  for (const { task } of rows) {
    const target = bars.get(task.uid);
    if (!target) continue;
    for (const relation of task.predecessors || []) {
      const source = bars.get(relation.uid);
      if (!source || source === target || (linkVisible && !linkVisible(task, relation))) continue;
      const type = relation.type || 'FS';
      const fromStart = type[0] === 'S';
      const toStart = type[1] !== 'F';
      const x1 = fromStart ? source.left : source.right;
      const x2 = toStart ? target.left : target.right;
      const out = x1 + (fromStart ? -inset : inset);
      const end = x2 + (toStart ? -inset : inset);
      const bendY = target.y + (source.y < target.y ? -bend : bend);
      paths.push(`<path d="M${x1},${source.y} H${out} V${bendY} H${end} V${target.y} H${x2}" marker-end="url(#${marker})"></path>`);
    }
  }
  if (!paths.length) return '';
  const layout = print ? `viewBox="0 0 ${width} ${height}" preserveAspectRatio="none"` : `width="${width}" height="${height}"`;
  return `<svg class="${print ? 'print-gantt-arrows' : 'gantt-overlay gantt-relations'}" ${layout} aria-hidden="true">
    <defs><marker id="${marker}" viewBox="0 0 8 8" markerWidth="${print ? 4 : 6}" markerHeight="${print ? 4 : 6}" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z"></path></marker></defs>
    ${paths.join('')}</svg>`;
}

function goToGanttTask(uid) {
  AppState.collapsedIds.clear();
  AppState.allCollapsed = false;
  AppState.searchQuery = '';
  AppState.filter = 'all';
  fieldEl('searchInput').value = '';
  fieldEl('clearSearchBtn').classList.add('hidden');
  fieldEl('toggleExpandAllBtn').textContent = ui('Thu gọn');
  AppState.chartFocus = uid;
  ganttOutlineDepth = 0;
  showScheduleTab('gantt');
  const row = [...fieldEl('ganttCanvas').querySelectorAll('.gantt-row')].find((entry) => entry.dataset.uid === uid);
  if (!row) return;
  const wrapper = fieldEl('ganttWrapper');
  const table = fieldEl('ganttTableContent');
  wrapper.scrollTop = fieldEl('ganttTaskPane').scrollTop = Math.max(0, row.offsetTop - table.querySelector('.gantt-head').offsetHeight);
  const bar = chartOrigin.bars.get(uid);
  if (bar) wrapper.scrollLeft = Math.max(0, bar.left - 38);
  wrapper.scrollIntoView({ block: 'nearest' });
}

const todayGroupDefs = [
  ['active', ui('Đang theo kế hoạch hôm nay')],
  ['due', ui('Đến hạn trong 7 ngày')],
  ['late', ui('Quá hạn')]
];

function getTodayRows(project) {
  const today = constructionToday();
  const byUid = new Map(project.tasks.map(task => [String(task.uid), task]));
  const areas = project.tasks.filter(task => task.hasChildren || task.summary);
  const select = fieldEl('todayArea');
  const choice = AppState.todayArea;
  if (select.dataset.project !== project.id) {
    select.replaceChildren(new Option(ui('Tất cả hạng mục'), ''), ...areas.map((task) => new Option(task.wbs + ' · ' + task.name, task.uid)));
    select.dataset.project = project.id;
  }
  select.value = choice;
  const groups = { active: [], due: [], late: [] };
  for (const task of project.tasks) {
    if (task.hasChildren || task.summary || task.percentComplete >= 100) continue;
    const ancestors = taskAncestors(task, byUid);
    if (choice && !ancestors.some(parent => String(parent.uid) === choice)) continue;
    const start = scheduleDay(task.start);
    const finish = scheduleDay(task.finish);
    if (finish === null || start !== null && finish < start) continue;
    const row = { task, finish, ancestors, delay: taskDelay(task, today) };
    if (finish < today) groups.late.push(row);
    if (finish >= today && finish < today + 7) groups.due.push(row);
    if (start !== null && start <= today && finish >= today) groups.active.push(row);
  }
  Object.values(groups).forEach((rows) => rows.sort((a, b) => a.finish - b.finish));
  return groups;
}

let todayOutlineKey = '';
const todayCollapsed = new Map();

function renderTodayLeaf({ task, finish, delay }, key, indent = '') {
  return uiTemplate`<li class="${indent ? 'plan-task-row' : 'field-task'}" ${indent}>
    <button class="${indent ? 'plan-task-link' : 'field-task-name'}" type="button" data-task-detail="${key}">
      <strong>${escapeHTML(task.name)}</strong><small>${escapeHTML(task.wbs)} · Hạn ${shortDay(finish)} · ${task.percentComplete}%</small>
      ${delay ? `<small class="schedule-delay">${escapeHTML(taskDelayLabel(delay))}</small>` : ''}
    </button>
    <button type="button" class="field-button" data-go-gantt="${key}" aria-label="${escapeHTML(ui('Xem Gantt:'))} ${escapeHTML(task.name)}">Gantt</button>
  </li>`;
}

function renderToday(project) {
  fieldEl('todayMeta').textContent = planDate(constructionToday()) + ui(' · Theo ngày và % hoàn thành trong bản đang xem');
  const container = fieldEl('todayGroups');
  const tree = fieldEl('todayView').value === 'tree';
  const outlineKey = JSON.stringify([project.id, AppState.todayArea]);
  if (todayOutlineKey !== outlineKey) todayCollapsed.clear();
  else for (const section of container.querySelectorAll('[data-today-group]')) {
    if (section.querySelector('details')) todayCollapsed.set(section.dataset.todayGroup,
      new Set([...section.querySelectorAll('details:not([open])')].map(group => group.dataset.planGroup)));
  }
  todayOutlineKey = outlineKey;
  const groups = getTodayRows(project);
  container.classList.toggle('xl:grid-cols-3', !tree);
  container.innerHTML = todayGroupDefs.map(([key, label]) => {
    const rows = groups[key];
    const list = !rows.length ? uiMarkup('<p class="text-sm">Không có công việc.</p>') : tree
      ? renderPlanOutline(planOutline(rows), todayCollapsed.get(key) || new Set(), renderTodayLeaf)
      : '<ul>' + rows.map(row => renderTodayLeaf(row, escapeHTML(row.task.uid))).join('') + '</ul>';
    return `<section class="field-card" data-today-group="${key}"><h3 class="mb-2 text-base font-extrabold">${label} (${rows.length})</h3>${list}</section>`;
  }).join('');
}

function versionLabel(project) {
  return project.fileName || project.name;
}

function compareSchedules(previous, current) {
  const isProject = (item) => item.sourceType.startsWith('MS Project');
  if (!isProject(previous) || !isProject(current)) {
    throw new Error(ui('Hãy chọn hai bản Microsoft Project MPP hoặc XML lưu từ cùng một dự án để đối chiếu theo UID.'));
  }
  const before = new Map(previous.tasks.map((task) => [task.uid, task]));
  const after = new Map(current.tasks.map((task) => [task.uid, task]));
  if (before.size !== previous.tasks.length || after.size !== current.tasks.length) {
    throw new Error(ui('Có UID trùng trong tệp. Hãy xuất lại hai bản từ Microsoft Project.'));
  }
  if (!current.tasks.some((task) => before.has(task.uid))) {
    throw new Error(ui('Hai bản không có công việc trùng UID. Hãy kiểm tra lại tệp đã chọn.'));
  }
  const result = [];
  for (const task of current.tasks) {
    const old = before.get(task.uid);
    if (!old) {
      result.push({ task, label: ui('Thêm mới'), kind: 'added' });
      continue;
    }
    const changes = [];
    for (const [key, label] of [['start', ui('Bắt đầu')], ['finish', ui('Kết thúc')]]) {
      const a = scheduleDay(old[key]);
      const b = scheduleDay(task[key]);
      if (a === b) continue;
      const dayChange = a !== null && b !== null ? b - a : null;
      const shift = dayChange === null ? '' : ` (${dayChange > 0 ? ui('lùi') : ui('sớm')} ${Math.abs(dayChange)} ${ui('ngày')})`;
      changes.push(`${label} ${shortDay(a)} → ${shortDay(b)}${shift}`);
    }
    if (old.percentComplete !== task.percentComplete) {
      changes.push(uiTemplate`Hoàn thành ${old.percentComplete}% → ${task.percentComplete}%`);
    }
    if (old.name !== task.name) changes.push(ui('Đổi tên từ ') + old.name);
    if (changes.length) result.push({ task, label: changes.join(' · '), kind: 'changed' });
  }
  for (const task of previous.tasks) {
    if (!after.has(task.uid)) result.push({ task, label: ui('Đã bỏ khỏi bản mới'), kind: 'removed' });
  }
  return result;
}

function clearFieldState() {
  toggleExpandedChart(false);
  AppState.todayArea = '';
  todayOutlineKey = '';
  todayCollapsed.clear();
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
  for (const id of ['compareDialog', 'reportDialog', 'chartPrintDialog', 'planPrintDialog', 'chartSettingsDialog']) {
    const dialog = fieldEl(id);
    if (dialog.open) dialog.close();
  }
  for (const id of ['compareCurrent', 'compareStatus', 'compareResults', 'reportContent', 'planPrintContent', 'planRows']) {
    fieldEl(id).replaceChildren();
  }
}

function makeFieldReport(project) {
  const groups = getTodayRows(project);
  const compactRows = (rows) => rows.slice(0, 4).map(({ task, finish, delay }) => `<tr>
    <td>${escapeHTML(task.wbs)} · ${escapeHTML(task.name)}</td><td>${shortDay(finish)}</td><td>${task.percentComplete}%</td><td>${escapeHTML(taskDelayLabel(delay) || '—')}</td></tr>`).join('');
  const area = fieldEl('todayArea').selectedOptions[0]?.textContent || ui('Tất cả hạng mục');
  const diff = comparedVersions?.id === project.id ? comparedVersions : null;
  const importantChanges = diff?.changes.slice().sort((a, b) =>
    Number(Boolean(b.task.milestone || b.task.summary)) - Number(Boolean(a.task.milestone || a.task.summary))) || [];
  return uiTemplate`<h2 id="reportHeading" class="text-xl font-extrabold">Tóm tắt tiến độ công trường</h2>
    <p class="mt-2"><strong>${escapeHTML(project.name)}</strong></p>
    <p class="text-sm">Ngày xem ${new Date().toLocaleDateString(siteplanLocale)} · ${escapeHTML(area)}</p>
    <p class="text-sm">Tệp ${escapeHTML(versionLabel(project))} · ${escapeHTML(project.drive ? ui('Sửa trên Drive ') + formatDateFull(project.updatedAt) : ui('Mở trên thiết bị ') + formatDateFull(project.updatedAt))}</p>
    ${todayGroupDefs.filter(([key]) => key !== 'active').map(([key, label]) => `<h3>${label} (${groups[key].length})</h3>
      ${groups[key].length ? uiTemplate`<table><thead><tr><th>Công việc</th><th>Hạn</th><th>%</th><th>Trạng thái</th></tr></thead><tbody>${compactRows(groups[key])}</tbody></table>` : uiMarkup('<p>Không có công việc.</p>')}
      ${groups[key].length > 4 ? uiMarkup('<p class="text-sm">Hiển thị 4 công việc đến hạn sớm nhất.</p>') : ''}`).join('')}
    ${diff ? uiTemplate`<h3>Thay đổi so với ${escapeHTML(diff.previous)} (${importantChanges.length})</h3>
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
fieldEl('todayView').addEventListener('change', () => renderToday(AppState.currentProject));
fieldEl('todayGroups').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (button?.dataset.goGantt) goToGanttTask(button.dataset.goGantt);
  if (button?.dataset.taskDetail) openTaskDetail(button.dataset.taskDetail);
});
fieldEl('chartColumns').addEventListener('click', (event) => {
  AppState.chartColumns = event.currentTarget.getAttribute('aria-pressed') !== 'true';
  customGanttColumns = null;
  try { localStorage.removeItem(columnKey); } catch {}
  renderAll();
});
fieldEl('chartLinks').addEventListener('click', (event) => {
  AppState.chartLinks = !AppState.chartLinks;
  event.currentTarget.setAttribute('aria-pressed', String(AppState.chartLinks));
  renderAll();
});
fieldEl('chartToday').addEventListener('click', () => {
  fieldEl('ganttWrapper').scrollLeft = Math.max(0, (chartOrigin.todayX || 0) - 45);
  fieldEl('chartSettingsDialog').close();
});
function toggleExpandedChart(expanded) {
  document.body.classList.toggle('chart-expanded', expanded);
  if (!expanded) exitGanttLandscape();
  const button = fieldEl('chartExpand');
  button.setAttribute('aria-pressed', String(expanded));
  button.textContent = expanded ? ui('Thoát toàn màn hình') : ui('Toàn màn hình');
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
  if (AppState.currentProject && AppState.activeTab === 'gantt') {
    sizeGanttSplit();
    if (AppState.chartColumns === null && !customGanttColumns) renderAll();
  }
});
fieldEl('compareOpen').addEventListener('click', () => {
  const project = AppState.currentProject;
  fieldEl('compareCurrent').textContent = ui('Bản đang xem ') + versionLabel(project) + ui(' · Chọn hai bản lưu từ cùng một dự án để đối chiếu theo UID.');
  fieldEl('compareFile').value = '';
  fieldEl('compareDialog').showModal();
});
fieldEl('compareFile').addEventListener('change', async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  const current = AppState.currentProject;
  const input = event.currentTarget;
  comparedVersions = null;
  fieldEl('compareStatus').textContent = ui('Đang đọc bản cũ…');
  fieldEl('compareResults').replaceChildren();
  input.disabled = true;
  try {
    const previous = await readSchedule(file);
    if (current !== AppState.currentProject || !fieldEl('compareDialog').open) return;
    const changes = compareSchedules(previous, current);
    comparedVersions = { id: current.id, previous: file.name, changes };
    const counts = { changed: 0, added: 0, removed: 0 };
    for (const change of changes) counts[change.kind]++;
    fieldEl('compareStatus').textContent = uiTemplate`${counts.changed} thay đổi · ${counts.added} thêm mới · ${counts.removed} bỏ khỏi bản mới`;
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
  const resourceLabels = { WORK: ui('Nhân công / thiết bị'), MATERIAL: ui('Vật liệu'), COST: ui('Chi phí') };
  if (!project.resources?.length) {
    container.innerHTML = uiMarkup('<p class="text-sm">Chưa có danh sách nguồn lực đọc được. Danh sách lấy từ bảng Resources trong tệp Project.</p>');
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
    const subtitle = [resourceLabels[resource.type], resource.group, assigned.length + ui(' công việc')].filter(Boolean).join(' · ');
    return `<details class="resource-item"><summary><strong>${escapeHTML(resource.name)}</strong>
      <small>${escapeHTML(subtitle)}</small></summary>
      ${assigned.length ? `<ul>${assigned.map((task) => `<li class="field-task">
        <span>${escapeHTML(task.wbs + ' · ' + task.name)}</span>
        <button type="button" class="field-button" data-resource-task="${escapeHTML(task.uid)}">Gantt</button>
      </li>`).join('')}</ul>` : uiMarkup('<p class="py-2 text-sm">Chưa có công việc được phân công.</p>')}
    </details>`;
  }).join('') || uiMarkup('<p class="text-sm">Không tìm thấy nguồn lực phù hợp.</p>');
}

function dateInputValue(day) {
  return new Date(day * DAY_MS).toISOString().slice(0, 10);
}

const ganttPaper = {
  A3: { timeline: 236, rowHeight: 7.4, rows: 33, days: { day: 35, week: 84 } },
  A4: { timeline: 147, rowHeight: 6.5, rows: 25, days: { day: 28, week: 56 } }
};

const printMonthLabels = [false, true].map(compact => new Intl.DateTimeFormat(siteplanLocale, {
  timeZone: 'UTC', month: 'numeric', year: compact ? '2-digit' : 'numeric'
}));

function ganttPrintAxis(first, last, zoom, offset, width) {
  const months = [];
  const ticks = [];
  const date = new Date(first * DAY_MS);
  const fit = zoom === 'fit';
  const columns = Math.max(1, Math.floor(width / 12));
  const periods = (last - first + 1) / 30;
  const monthsPerColumn = !fit || periods <= columns ? 1 : periods <= columns * 3 ? 3
    : Math.ceil(periods / (columns * 12)) * 12;
  date.setUTCDate(1);
  if (monthsPerColumn >= 3) date.setUTCMonth(Math.floor(date.getUTCMonth() / monthsPerColumn) * monthsPerColumn);
  while (date.valueOf() / DAY_MS <= last) {
    const start = Math.max(first, date.valueOf() / DAY_MS);
    const label = monthsPerColumn >= 12 ? String(date.getUTCFullYear())
      : monthsPerColumn === 3 ? `Q${1 + Math.floor(date.getUTCMonth() / 3)} ${date.getUTCFullYear()}`
      : fit ? printMonthLabels[Number(width < 200)].format(date) : monthLabel.format(date);
    date.setUTCMonth(date.getUTCMonth() + monthsPerColumn);
    const end = Math.min(last + 1, date.valueOf() / DAY_MS);
    months.push(`<span style="left:${offset(start)}%;width:${offset(end) - offset(start)}%">${escapeHTML(label)}</span>`);
    if (fit) ticks.push({ left: offset(start), label: '' });
  }
  if (!fit) {
    const step = zoom === 'day' ? 1 : 7;
    for (let day = first, index = 0; day <= last; day += step, index++) {
      const label = zoom === 'day' ? shortDay(day).slice(0, 2) : shortDay(day);
      ticks.push({ left: offset(day), label: zoom === 'day' && index % 2 ? '' : label });
    }
  }
  return { months, ticks };
}

function makeGanttPrintPages(project, rows, first, last, size = 'A3', zoom = 'fit') {
  const paper = ganttPaper[size];
  const sectionDays = zoom === 'fit' ? Math.max(1, last - first + 1) : paper.days[zoom];
  const sections = [];
  for (let start = first; start <= last; start += sectionDays) {
    const end = Math.min(start + sectionDays - 1, last);
    const dated = rows.filter(row => row.start !== null && row.finish !== null
      && row.start <= end && row.finish >= start && row.start <= row.finish);
    if (dated.length) sections.push({ start, end, dated });
  }
  const pages = sections.reduce((total, section) => total + Math.ceil(section.dated.length / paper.rows), 0);
  if (!pages) throw new Error(ui('Khoảng thời gian này không có công việc đang hiển thị.'));
  if (pages > 100) throw new Error(ui('Báo cáo vượt 100 trang. Hãy thu hẹp khoảng thời gian hoặc lọc theo hạng mục.'));
  const byUid = new Map(project.tasks.map(task => [task.uid, task]));
  const today = constructionToday();
  let page = 0;
  return sections.flatMap(({ start, end, dated }) => {
    const days = end - start + 1;
    const offset = value => (value - start) * 100 / days;
    const { months, ticks } = ganttPrintAxis(start, end, zoom, offset, paper.timeline);
    const tickMarks = zoom === 'fit'
      ? `<div class="print-gantt-endpoints"><strong>${planDate(start)}</strong><strong>${planDate(end)}</strong></div>`
      : ticks.map(tick => `<span style="left:${tick.left}%">${tick.label}</span>`).join('');
    const grid = ticks.map(tick => `<i style="left:${tick.left}%"></i>`).join('');
    const now = today >= start && today <= end ? `<i class="print-gantt-today" style="left:${offset(today)}%"></i>` : '';
    const parts = [];
    for (let i = 0; i < dated.length; i += paper.rows) {
      const sheet = dated.slice(i, i + paper.rows);
      const bars = new Map();
      const sheetRows = new Map(sheet.map(row => [row.task.uid, row]));
      const visibleDay = day => day >= start && day <= end;
      const linkVisible = (target, link) => {
        const source = sheetRows.get(link.uid);
        const type = link.type || 'FS';
        if (!source) return false;
        const targetRow = sheetRows.get(target.uid);
        return visibleDay(type[0] === 'S' ? source.start : source.finish)
          && visibleDay(type[1] === 'F' ? targetRow.finish : targetRow.start);
      };
      const bounds = sheet.map(({ task, start: begin, finish }, line) => {
        const left = offset(Math.max(begin, start));
        const right = offset(Math.min(finish, end) + 1);
        bars.set(task.uid, {
          left: left * paper.timeline / 100,
          right: (task.milestone ? Math.min(right, left + 1) : right) * paper.timeline / 100,
          y: (line + .5) * paper.rowHeight
        });
        return { left, right };
      });
      const lines = sheet.map(({ task, start: begin, finish }, line) => {
        const { left, right } = bounds[line];
        const percent = Math.max(0, Math.min(100, Number(task.percentComplete) || 0));
        const css = task.milestone ? 'print-mark' : task.hasChildren || task.summary ? 'print-summary' : task.critical ? 'print-critical' : '';
        const name = task === project.summaryTask ? ui('TỔNG TIẾN ĐỘ') : `${task.wbs} ${task.name}`;
        const external = (task.predecessors || []).filter(link => byUid.has(link.uid) && !linkVisible(task, link))
          .map(link => siteplanTaskFields.linkText(byUid.get(link.uid).id, link));
        const references = external.length ? `<small>${escapeHTML('← ' + ui('Liên kết ngoài trang') + ' · ' + external.join(', '))}</small>` : '';
        return `<div class="print-gantt-row">
          <span class="print-gantt-name" style="padding-inline-start:${Math.min(10, Math.max(0, (task.outlineLevel || 1) - 1) * 1.45) + 1}mm">
            <span>${escapeHTML(name)}</span>${references}
          </span><span>${planDate(begin)}</span>
          <span>${Number.isFinite(task.duration) ? task.duration + ui(' ngày') : '—'}</span><span>${planDate(finish)}</span>
          <span class="print-gantt-lane"><i class="${css}" style="left:${left}%;width:${right - left}%"><b style="width:${percent}%"></b></i></span>
        </div>`;
      }).join('');
      const arrows = chartArrows(sheet, bars, paper.timeline, paper.rowHeight * sheet.length,
        { print: true, marker: 'printArrow' + (page + 1), inset: 2.5, bend: 2, linkVisible });
      parts.push(uiTemplate`<section class="print-gantt-page${size === 'A4' ? ' print-gantt-a4' : ''}" style="--print-row:${paper.rowHeight}mm">
        <h2>Bảng & Gantt · ${escapeHTML(project.name)}</h2>
        <p>${escapeHTML(versionLabel(project))} · ${planDate(start)} – ${planDate(end)} · Trang ${++page}/${pages}</p>
        <div class="print-gantt-row print-gantt-head"><span>Nội dung công việc</span><span>Bắt đầu</span><span>Thời lượng</span><span>Kết thúc</span>
          <div class="print-gantt-scale"><div class="print-gantt-months">${months.join('')}</div><div class="print-gantt-ticks">${tickMarks}</div></div>
        </div>
        <div class="print-gantt-body">${lines}<div class="print-gantt-overlay">${grid}${now}${arrows}</div></div>
      </section>`);
    }
    return parts;
  }).join('');
}

function printSchedule(kind, markup, size = '') {
  const sheet = fieldEl('chartPrintSheet');
  sheet.textContent = size ? '@page { size: ' + size + ' landscape; margin: 10mm; }' : '';
  sheet.media = size ? 'print' : 'not all';
  const documentRoot = fieldEl('printDocument');
  documentRoot.className = kind === 'plan' ? 'plan-print' : 'print-gantt-document';
  documentRoot.innerHTML = markup;
  document.body.classList.add('print-schedule');
  try {
    window.print();
  } catch (error) {
    clearPrintedSchedule();
    throw error;
  }
}

function clearPrintedSchedule() {
  document.body.classList.remove('print-schedule');
  fieldEl('chartPrintSheet').media = 'not all';
  fieldEl('printDocument').replaceChildren();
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
    showToast(ui('Ngày nằm ngoài phạm vi biểu đồ.'), 'info');
    return;
  }
  fieldEl('ganttWrapper').scrollLeft = Math.max(0, chartOrigin.x(day) - 24);
  fieldEl('chartSettingsDialog').close();
});
fieldEl('chartPrintOpen').addEventListener('click', () => {
  fieldEl('chartPrintFrom').value = dateInputValue(chartOrigin.minDate);
  fieldEl('chartPrintTo').value = dateInputValue(chartOrigin.maxDate);
  fieldEl('chartPrintStatus').textContent = '';
  fieldEl('chartSettingsDialog').close();
  fieldEl('chartPrintDialog').showModal();
});
fieldEl('chartPrintForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const from = scheduleDay(fieldEl('chartPrintFrom').value);
  const to = scheduleDay(fieldEl('chartPrintTo').value);
  const status = fieldEl('chartPrintStatus');
  status.textContent = '';
  try {
    if (from === null || to === null || from > to) throw new Error(ui('Hãy chọn khoảng ngày hợp lệ.'));
    const size = fieldEl('chartPrintSize').value === 'A4' ? 'A4' : 'A3';
    const scale = fieldEl('chartPrintScale').value;
    const markup = makeGanttPrintPages(AppState.currentProject, chartOrigin.rows, from, to, size, scale);
    printSchedule('gantt', markup, size);
  } catch (error) {
    status.textContent = error.message;
  }
});
window.addEventListener('afterprint', clearPrintedSchedule);
