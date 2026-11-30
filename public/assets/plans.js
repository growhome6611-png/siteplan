const projectCalendar = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' });
const planDateLabel = new Intl.DateTimeFormat(siteplanLocale, { timeZone: 'UTC', day: '2-digit', month: '2-digit', year: 'numeric' });
const planPercentLabel = new Intl.NumberFormat(siteplanLocale, { style: 'percent', maximumFractionDigits: 1 });
const planPeriods = {
  all: ui('Kế hoạch toàn dự án'),
  active: ui('Công việc đang tiến hành'),
  'this-week': ui('Kế hoạch thi công tuần này'),
  'next-week': ui('Kế hoạch thi công tuần sau'),
  'this-month': ui('Kế hoạch thi công tháng này'),
  'next-month': ui('Kế hoạch thi công tháng sau'),
  deadline: ui('Kế hoạch thi công trước mốc')
};
let planPeriod = 'this-week';
let namedDeadline = '';
let planOutlineKey = '';
const estimatedDelayKey = 'siteplan_show_estimated_delay_v1';
const estimatedDelayControl = fieldEl('showEstimatedDelay');
try {
  estimatedDelayControl.checked = localStorage.getItem(estimatedDelayKey) !== '0';
} catch {}

estimatedDelayControl.addEventListener('change', () => {
  try { localStorage.setItem(estimatedDelayKey, estimatedDelayControl.checked ? '1' : '0'); } catch {}
  renderAll();
});

function constructionToday(now = new Date()) {
  const { year, month, day } = Object.fromEntries(projectCalendar.formatToParts(now).map(({ type, value }) => [type, value]));
  return Date.UTC(year, Number(month) - 1, day) / DAY_MS;
}

function planDate(day) {
  return day === null ? '—' : planDateLabel.format(day * DAY_MS);
}

function planRange(period, today, deadline = null) {
  if (period === 'active' || period === 'all') return null;
  if (period === 'deadline') return deadline !== null && deadline > today ? { from: today, to: deadline - 1 } : null;
  const date = new Date(today * DAY_MS);
  if (period.endsWith('-week')) {
    const monday = today - (date.getUTCDay() + 6) % 7;
    const from = monday + (period === 'next-week' ? 7 : 0);
    return { from, to: from + 6 };
  }
  const month = date.getUTCMonth() + (period === 'next-month' ? 1 : 0);
  const year = date.getUTCFullYear();
  return { from: Date.UTC(year, month, 1) / DAY_MS, to: Date.UTC(year, month + 1, 1) / DAY_MS - 1 };
}

function planTargetDay(selection, today, range, customDay) {
  if (selection === 'custom') return customDay;
  if (selection === 'today') return today;
  if (selection === 'year-end') return Date.UTC(new Date(today * DAY_MS).getUTCFullYear(), 11, 31) / DAY_MS;
  if (selection === 'period') return range?.to ?? today;
  return planRange(selection, today)?.to ?? today;
}

function plannedProgress(task, start, finish, targetDay) {
  if (targetDay === null || start === null || finish === null || finish < start) return null;
  if (targetDay >= finish) return 1;
  if (targetDay < start || task.milestone || task.duration === 0) return 0;
  return (targetDay - start + 1) / (finish - start + 1);
}

function taskDelay(task, today) {
  const overdue = overdueDays(task, today);
  if (overdue) return { days: overdue, overdue: true };
  if (!estimatedDelayControl.checked) return null;
  const actual = Math.max(0, Number(task.percentComplete) || 0);
  if (actual >= 100 || task.hasChildren || task.summary || task.milestone || task.duration === 0) return null;
  const start = scheduleDay(task.start);
  const finish = scheduleDay(task.finish);
  if (start === null || finish === null || finish < start || today < start) return null;
  const scheduledDays = finish - start + 1;
  const elapsed = Math.min(today - start + 1, scheduledDays);
  const shortfall = elapsed * 100 - scheduledDays * actual;
  if (shortfall <= 0) return null;
  return { days: Math.round(shortfall / 10) / 10, overdue: false };
}

const delayNumber = new Intl.NumberFormat(siteplanLocale, { maximumFractionDigits: 1 });

function taskDelayLabel(delay) {
  if (!delay) return '';
  const number = delayNumber.format(delay.days || .1);
  if (delay.overdue) return ui('Trễ hạn') + ' ' + number + ' ' + ui('ngày');
  return ui('Chậm ước tính') + ' ' + (delay.days ? '≈' : '<') + number + ' ' + ui('ngày');
}

function delayRule() {
  if (!estimatedDelayControl.checked) return ui('Số ngày trễ hạn tính từ ngày kết thúc đến ngày lập theo ngày lịch.');
  return ui('Số ngày chậm tính tại ngày lập theo ngày lịch. Trễ hạn tính từ ngày kết thúc. Chậm ước tính quy đổi phần % còn thiếu so với kế hoạch hôm nay ra số ngày.');
}

function plannedProgressText(value) {
  return value == null ? '—' : planPercentLabel.format(value);
}

const planTargetRule = ui('% kế hoạch ước tính theo số ngày lịch từ bắt đầu đến mốc, tính hết ngày mốc. Mốc công việc đạt 100% vào ngày kết thúc.');

function collectPlanTasks(project, options) {
  const byUid = new Map(project.tasks.map(task => [String(task.uid), task]));
  const rows = [];
  for (const task of project.tasks) {
    if (task.hasChildren || task.summary) continue;
    const progress = Math.max(0, Math.min(100, Number(task.percentComplete) || 0));
    if (options.hideDone && progress === 100) continue;
    const start = scheduleDay(task.start);
    const finish = scheduleDay(task.finish);
    const scheduledToday = start !== null && finish !== null && start <= options.today && finish >= options.today;
    if (options.period === 'active') {
      if (progress >= 100 || (progress === 0 && !scheduledToday)) continue;
    } else if (options.period !== 'all') {
      const { range, finishBefore } = options;
      if (!range || start === null || finish === null || finish < start
        || finish < range.from || start > range.to || (finishBefore && finish > range.to)) continue;
    }
    const ancestors = taskAncestors(task, byUid);
    if (options.area && !ancestors.some(ancestor => String(ancestor.uid) === options.area)) continue;
    const delay = taskDelay(task, options.today);
    const status = progress === 100 ? ui('Hoàn thành')
      : delay ? taskDelayLabel(delay)
      : progress > 0 ? ui('Đang tiến hành') : scheduledToday && options.period === 'active' ? ui('Theo lịch hôm nay') : ui('Chưa bắt đầu');
    const carries = options.period === 'deadline' && finish >= options.deadline;
    const requiredProgress = plannedProgress(task, start, finish, options.targetDay ?? null);
    rows.push({ task, start, finish, progress, requiredProgress, ancestors, status, carries, delay });
  }
  return rows;
}

function taskAncestors(task, byUid) {
  const ancestors = [];
  const seen = new Set([task]);
  let parent = byUid.get(String(task.parentUid));
  while (parent && !seen.has(parent)) {
    ancestors.push(parent);
    seen.add(parent);
    parent = byUid.get(String(parent.parentUid));
  }
  return ancestors.reverse();
}

function planOutline(rows) {
  const roots = new Map();
  for (const row of rows) {
    let level = roots;
    for (const task of row.ancestors) {
      if (!level.has(task)) level.set(task, { task, children: new Map() });
      level = level.get(task).children;
    }
    level.set(row.task, { task: row.task, row });
  }
  return roots;
}

function planDepth(depth) {
  return Math.min(depth, 6);
}

function renderPlanOutline(nodes, closed, leaf = renderPlanLeaf, depth = 0) {
  return '<ul class="plan-task-list">' + [...nodes.values()].map(({ task, row, children }) => {
    const key = escapeHTML(task.uid);
    const indent = `style="--plan-depth:${planDepth(depth)}"`;
    if (children) {
      return `<li class="plan-group">
        <details data-plan-group="${key}"${closed.has(String(task.uid)) ? '' : ' open'}>
          <summary class="plan-group-heading" ${indent}>
            <span class="plan-wbs">${escapeHTML(task.wbs || '—')}</span>
            <strong>${escapeHTML(task.name)}</strong>
          </summary>
          ${renderPlanOutline(children, closed, leaf, depth + 1)}
        </details>
      </li>`;
    }
    return leaf(row, key, indent);
  }).join('') + '</ul>';
}

function renderPlanLeaf(row, key, indent) {
  const { task } = row;
  return `<li class="plan-task-row" ${indent}>
      <button type="button" class="plan-task-link" data-plan-task="${key}">
        <strong>${escapeHTML(task.name)}</strong>
        <small>${escapeHTML(task.wbs || '—')} · ${planDate(row.start)} – ${planDate(row.finish)}</small>
      </button>
      <span class="plan-task-status">
        <small>${ui('Thực tế')} <strong>${row.progress}%</strong></small>
        <small>${ui('Phải đạt')} <strong>${plannedProgressText(row.requiredProgress)}</strong></small>
        <small class="${row.delay ? 'schedule-delay' : ''}">${escapeHTML(row.status)}</small>
        ${row.carries ? `<small>${ui('Qua mốc')}</small>` : ''}
      </span>
    </li>`;
}

function* planPrintOutline(nodes, depth = 0) {
  for (const node of nodes.values()) {
    yield { ...node, depth };
    if (node.children) yield* planPrintOutline(node.children, depth + 1);
  }
}

function planGroupLabel(group) {
  return group ? [group.wbs, group.name].filter(Boolean).join(' · ') : ui('Công việc chung');
}

function buildPlan(project) {
  const today = constructionToday();
  const areaControl = fieldEl('planArea');
  if (areaControl.dataset.project !== String(project.id)) {
    const areas = project.tasks.filter(task => task.hasChildren || task.summary);
    areaControl.replaceChildren(new Option(ui('Tất cả hạng mục'), ''), ...areas.map(task => new Option(planGroupLabel(task), String(task.uid))));
    areaControl.dataset.project = String(project.id);
  }
  const deadlineControl = fieldEl('planDeadline');
  deadlineControl.min = dateInputValue(today + 1);
  const deadline = scheduleDay(deadlineControl.value);
  const range = planRange(planPeriod, today, deadline);
  const finishBefore = planPeriod === 'deadline' && fieldEl('planFinishBefore').checked;
  const hideDone = planPeriod !== 'active' && fieldEl('planHideDone').checked;
  const targetDay = planTargetDay(fieldEl('planTarget').value, today, range, scheduleDay(fieldEl('planTargetDate').value));
  const rows = collectPlanTasks(project, { today, period: planPeriod, deadline, range, finishBefore, hideDone, area: areaControl.value, targetDay });
  const title = planPeriods[planPeriod] + (planPeriod === 'deadline' && namedDeadline ? ' · ' + namedDeadline : '');
  const periodText = planPeriod === 'active' ? ui('Tại ngày ') + planDate(today)
    : planPeriod === 'all' ? ui('Toàn dự án') : range ? planDate(range.from) + ' – ' + planDate(range.to) : ui('Chọn mốc sau ngày ') + planDate(today) + '.';
  let rule = ui('Gồm công việc có lịch thi công giao với kỳ đã chọn.');
  if (planPeriod === 'all') rule = ui('Gồm các công việc cấp chi tiết trong hạng mục đã chọn.');
  else if (planPeriod === 'active') rule = ui('Gồm việc đã ghi nhận tiến độ dưới 100% và việc có lịch hôm nay dù chưa cập nhật %. Việc đang làm nhưng quá hạn vẫn được liệt kê.');
  else if (planPeriod === 'deadline' && finishBefore) rule = ui('Chỉ các công việc trong kỳ có ngày kết thúc trước mốc.');
  else if (planPeriod === 'deadline') rule = ui('Tính đến hết ngày trước mốc. Công việc kéo dài qua mốc được đánh dấu.');
  if (hideDone) rule += ui(' Đã ẩn việc hoàn thành.');
  return { today, title, periodText, rule, targetDay, rows, outline: planOutline(rows),
    outlineKey: JSON.stringify([project.id, planPeriod, areaControl.value, range, hideDone, finishBefore]),
    area: areaControl.selectedOptions[0]?.textContent || '' };
}

function renderPlan(project) {
  const deadlineMode = planPeriod === 'deadline';
  fieldEl('planDeadlineControls').classList.toggle('hidden', !deadlineMode);
  fieldEl('planHideDoneWrap').classList.toggle('hidden', planPeriod === 'active');
  const plan = buildPlan(project);
  const { rows } = plan;
  fieldEl('planCurrentTitle').textContent = plan.title;
  fieldEl('planLunarNewYear').disabled = scheduleDay('2027-02-06') <= plan.today;
  fieldEl('planSummary').textContent = plan.periodText + ' · ' + rows.length + ui(' công việc');
  fieldEl('planRule').textContent = plan.rule + ' ' + delayRule();
  fieldEl('planTargetDateWrap').classList.toggle('hidden', fieldEl('planTarget').value !== 'custom');
  fieldEl('planTargetSummary').textContent = plan.targetDay === null
    ? ui('Chọn ngày để tính % phải đạt.')
    : ui('Tính đến hết ngày') + ' ' + planDate(plan.targetDay) + '. ' + planTargetRule;
  fieldEl('planPrintOpen').disabled = plan.targetDay === null || (deadlineMode && !planRange(planPeriod, plan.today, scheduleDay(fieldEl('planDeadline').value)));
  const outline = fieldEl('planRows');
  const closed = new Set(planOutlineKey === plan.outlineKey
    ? [...outline.querySelectorAll('details:not([open])')].map(group => group.dataset.planGroup) : []);
  planOutlineKey = plan.outlineKey;
  outline.innerHTML = rows.length ? renderPlanOutline(plan.outline, closed)
    : uiMarkup('<p class="text-sm">Không có công việc phù hợp.</p>');
}

function printPlanMarkup(project, plan) {
  let index = 0;
  const body = [...planPrintOutline(plan.outline)].map(({ task, row, depth }) => {
    const indent = `style="--plan-depth:${planDepth(depth)}"`;
    const wbs = escapeHTML(task.wbs || '—');
    const name = escapeHTML(task.name);
    if (!row) return `<tr class="plan-print-group">
      <td></td><td>${wbs}</td><th scope="row" colspan="6" class="plan-print-name" ${indent}>${name}</th>
    </tr>`;
    return `<tr class="plan-print-task">
      <td>${++index}</td><td>${wbs}</td><td class="plan-print-name" ${indent}>${name}</td>
      <td>${planDate(row.start)}</td><td>${planDate(row.finish)}</td><td>${row.progress}%</td>
      <td>${plannedProgressText(row.requiredProgress)}</td><td class="${row.delay ? 'schedule-delay' : ''}">${escapeHTML(row.status)}${row.carries ? uiMarkup('<small>Qua mốc</small>') : ''}</td>
    </tr>`;
  }).join('') || uiMarkup('<tr><td colspan="8">Không có công việc phù hợp.</td></tr>');
  return uiTemplate`<h2 id="planPrintTitle">${escapeHTML(plan.title)}</h2>
    <p class="plan-project-name">${escapeHTML(project.name)}</p>
    <dl class="plan-print-meta">
      <div><dt>Kỳ báo cáo</dt><dd>${escapeHTML(plan.periodText)}</dd></div>
      <div><dt>Hạng mục</dt><dd>${escapeHTML(plan.area)}</dd></div>
      <div><dt>Ngày lập</dt><dd>${planDate(plan.today)}</dd></div>
      <div><dt>Số đầu việc</dt><dd>${plan.rows.length}</dd></div>
      <div><dt>Mốc tính %</dt><dd>${planDate(plan.targetDay)}</dd></div>
      <div class="plan-source"><dt>Nguồn tiến độ</dt><dd>${escapeHTML(versionLabel(project))}</dd></div>
    </dl>
    <p class="plan-print-rule">${escapeHTML(plan.rule)} ${escapeHTML(planTargetRule)} ${escapeHTML(delayRule())}</p>
    <div class="plan-table-scroll"><table class="plan-print-table">
      <colgroup><col style="width:5%"><col style="width:9%"><col style="width:32%"><col style="width:11%"><col style="width:11%"><col style="width:9%"><col style="width:9%"><col style="width:14%"></colgroup>
      <thead><tr><th>STT</th><th>WBS</th><th>Công việc / Hạng mục</th><th>Bắt đầu</th><th>Kết thúc</th><th class="plan-print-percent"><span>Thực tế</span><span>%</span></th><th class="plan-print-percent"><span>Phải đạt</span><span>%</span></th><th>Trạng thái</th></tr></thead>
      <tbody>${body}</tbody>
    </table></div>`;
}

function renderSelectedPlan() {
  if (AppState.currentProject) renderPlan(AppState.currentProject);
}

fieldEl('tabPlanBtn').addEventListener('click', () => showScheduleTab('plan'));
fieldEl('planPeriods').addEventListener('click', (event) => {
  const button = event.target.closest('[data-plan]');
  if (!button) return;
  planPeriod = button.dataset.plan;
  for (const candidate of event.currentTarget.querySelectorAll('[data-plan]')) candidate.setAttribute('aria-pressed', String(candidate === button));
  renderSelectedPlan();
});
for (const id of ['planArea', 'planHideDone', 'planFinishBefore', 'planTarget', 'planTargetDate']) fieldEl(id).addEventListener('change', renderSelectedPlan);
fieldEl('planDeadline').addEventListener('change', () => {
  namedDeadline = '';
  renderSelectedPlan();
});
fieldEl('planNewYear').addEventListener('click', () => {
  const year = new Date(constructionToday() * DAY_MS).getUTCFullYear() + 1;
  fieldEl('planDeadline').value = year + '-01-01';
  namedDeadline = ui('Tết Dương lịch ') + year;
  renderSelectedPlan();
});
fieldEl('planLunarNewYear').addEventListener('click', () => {
  fieldEl('planDeadline').value = '2027-02-06';
  namedDeadline = ui('Tết Âm lịch 2027');
  renderSelectedPlan();
});
fieldEl('planRows').addEventListener('click', (event) => {
  const button = event.target.closest('[data-plan-task]');
  if (button) openTaskDetail(button.dataset.planTask);
});
fieldEl('planPrintOpen').addEventListener('click', () => {
  const project = AppState.currentProject;
  if (!project) return;
  fieldEl('planPrintContent').innerHTML = printPlanMarkup(project, buildPlan(project));
  fieldEl('planPrintDialog').showModal();
});
fieldEl('planPrint').addEventListener('click', () => {
  printSchedule('plan', fieldEl('planPrintContent').innerHTML);
});
