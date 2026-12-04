// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/minutes-md/scripts/minutes-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'minutes-md.mjs');
const ENGINE = path.join(root, 'skills', 'minutes-md', 'scripts', 'minutes-md.mjs');
const ex = (name) => path.join(root, 'examples', name);
const example = ex('fernhill-residents.md');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'minutes-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.match(r.stdout, /actions\s+<minutes\.md>/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.deepEqual(list.map((t) => t.id), ['parish', 'startup', 'residents', 'register', 'club']);
  assert.ok(list.every((t) => t.label && t.mood));
});

test('validate: ok exits 0, warnings go to stderr, --strict turns them into a failure', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid/);
  assert.equal(ok.stderr, '');
  const rough = run(['validate', ex('rough-notes.md')]);
  assert.equal(rough.status, 0);
  assert.match(rough.stdout, /valid \(4 warnings\)/);
  assert.match(rough.stderr, /warning: item 1: action 1 \("Report the lamps to the council"\) has no owner/);
  const strict = run(['validate', ex('rough-notes.md'), '--strict']);
  assert.equal(strict.status, 1);
  assert.match(strict.stderr, /4 problems/);
  assert.match(strict.stderr, /\(strict\)/);
});

test('validate: a bad file exits 1 and lists every problem', () => {
  const bad = run(['validate', write('bad.md', 'meeting: ""\ndate: next week\nitems: []\ntheme: neon\nextra: 1\n')]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /5 problems/);
  assert.match(bad.stderr, /"date" is "next week"/);
  assert.match(bad.stderr, /unknown field "extra"/);
});

test('validate: votes above the head count fail with a clear message', () => {
  const file = write('votes.md', `meeting: M
date: 2026-03-12
chair: Ana
attendees: [Ana, Bo]
items:
  - title: T
    motions:
      - {motion: Spend, mover: Ana, seconder: Bo, for: 3, against: 0}
`);
  const r = run(['validate', file]);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /3 votes are recorded .* but only 2 people were present/);
});

test('validate: a YAML slip names the line; JSON and a missing file are handled', () => {
  const yaml = run(['validate', write('slip.md', 'meeting: M\ndate: [2026\n')]);
  assert.equal(yaml.status, 1);
  assert.match(yaml.stderr, /slip\.md: line 2: a \[list\] is not closed/);
  const json = run(['validate', write('broken.json', '{ "meeting": ')]);
  assert.equal(json.status, 1);
  assert.match(json.stderr, /not valid JSON/);
  assert.equal(run(['validate', write('ok.json', { meeting: 'M', date: '2026-03-12', items: [{ title: 'T' }] })]).status, 0);
  assert.match(run(['validate', 'missing.md']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + '{"meeting":"M","date":"2026-03-12","items":[{"title":"T"}]}')]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('render writes the HTML file; theme and paper flags apply', () => {
  const out = path.join(tmp, 'out', 'minutes.html');
  const r = run(['render', example, '--theme', 'startup', '--paper', 'letter', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /theme startup, paper US Letter/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /class="doc theme-startup"/);
  assert.match(html, /@page\{size:215.9mm 279.4mm/);
});

test('render defaults to the theme in the file and the output next to the input', () => {
  const input = write('note.md', fs.readFileSync(example, 'utf8'));
  assert.equal(run(['render', input]).status, 0);
  const html = fs.readFileSync(path.join(tmp, 'note.html'), 'utf8');
  assert.match(html, /class="doc theme-residents"/);
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('render --no-webfonts leaves out the font link', () => {
  const out = path.join(tmp, 'nofonts.html');
  assert.equal(run(['render', example, '--no-webfonts', '--out', out]).status, 0);
  assert.doesNotMatch(fs.readFileSync(out, 'utf8'), /fonts\.googleapis/);
});

test('preview renders the chosen themes', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--themes', 'parish,club', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 2);
  const all = path.join(tmp, 'prev-all.html');
  assert.equal(run(['preview', example, '--out', all]).status, 0);
  assert.equal((fs.readFileSync(all, 'utf8').match(/<figure/g) || []).length, 5);
});

test('actions: CSV by default, Markdown, JSON, --missing and --out', () => {
  const csv = run(['actions', ex('rough-notes.md')]);
  assert.equal(csv.status, 0, csv.stderr);
  assert.match(csv.stdout, /^ref,action,owner,due,item,item_title\r\n/);
  assert.match(csv.stdout, /A1,Report the lamps to the council,,2026-12-09,1,Lighting on the harbour steps/);
  const md = run(['actions', example, '--format', 'markdown']);
  assert.match(md.stdout, /\| A1 \| Send the council the photo and the pole number for the street light \| Daniel Whitcombe \| 2026-11-23 \|/);
  assert.equal(JSON.parse(run(['actions', example, '--format', 'json']).stdout).length, 7);
  assert.equal(JSON.parse(run(['actions', ex('rough-notes.md'), '--format', 'json', '--missing']).stdout).length, 2);
  const out = path.join(tmp, 'actions.csv');
  const w = run(['actions', example, '--out', out]);
  assert.match(w.stdout, /wrote .*actions\.csv: csv/);
  assert.match(fs.readFileSync(out, 'utf8'), /^ref,action/);
});

test('actions: an Arabic file keeps its text', () => {
  const r = run(['actions', ex('najma-trustees.md'), '--format', 'json']);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /إرسال الحسابات والإيصالات إلى المدقق الخارجي/);
});

test('every shipped example validates, renders and gives its actions', () => {
  for (const f of fs.readdirSync(path.join(root, 'examples')).filter((n) => n.endsWith('.md'))) {
    assert.equal(run(['validate', ex(f)]).status, 0, f);
    assert.equal(run(['render', ex(f), '--out', path.join(tmp, `${f}.html`)]).status, 0, f);
    assert.equal(run(['actions', ex(f)]).status, 0, f);
  }
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['actions']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['render', example, '--paper', 'a6']).status, 2);
  assert.equal(run(['actions', example, '--format', 'xml']).status, 2);
  assert.equal(run(['preview', example, '--themes', 'parish,neon']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
