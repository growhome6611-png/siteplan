import './task-fields.js';
import CFB from './cfb.js';
import { openProject, openTable, fieldMapFor } from '../vendor/mpp/reader.js';
import { readTasks } from '../vendor/mpp/tasks.js';
import { readResources } from '../vendor/mpp/resources.js';
import { readAssignments } from '../vendor/mpp/assignments.js';

const relationTypes = {
  FINISH_FINISH: 'FF',
  FINISH_START: 'FS',
  START_FINISH: 'SF',
  START_START: 'SS'
};

function durationInDays(duration, calendar) {
  if (!duration || !Number.isFinite(duration.value)) return null;
  const minutesPerDay = calendar.minutesPerDay > 0 ? calendar.minutesPerDay : 480;
  const daysPerWeek = calendar.minutesPerWeek > 0 ? calendar.minutesPerWeek / minutesPerDay : 5;
  const factors = {
    MINUTES: 1 / minutesPerDay,
    HOURS: 60 / minutesPerDay,
    DAYS: 1,
    WEEKS: daysPerWeek,
    MONTHS: calendar.daysPerMonth > 0 ? calendar.daysPerMonth : 20,
    ELAPSED_MINUTES: 1 / 1440,
    ELAPSED_HOURS: 1 / 24,
    ELAPSED_DAYS: 1,
    ELAPSED_WEEKS: 7,
    ELAPSED_MONTHS: 30
  };
  const factor = factors[duration.units];
  return factor === undefined ? null : Math.round(duration.value * factor * 100) / 100;
}

self.onmessage = ({ data: { buffer } }) => {
  try {
    const context = openProject(new Uint8Array(buffer), CFB);
    const { calendar } = context;
    const taskLabels = context.customFieldInfo.names.task;
    const allTasks = readTasks(context, fieldMapFor(context, 'task'), openTable(context, 'TBkndTask'));
    const tasks = allTasks.filter((task) => task.id !== 0 && !task.null).map((task) => ({
      ...globalThis.siteplanTaskFields.fromLabeledValues([...task.customFields, ...task.enterpriseFields]
        .map(({ field, value }) => [taskLabels[field], value])),
      uid: String(task.uid),
      id: String(task.id),
      name: task.name || 'Công việc #' + task.id,
      outlineLevel: Math.max(1, task.outlineLevel || 1),
      wbs: task.wbs || task.outlineNumber || String(task.id),
      start: task.start,
      finish: task.finish,
      duration: durationInDays(task.duration, calendar),
      percentComplete: Math.min(100, Math.max(0, task.percentComplete || 0)),
      critical: null,
      summary: task.summary,
      milestone: task.milestone,
      notes: '',
      predecessors: task.predecessors.map((relation) => ({
        uid: String(relation.task.uid),
        type: relationTypes[relation.type],
        lagDays: durationInDays(relation.lag, calendar),
        lagLabel: relation.lag?.units?.endsWith('PERCENT') && relation.lag.value
          ? relation.lag.value + '%'
          : ''
      })),
      hasChildren: false,
      parentUid: null
    }));
    const summary = allTasks.find((task) => task.id === 0 && !task.null);
    const summaryTask = summary ? {
      uid: 'project-summary',
      id: '0',
      summary: true,
      start: summary.start,
      finish: summary.finish,
      duration: durationInDays(summary.duration, calendar),
      percentComplete: Math.min(100, Math.max(0, summary.percentComplete || 0))
    } : undefined;
    let resources = [];
    let assignments = [];
    try {
      const items = readResources(context, fieldMapFor(context, 'resource'), openTable(context, 'TBkndRsc'));
      resources = items.filter((item) => item.name && item.id !== 0).map((item) => ({
        uid: String(item.uid), name: item.name, type: item.type, group: item.group
      }));
      if (resources.length) {
        assignments = readAssignments(context, fieldMapFor(context, 'assignment'), openTable(context, 'TBkndAssn'), allTasks, items)
          .filter((item) => item.resourceUid != null)
          .map((item) => ({ taskUid: String(item.taskUid), resourceUid: String(item.resourceUid) }));
      }
    } catch {
      // Some MPP files omit optional resource or assignment tables.
    }
    self.postMessage({ tasks, summaryTask, resources, assignments });
  } catch (error) {
    self.postMessage({ error: error.code || 'corrupt' });
  }
};
