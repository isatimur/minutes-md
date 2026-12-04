// Engine tests: validation, model, rendering, actions, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  validate, LIMITS, ITEM_LIMITS, LINE_LIMITS, REQUIRED, TOP_FIELDS, ITEM_FIELDS, ACTION_FIELDS, MOTION_FIELDS, NEXT_FIELDS, RESULTS, STATUSES,
} from '../skills/minutes-md/scripts/lib/validate.mjs';
import { renderMinutes, renderPreview, cssStr } from '../skills/minutes-md/scripts/lib/render.mjs';
import { buildModel, motionResult, sameName } from '../skills/minutes-md/scripts/lib/model.mjs';
import { actionsTable } from '../skills/minutes-md/scripts/lib/actions.mjs';
import { loadMinutes } from '../skills/minutes-md/scripts/lib/yaml.mjs';
import { LABEL_SETS, LABEL_KEYS, labelsFor } from '../skills/minutes-md/scripts/lib/labels.mjs';
import { notesToHtml, textDir, langDir, esc, fmtDate, isIsoDate, isTime } from '../skills/minutes-md/scripts/lib/text.mjs';
import { PAPERS, PAPER_IDS } from '../skills/minutes-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/minutes-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.md'));
const load = (f) => loadMinutes(fs.readFileSync(path.join(root, 'examples', f), 'utf8'), f).doc;

const people = ['Ana Reyes', 'Bo Chen', 'Cy Ford', 'Di Okoye'];
const base = () => ({
  meeting: 'Committee meeting',
  date: '2026-03-12',
  chair: 'Ana Reyes',
  attendees: [...people],
  items: [{ title: 'Welcome' }],
});
const withItem = (item, extra = {}) => ({ ...base(), items: [item], ...extra });
const errs = (doc) => validate(doc).errors.join(' | ');
const warns = (doc) => validate(doc).warnings.join(' | ');

test('there are at least five examples, and every one is valid', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(load(f)).errors, [], f);
});

test('the rough-notes example shows each flag; the other examples have none', () => {
  const w = validate(load('rough-notes.md')).warnings.join(' | ');
  assert.match(w, /has no owner/);
  assert.match(w, /has no due date/);
  assert.match(w, /has no seconder/);
  assert.match(w, /quorum is 5 but 3 people were present/);
  for (const f of examples.filter((x) => x !== 'rough-notes.md')) assert.deepEqual(validate(load(f)).warnings, [], f);
});

test('every example uses a different theme somewhere, and all five themes appear', () => {
  const used = new Set(examples.map((f) => load(f).theme));
  for (const id of THEME_IDS) assert.ok(used.has(id), `no example uses ${id}`);
});

test('validate: required fields, unknown fields, types, limits', () => {
  assert.deepEqual(validate(base()), { errors: [], warnings: [] });
  assert.match(errs({}), /"meeting" is required/);
  assert.match(errs({ ...base(), meeting: '  ' }), /"meeting" is required and must not be empty/);
  assert.match(errs({ ...base(), items: undefined }), /"items" is required/);
  assert.match(errs({ ...base(), items: [] }), /at least one item/);
  assert.match(errs({ ...base(), colour: 'red' }), /unknown field "colour"/);
  assert.match(errs({ ...base(), meeting: 'x'.repeat(121) }), /121 characters; the limit is 120/);
  assert.match(errs({ ...base(), venue: 5 }), /"venue" must be text/);
  assert.match(errs([]), /one object/);
  assert.match(errs(null), /one object/);
  assert.match(errs(withItem({ title: 'T', colour: 1 })), /item 1: unknown field "colour"/);
  assert.match(errs(withItem({ discussion: 'x' })), /item 1: "title" is required/);
  assert.match(errs(withItem({ title: 'T', discussion: 'x'.repeat(4001) })), /"discussion" has 4001 characters/);
});

test('validate: dates, times, enums, labels', () => {
  assert.match(errs({ ...base(), date: '12/03/2026' }), /"date" is "12\/03\/2026"; write a real date as YYYY-MM-DD/);
  assert.match(errs({ ...base(), date: '2026-02-30' }), /real date/);
  assert.match(errs({ ...base(), date: undefined }), /"date" is required/);
  assert.match(errs({ ...base(), start: '7:30pm' }), /"start" is "7:30pm"; write a 24-hour time/);
  assert.match(warns({ ...base(), start: '20:00', end: '19:00' }), /"end" 19:00 is before "start" 20:00/);
  assert.match(errs({ ...base(), theme: 'neon' }), /"theme" is "neon"/);
  assert.match(errs({ ...base(), paper: 'a3' }), /"paper" is "a3"/);
  assert.match(errs({ ...base(), lang: 'english!' }), /"lang"/);
  assert.match(errs({ ...base(), status: 'final' }), /"status" is "final"; use draft or approved/);
  assert.match(errs({ ...base(), quorum: 0 }), /"quorum"/);
  assert.match(errs({ ...base(), labels: { nope: 'x' } }), /unknown label "nope"/);
  assert.match(errs({ ...base(), labels: { present: 3 } }), /labels.present must be text/);
  assert.deepEqual(validate({ ...base(), labels: { present: 'Here' } }).errors, []);
});

test('validate flags an action with no owner, no date, an unknown owner, or a past date', () => {
  const w = warns(withItem({ title: 'T', actions: [{ task: 'Do it' }] }));
  assert.match(w, /action 1 \("Do it"\) has no owner/);
  assert.match(w, /action 1 \("Do it"\) has no due date/);
  assert.match(warns(withItem({ title: 'T', actions: [{ task: 'Do it', owner: 'Zed Nobody', due: '2026-04-01' }] })), /owner "Zed Nobody" is not on the attendee list/);
  assert.match(warns(withItem({ title: 'T', actions: [{ task: 'Do it', owner: 'Bo', due: '2026-03-01' }] })), /due 2026-03-01, before the meeting/);
  assert.equal(warns(withItem({ title: 'T', actions: [{ task: 'Do it', owner: 'Bo', due: '2026-04-01' }] })), '');
  assert.match(errs(withItem({ title: 'T', actions: [{ task: 'Do it', owner: 'Bo', due: 'soon' }] })), /"due" is "soon"/);
  assert.match(errs(withItem({ title: 'T', actions: [{ owner: 'Bo' }] })), /"task" is required/);
  assert.match(errs(withItem({ title: 'T', actions: [{ task: 'x', note: 'y' }] })), /unknown field "note"/);
});

test('an owner may be a role: the Treasurer matches a person whose role is Treasurer', () => {
  const doc = withItem({ title: 'T', actions: [{ task: 'Pay', owner: 'Treasurer', due: '2026-04-01' }] }, { chair: 'Cy Ford', attendees: [{ name: 'Cy Ford', role: 'Treasurer' }] });
  assert.equal(warns(doc), '');
});

test('validate flags votes that exceed the people present', () => {
  const motion = { motion: 'That we meet', mover: 'Bo', seconder: 'Cy', for: 3, against: 1, abstain: 1 };
  assert.match(errs(withItem({ title: 'T', motions: [motion] })), /5 votes are recorded \(for 3, against 1, abstained 1\) but only 4 people were present/);
  assert.equal(errs(withItem({ title: 'T', motions: [{ ...motion, abstain: 0 }] })), '');
  assert.match(errs(withItem({ title: 'T', motions: [{ ...motion, for: -1 }] })), /"for" must be a whole number/);
  assert.match(errs(withItem({ title: 'T', motions: [{ ...motion, for: 1.5 }] })), /"for" must be a whole number/);
});

test('validate flags a result that contradicts the votes, and other motion gaps', () => {
  const m = { motion: 'That we meet', mover: 'Bo', seconder: 'Cy', for: 1, against: 3 };
  assert.match(errs(withItem({ title: 'T', motions: [{ ...m, result: 'carried' }] })), /result says carried but the votes say lost/);
  assert.equal(errs(withItem({ title: 'T', motions: [{ ...m, for: 2, against: 2, result: 'carried' }] })), '');
  assert.match(errs(withItem({ title: 'T', motions: [{ ...m, result: 'maybe' }] })), /"result" is "maybe"/);
  assert.match(warns(withItem({ title: 'T', motions: [{ motion: 'x', mover: 'Bo', seconder: 'Bo', for: 2 }] })), /mover and the seconder are the same person/);
  assert.match(warns(withItem({ title: 'T', motions: [{ motion: 'x', seconder: 'Bo', for: 2 }] })), /has no mover/);
  assert.match(warns(withItem({ title: 'T', motions: [{ motion: 'x', mover: 'Bo' }] })), /no vote counts and no result/);
  assert.match(warns(withItem({ title: 'T', motions: [{ motion: 'x', mover: 'Zed Nobody', seconder: 'Bo', for: 2 }] })), /mover "Zed Nobody" is not on the attendee list/);
});

test('validate flags people-list gaps', () => {
  assert.match(warns({ ...base(), quorum: 6 }), /quorum is 6 but 4 people were present/);
  assert.match(warns({ ...base(), chair: 'Zed Nobody' }), /chair "Zed Nobody" is not in the attendees list/);
  assert.match(warns({ ...base(), chair: undefined }), /no chair is named/);
  assert.match(warns({ ...base(), apologies: ['Ana Reyes'] }), /"Ana Reyes" is in both attendees and apologies/);
  assert.match(errs({ ...base(), attendees: 'Ana' }), /"attendees" must be a list/);
  assert.match(errs({ ...base(), attendees: [{ role: 'x' }] }), /"name" is required/);
  assert.match(errs({ ...base(), attendees: [{ name: 'x', age: 3 }] }), /unknown field "age"/);
  assert.match(errs({ ...base(), next_meeting: { date: '2026-13-01' } }), /next_meeting: "date"/);
  assert.match(warns({ ...base(), next_meeting: { date: '2026-03-01' } }), /not after this meeting/);
});

test('limits count characters, not UTF-16 units', () => {
  assert.deepEqual(validate({ ...base(), venue: '🌱'.repeat(120) }).errors, []);
  assert.equal(validate({ ...base(), venue: '🌱'.repeat(121) }).errors.length, 1);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/minutes-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/minutes-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/minutes-md.schema.json to skills/minutes-md/schema.json');
  const s = JSON.parse(a);
  assert.deepEqual(s.required, REQUIRED);
  assert.deepEqual(Object.keys(s.properties), TOP_FIELDS);
  assert.deepEqual(s.properties.theme.enum, THEME_IDS);
  assert.deepEqual(s.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(s.properties.status.enum, STATUSES);
  for (const [k, max] of Object.entries(LIMITS)) assert.equal(s.properties[k].maxLength, max, k);
  const item = s.$defs.item;
  assert.deepEqual(Object.keys(item.properties), ITEM_FIELDS);
  assert.equal(item.properties.title.maxLength, ITEM_LIMITS.title);
  assert.equal(item.properties.discussion.maxLength, ITEM_LIMITS.discussion);
  assert.equal(item.properties.decisions.items.maxLength, LINE_LIMITS.decision);
  assert.deepEqual(Object.keys(item.properties.actions.items.properties), ACTION_FIELDS);
  assert.deepEqual(Object.keys(item.properties.motions.items.properties), MOTION_FIELDS);
  assert.deepEqual(item.properties.motions.items.properties.result.enum, RESULTS);
  assert.deepEqual(Object.keys(s.properties.next_meeting.properties), NEXT_FIELDS);
});

test('text helpers: dates, times, notes, direction', () => {
  assert.ok(isIsoDate('2026-03-12') && !isIsoDate('2026-02-30') && !isIsoDate('26-03-12') && !isIsoDate(5));
  assert.ok(isTime('09:05') && isTime('23:59') && !isTime('24:00') && !isTime('9:05'));
  assert.equal(fmtDate('2026-03-12', 'en'), 'Thursday, 12 March 2026');
  assert.equal(fmtDate('2026-03-12', 'en', 'short'), '12 Mar 2026');
  assert.match(fmtDate('2026-03-12', 'pt'), /12 de março de 2026/);
  assert.match(fmtDate('2026-03-12', 'ar'), /2026/);
  assert.equal(fmtDate('nonsense', 'en'), 'nonsense');
  assert.equal(fmtDate('2026-03-12', 'xx-bogus-lang-tag-toolong'), 'Thursday, 12 March 2026');
  assert.equal(notesToHtml('One\ntwo\n\n- a\n- b\n\nLast.'), '<p dir="auto">One<br>two</p>\n<ul><li dir="auto">a</li><li dir="auto">b</li></ul>\n<p dir="auto">Last.</p>');
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123'), 'auto');
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  assert.equal(esc('<&"\'>'), '&lt;&amp;&quot;&#39;&gt;');
});

test('model: numbered decisions and actions, in order', () => {
  const doc = withItem(
    {
      title: 'T',
      motions: [
        { motion: 'Carried one', mover: 'Bo', seconder: 'Cy', for: 3, against: 1 },
        { motion: 'Lost one', mover: 'Bo', seconder: 'Cy', for: 1, against: 3 },
        { motion: 'Tied one', mover: 'Bo', seconder: 'Cy', for: 2, against: 2 },
      ],
      decisions: ['Plain decision'],
      actions: [{ task: 'First', owner: 'Bo', due: '2026-04-01' }, { task: 'Second' }],
    },
  );
  const m = buildModel(doc);
  assert.deepEqual(m.decisions.map((d) => [d.ref, d.text]), [['D1', 'Carried one'], ['D2', 'Plain decision']]);
  assert.deepEqual(m.actions.map((a) => [a.ref, a.task]), [['A1', 'First'], ['A2', 'Second']]);
  assert.deepEqual(m.items[0].motions.map((x) => x.result), ['carried', 'lost', 'tied']);
  assert.equal(motionResult({ for: 1 }), 'carried');
  assert.equal(motionResult({ result: 'deferred' }), 'deferred');
  assert.equal(motionResult({}), null);
  assert.ok(sameName('Priya', 'Priya Nair') && !sameName('Priya', 'Pria Nair') && !sameName('', 'x'));
});

test('model: the chair and the secretary are named in the list of people present', () => {
  const m = buildModel({ ...base(), secretary: 'Bo Chen' });
  assert.equal(m.present[0].roleKey, 'chair');
  assert.equal(m.present[1].roleKey, 'secretary');
});

test('render: the right page size, theme, registers and signature block, in every theme and paper', () => {
  const doc = load('fernhill-residents.md');
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const html = renderMinutes(doc, { theme, paper });
      const p = PAPERS[paper];
      assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:`));
      assert.equal((html.match(/<article class="doc /g) || []).length, 1);
      assert.match(html, new RegExp(`theme-${theme}`));
      assert.match(html, /data-fit="pending"/);
      assert.match(html, /<title>Minutes · Committee meeting<\/title>/);
      assert.equal((html.match(/<section class="m-item"/g) || []).length, doc.items.length);
      assert.match(html, /Decisions register/);
      assert.match(html, /Action points/);
      assert.match(html, /Signed as a true record/);
      assert.match(html, /class="m-sigline"/);
      assert.match(html, /Wednesday, 18 November 2026/);
    }
  }
});

test('render: motions show mover, seconder, counts and the result', () => {
  const html = renderMinutes(load('fernhill-residents.md'), { theme: 'startup' });
  assert.match(html, /Proposed by<\/i> <b dir="auto">Henry Lau<\/b>/);
  assert.match(html, /Seconded by<\/i> <b dir="auto">Grace Fenwick<\/b>/);
  assert.match(html, /<span class="m-result">Carried<\/span>/);
  assert.match(html, /<i>Against<\/i><b>1<\/b>/);
  assert.match(html, /class="m-bar"/);
  assert.match(html, /<span class="m-ref">D1<\/span>/);
});

test('render: a lost motion is not entered in the decisions register', () => {
  const doc = withItem({ title: 'T', motions: [{ motion: 'Spend it', mover: 'Bo', seconder: 'Cy', for: 1, against: 3 }] });
  const html = renderMinutes(doc);
  assert.match(html, /m-r-lost/);
  assert.doesNotMatch(html, /Decisions register/);
});

test('render: a missing owner or date is shown, not hidden', () => {
  const doc = withItem({ title: 'T', actions: [{ task: 'Do it' }] });
  const html = renderMinutes(doc);
  assert.match(html, /class="m-owner m-missing">Owner needed/);
  assert.match(html, /class="m-due m-missing">Date needed/);
});

test('render: options override the document; unknown theme or paper throws', () => {
  assert.match(renderMinutes({ ...base(), theme: 'startup' }), /class="doc theme-startup"/);
  assert.match(renderMinutes({ ...base(), theme: 'startup' }, { theme: 'parish' }), /class="doc theme-parish"/);
  assert.throws(() => renderMinutes(base(), { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderMinutes(base(), { paper: 'a3' }), /unknown paper/);
  assert.doesNotMatch(renderMinutes(base(), { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderMinutes(base()), /fonts\.googleapis/);
});

test('render: status shows as a draft or an approved stamp', () => {
  assert.match(renderMinutes({ ...base(), status: 'draft' }), /Draft for approval/);
  assert.match(renderMinutes({ ...base(), status: 'approved' }), /m-status-approved">Approved/);
  assert.doesNotMatch(renderMinutes(base()), /class="m-status/);
});

test('render: the parish theme numbers items in Roman numerals, but not in a right-to-left page', () => {
  const doc = { ...base(), items: [{ title: 'A' }, { title: 'B' }, { title: 'C' }, { title: 'D' }] };
  assert.match(renderMinutes(doc, { theme: 'parish' }), /<span class="m-no">IV<\/span>/);
  assert.match(renderMinutes({ ...doc, lang: 'ar' }, { theme: 'parish' }), /<span class="m-no">4<\/span>/);
  assert.match(renderMinutes(doc, { theme: 'startup' }), /<span class="m-no">04<\/span>/);
});

test('preview: one page per theme, with labels', () => {
  const html = renderPreview(load('fernhill-residents.md'));
  assert.equal((html.match(/<figure class="preview">/g) || []).length, THEME_IDS.length);
  for (const id of THEME_IDS) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal((renderPreview(base(), { themes: ['club'] }).match(/<figure/g) || []).length, 1);
});

test('right-to-left and non-Latin text', () => {
  const doc = loadMinutes(fs.readFileSync(path.join(root, 'examples/najma-trustees.md'), 'utf8')).doc;
  assert.deepEqual(validate(doc).errors, []);
  const html = renderMinutes(doc);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /class="doc theme-parish" lang="ar" dir="rtl"/);
  assert.match(html, /<span class="m-word">محضر الاجتماع<\/span>/);
  assert.match(html, /سجل القرارات/);
  const jp = renderMinutes({ ...base(), meeting: '定例会議', chair: '山田 花子', attendees: ['山田 花子'], items: [{ title: '開会', discussion: '議事録の確認。' }] });
  assert.match(jp, /定例会議/);
  assert.match(jp, /<html lang="en" dir="ltr"/);
  const ru = renderMinutes({ ...base(), meeting: 'Собрание правления' });
  assert.match(ru, /Собрание правления/);
});

test('labels: every language has every word; labels override; the page shows the language', () => {
  for (const [lang, set] of Object.entries(LABEL_SETS)) {
    assert.deepEqual(Object.keys(set).sort(), [...LABEL_KEYS].sort(), lang);
    for (const k of LABEL_KEYS) assert.ok(set[k] && typeof set[k] === 'string', `${lang}.${k}`);
  }
  assert.equal(labelsFor('pt-BR').present, 'Presentes');
  assert.equal(labelsFor('xx').present, 'Present');
  assert.equal(labelsFor('en', { present: 'Here', nope: 'x' }).present, 'Here');
  assert.match(renderMinutes({ ...base(), lang: 'pt' }), /Registo de deliberações|Presentes/);
  assert.match(renderMinutes({ ...base(), labels: { present: 'Here today' } }), /Here today/);
});

test('page footer text is a safe CSS string', () => {
  assert.equal(cssStr('a"b\\c<d>e}f'), 'a\\22 b\\5c c\\3c d\\3e e\\7d f');
  const html = renderMinutes({ ...base(), organisation: 'X"}</style><script>alert(1)</script>' }, { theme: 'club' });
  assert.equal((html.match(/<\/style>/g) || []).length, 1);
  assert.equal((html.match(/<script/g) || []).length, 1);
});

test('actions: CSV, Markdown and JSON, and the missing filter', () => {
  const doc = withItem({
    title: 'Winter plans',
    actions: [{ task: 'Book the hall, with "tea"', owner: 'Bo Chen', due: '2026-04-01' }, { task: 'Chase the council' }],
  });
  const model = buildModel(doc);
  const csv = actionsTable(model, { format: 'csv' });
  assert.equal(csv, 'ref,action,owner,due,item,item_title\r\nA1,"Book the hall, with ""tea""",Bo Chen,2026-04-01,1,Winter plans\r\nA2,Chase the council,,,1,Winter plans\r\n');
  const md = actionsTable(model, { format: 'markdown' });
  assert.match(md, /^\| Ref \| Action \| Owner \| Due \| Item \|\n\| --- /);
  assert.match(md, /\| A2 \| Chase the council \| \(none\) \| \(none\) \| 1\. Winter plans \|/);
  assert.equal(JSON.parse(actionsTable(model, { format: 'json' })).length, 2);
  assert.equal(JSON.parse(actionsTable(model, { format: 'json', missingOnly: true })).length, 1);
});

test('actions: spreadsheet formulas become text', () => {
  const model = buildModel(withItem({ title: 'T', actions: [{ task: '=HYPERLINK("http://example.com")', owner: '@cmd', due: '2026-04-01' }, { task: '- dash' }] }));
  const csv = actionsTable(model, { format: 'csv' });
  assert.match(csv, /"'=HYPERLINK/);
  assert.match(csv, /,'@cmd,/);
  assert.match(csv, /'- dash/);
  assert.match(actionsTable(model, { format: 'markdown' }), /'=HYPERLINK/);
});

test('every theme has an id, label, mood, fonts and CSS scoped to .theme-<id>', () => {
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length >= 2);
    assert.ok(['decimal', 'roman', 'padded'].includes(t.numerals), `${id}.numerals`);
    assert.equal(typeof t.pageCss, 'function');
    assert.doesNotMatch(t.css, /@/, `${id}: use only plain rules, so scoping can be checked`);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
    // Each theme has its own type pairing: no two share the same font list.
    for (const [other, o] of Object.entries(THEMES)) if (other !== id) assert.notDeepEqual(o.fonts.slice(0, 2), t.fonts.slice(0, 2), `${id} and ${other} share fonts`);
  }
});
