const projectCalendar = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' });
const planDateLabel = new Intl.DateTimeFormat(siteplanLocale, { timeZone: 'UTC', day: '2-digit', month: '2-digit', year: 'numeric' });
const planPeriods = {
  active: ui('Công việc đang tiến hành'),
  'this-week': ui('Kế hoạch thi công tuần này'),
  'next-week': ui('Kế hoạch thi công tuần sau'),
  'this-month': ui('Kế hoạch thi công tháng này'),
  'next-month': ui('Kế hoạch thi công tháng sau'),
  deadline: ui('Kế hoạch thi công trước mốc')
};
let planPeriod = 'this-week';
let namedDeadline = '';

function constructionToday(now = new Date()) {
  const { year, month, day } = Object.fromEntries(projectCalendar.formatToParts(now).map(({ type, value }) => [type, value]));
  return Date.UTC(year, Number(month) - 1, day) / DAY_MS;
}

function planDate(day) {
  return day === null ? '—' : planDateLabel.format(day * DAY_MS);
}

function planRange(period, today, deadline = null) {
  if (period === 'active') return null;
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
    } else {
      const { range, finishBefore } = options;
      if (!range || start === null || finish === null || finish < start
        || finish < range.from || start > range.to || (finishBefore && finish > range.to)) continue;
    }
    const group = byUid.get(String(task.parentUid));
    if (options.area) {
      let parent = group;
      const visited = new Set();
      while (parent && String(parent.uid) !== options.area && !visited.has(parent.uid)) {
        visited.add(parent.uid);
        parent = byUid.get(String(parent.parentUid));
      }
      if (String(parent?.uid) !== options.area) continue;
    }
    const status = progress === 100 ? ui('Hoàn thành')
      : finish !== null && finish < options.today ? ui('Quá hạn')
      : progress > 0 ? ui('Đang tiến hành') : scheduledToday && options.period === 'active' ? ui('Theo lịch hôm nay') : ui('Chưa bắt đầu');
    const carries = options.period === 'deadline' && finish >= options.deadline;
    rows.push({ task, start, finish, progress, group, status, carries });
  }
  return rows;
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
  const rows = collectPlanTasks(project, { today, period: planPeriod, deadline, range, finishBefore, hideDone, area: areaControl.value });
  const title = planPeriods[planPeriod] + (planPeriod === 'deadline' && namedDeadline ? ' · ' + namedDeadline : '');
  const periodText = planPeriod === 'active' ? ui('Tại ngày ') + planDate(today)
    : range ? planDate(range.from) + ' – ' + planDate(range.to) : ui('Chọn mốc sau ngày ') + planDate(today) + '.';
  let rule = ui('Gồm công việc có lịch thi công giao với kỳ đã chọn.');
  if (planPeriod === 'active') rule = ui('Gồm việc đã ghi nhận tiến độ dưới 100% và việc có lịch hôm nay dù chưa cập nhật %. Việc đang làm nhưng quá hạn vẫn được liệt kê.');
  else if (planPeriod === 'deadline' && finishBefore) rule = ui('Chỉ các công việc trong kỳ có ngày kết thúc trước mốc.');
  else if (planPeriod === 'deadline') rule = ui('Tính đến hết ngày trước mốc. Công việc kéo dài qua mốc được đánh dấu.');
  if (hideDone) rule += ui(' Đã ẩn việc hoàn thành.');
  return { today, title, periodText, rule, rows, area: areaControl.selectedOptions[0]?.textContent || '' };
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
  fieldEl('planRule').textContent = plan.rule;
  fieldEl('planPrintOpen').disabled = deadlineMode && !planRange(planPeriod, plan.today, scheduleDay(fieldEl('planDeadline').value));
  fieldEl('planRows').innerHTML = rows.length ? '<ul class="plan-task-list">' + rows.map(row => {
    const { task } = row;
    return `<li>
      <button type="button" class="plan-task-link" data-plan-task="${escapeHTML(task.uid)}">
        <strong>${escapeHTML(task.name)}</strong>
        <small>${escapeHTML(task.wbs || '—')} · ${planDate(row.start)} – ${planDate(row.finish)}</small>
      </button>
      <span class="plan-task-status"><strong>${row.progress}%</strong><small>${row.carries ? ui('Qua mốc') : row.status}</small></span>
    </li>`;
  }).join('') + '</ul>' : uiMarkup('<p class="text-sm">Không có công việc phù hợp.</p>');
}

function printPlanMarkup(project, plan) {
  const body = plan.rows.map((row, index) => `<tr>
    <td>${index + 1}</td><td>${escapeHTML(row.task.wbs || '—')}</td>
    <td class="plan-print-name"><strong>${escapeHTML(row.task.name)}</strong>${row.group ? '<small>' + escapeHTML(planGroupLabel(row.group)) + '</small>' : ''}</td>
    <td>${planDate(row.start)}</td><td>${planDate(row.finish)}</td><td>${row.progress}%</td>
    <td>${row.status}${row.carries ? uiMarkup('<small>Qua mốc</small>') : ''}</td>
  </tr>`).join('') || uiMarkup('<tr><td colspan="7">Không có công việc phù hợp.</td></tr>');
  return uiTemplate`<h2 id="planPrintTitle">${escapeHTML(plan.title)}</h2>
    <p class="plan-project-name">${escapeHTML(project.name)}</p>
    <dl class="plan-print-meta">
      <div><dt>Kỳ báo cáo</dt><dd>${escapeHTML(plan.periodText)}</dd></div>
      <div><dt>Hạng mục</dt><dd>${escapeHTML(plan.area)}</dd></div>
      <div><dt>Ngày lập</dt><dd>${planDate(plan.today)}</dd></div>
      <div><dt>Số đầu việc</dt><dd>${plan.rows.length}</dd></div>
      <div class="plan-source"><dt>Nguồn tiến độ</dt><dd>${escapeHTML(versionLabel(project))}</dd></div>
    </dl>
    <p class="plan-print-rule">${escapeHTML(plan.rule)}</p>
    <div class="plan-table-scroll"><table class="plan-print-table">
      <colgroup><col style="width:5%"><col style="width:9%"><col style="width:42%"><col style="width:11%"><col style="width:11%"><col style="width:7%"><col style="width:15%"></colgroup>
      <thead><tr><th>STT</th><th>WBS</th><th>Công việc / Hạng mục</th><th>Bắt đầu</th><th>Kết thúc</th><th>Hoàn thành</th><th>Trạng thái</th></tr></thead>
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
for (const id of ['planArea', 'planHideDone', 'planFinishBefore']) fieldEl(id).addEventListener('change', renderSelectedPlan);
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
  fieldEl('chartPrintSheet').media = 'print';
  window.print();
});
