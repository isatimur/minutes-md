// The `actions` command: every action point as CSV, Markdown or JSON.

const COLUMNS = ['ref', 'action', 'owner', 'due', 'item', 'item_title'];

/** Guard a cell against spreadsheet formulas: =, +, -, @ at the start become text. */
const safe = (v) => {
  const s = String(v ?? '');
  return /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
};

const csvCell = (v) => {
  const s = safe(v).replace(/\r?\n/g, ' ');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

const mdCell = (v) => safe(v).replace(/\r?\n/g, ' ').replace(/\|/g, '\\|');

/** Render the action list of a built model. */
export function actionsTable(model, { format = 'csv', missingOnly = false } = {}) {
  const titles = new Map(model.items.map((i) => [i.n, i.title]));
  let rows = model.actions.map((a) => ({
    ref: a.ref,
    action: a.task,
    owner: a.owner,
    due: a.due,
    item: a.item,
    item_title: titles.get(a.item) || '',
  }));
  if (missingOnly) rows = rows.filter((r) => !r.owner || !r.due);
  if (format === 'json') return JSON.stringify(rows, null, 2) + '\n';
  if (format === 'markdown') {
    const head = ['Ref', 'Action', 'Owner', 'Due', 'Item'];
    const lines = [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`];
    for (const r of rows) lines.push(`| ${[r.ref, r.action, r.owner || '(none)', r.due || '(none)', `${r.item}. ${r.item_title}`].map(mdCell).join(' | ')} |`);
    return lines.join('\n') + '\n';
  }
  return [COLUMNS.join(','), ...rows.map((r) => COLUMNS.map((c) => csvCell(r[c])).join(','))].join('\r\n') + '\r\n';
}
