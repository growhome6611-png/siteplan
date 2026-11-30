// Shared by the browser and the MPP worker.
globalThis.siteplanTaskFields = (() => {
  const fields = {
    quantity: { label: 'Khối lượng', limit: 80, aliases: ['khối lượng', 'kl', '工程量', 'quantity', 'work quantity'] },
    unit: { label: 'Đơn vị', limit: 40, aliases: ['đơn vị', 'đơn vị tính', 'đvt', '单位', 'unit', 'uom'] },
    dailyQuantity: { label: 'KL/ngày', limit: 80, aliases: ['kl/ngày', 'khối lượng/ngày', 'khối lượng mỗi ngày', 'sản lượng/ngày', 'daily quantity', 'quantity/day', '日工程量', '每日工程量'] },
    norm: { label: 'Định mức', limit: 100, aliases: ['định mức', '定额', 'productivity norm', 'production norm', 'norm'] },
    resourceNote: { label: 'Nguồn lực', limit: 500, aliases: ['nguồn lực', '资源名称', '资源', 'resource names', 'resources', 'assigned resources'] }
  };

  function normalize(value) {
    return String(value ?? '').normalize('NFKC').trim().toLowerCase().replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' ');
  }

  function fieldForLabel(label) {
    const name = String(label ?? '').normalize('NFKC').trim();
    const bilingual = name.replace(/^(工程量|单位|定额|资源名称|资源|日工程量|每日工程量)\s+(?=\S)/, '$1 | ');
    const parts = [name, ...bilingual.split(/\s\|\s|\s+[/–-]\s+|\s*\(/)];
    for (const part of parts) {
      const candidate = normalize(part);
      const key = Object.keys(fields).find(field => fields[field].aliases.includes(candidate));
      if (key) return key;
    }
  }

  function fromLabeledValues(entries) {
    const values = {};
    for (const [label, value] of entries) {
      const key = fieldForLabel(label);
      if (!key || key in values || !['string', 'number'].includes(typeof value)) continue;
      const display = String(value).trim();
      if (display) values[key] = display;
    }
    return values;
  }

  function resourceIndex(project) {
    const names = new Map((project.resources || []).map(resource => [String(resource.uid), resource.name]));
    const assigned = new Map();
    for (const { taskUid, resourceUid } of project.assignments || []) {
      const name = names.get(String(resourceUid));
      if (!name) continue;
      const uid = String(taskUid);
      if (!assigned.has(uid)) assigned.set(uid, new Set());
      assigned.get(uid).add(name);
    }
    return assigned;
  }

  function resourceText(task, assigned) {
    return task.resourceNote || [...(assigned.get(String(task.uid)) || [])].join(', ');
  }

  const types = ['FS', 'SS', 'FF', 'SF'];

  function linkText(id, link) {
    const lag = link.lagLabel || (link.lagDays ? link.lagDays + 'd' : '');
    return id + (link.type || 'FS') + (lag && !/^[+-]/.test(lag) ? '+' : '') + lag;
  }

  function parseLink(text, byId) {
    const match = /^(\d+)\s*(FS|SS|FF|SF)?\s*(?:([+-]\d+(?:\.\d+)?)\s*(d|%)?)?$/i.exec(text.trim());
    if (!match || !byId.has(match[1])) return null;
    const lag = Number(match[3] || 0);
    if (Math.abs(lag) > 36500) return null;
    return {
      uid: byId.get(match[1]),
      type: match[2]?.toUpperCase() || 'FS',
      lagDays: match[4] === '%' ? 0 : lag,
      lagLabel: match[4] === '%' && lag ? lag + '%' : ''
    };
  }

  return { fields, fromLabeledValues, resourceIndex, resourceText, linkText, parseLink, types };
})();
