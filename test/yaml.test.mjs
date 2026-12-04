// The small YAML reader: what it accepts, and the errors it gives.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseYaml, loadMinutes } from '../skills/minutes-md/scripts/lib/yaml.mjs';

test('scalars: text, numbers, booleans, null, quotes', () => {
  const doc = parseYaml(`
a: plain text
b: 42
c: 3.5
d: true
e: ~
f: "quoted: with colon # and hash"
g: 'it''s fine'
h: 2026-03-12
i: 19:30
j: "19:30"
k: - not a list
l: Fernhill Residents' Association
`);
  assert.deepEqual(doc, {
    a: 'plain text', b: 42, c: 3.5, d: true, e: null,
    f: 'quoted: with colon # and hash', g: "it's fine", h: '2026-03-12', i: '19:30', j: '19:30',
    k: '- not a list', l: "Fernhill Residents' Association",
  });
});

test('comments are dropped outside quotes only', () => {
  assert.deepEqual(parseYaml('a: one # note\nb: "two # kept"\n# whole line\nc: three'), { a: 'one', b: 'two # kept', c: 'three' });
});

test('nested maps and lists, with maps inside lists', () => {
  const doc = parseYaml(`
people:
  - name: Ana
    role: Chair
  - name: Bo
  - Cy
meta:
  inner:
    deep: yes please
tags:
- one
- two
`);
  assert.deepEqual(doc, {
    people: [{ name: 'Ana', role: 'Chair' }, { name: 'Bo' }, 'Cy'],
    meta: { inner: { deep: 'yes please' } },
    tags: ['one', 'two'],
  });
});

test('flow lists and maps', () => {
  const doc = parseYaml('a: [x, "y, z", 3]\nb: {name: Ana, role: "Chair, lead"}\nc: []\nd: [{a: 1}, [2, 3]]');
  assert.deepEqual(doc, { a: ['x', 'y, z', 3], b: { name: 'Ana', role: 'Chair, lead' }, c: [], d: [{ a: 1 }, [2, 3]] });
});

test('block text: literal keeps lines, folded joins them', () => {
  const doc = parseYaml('lit: |\n  one\n  two\n\n  three\nfold: >\n  one\n  two\n\n  three\nstrip: |-\n  x\nnext: ok\n');
  assert.equal(doc.lit, 'one\ntwo\n\nthree\n');
  assert.equal(doc.fold, 'one two\nthree\n');
  assert.equal(doc.strip, 'x');
  assert.equal(doc.next, 'ok');
});

test('block text inside a list item and with more-indented lines', () => {
  const doc = parseYaml('items:\n  - title: A\n    discussion: |\n      first\n\n      - bullet\n  - title: B\n');
  assert.equal(doc.items[0].discussion, 'first\n\n- bullet\n');
  assert.equal(doc.items[1].title, 'B');
});

test('unicode: Arabic, CJK, accents, emoji', () => {
  const doc = parseYaml('a: محضر الاجتماع\nb: 種の交換会\nc: Zoë Wójcik\nd: "🌱"');
  assert.deepEqual(doc, { a: 'محضر الاجتماع', b: '種の交換会', c: 'Zoë Wójcik', d: '🌱' });
});

test('errors name the line and say how to fix it', () => {
  assert.throws(() => parseYaml('a: 1\nb: [1, 2'), /line 2: a \[list\] is not closed/);
  assert.throws(() => parseYaml('a: "open'), /line 1: a quoted string is not closed/);
  assert.throws(() => parseYaml('a: 1\na: 2'), /line 2: the key "a" appears twice/);
  assert.throws(() => parseYaml('a:\n\tb: 1'), /line 2: tabs are not allowed/);
  assert.throws(() => parseYaml('a: 1\n  b: 2'), /line 2: unexpected indentation/);
  assert.throws(() => parseYaml('just words'), /line 1: expected "key: value"/);
  assert.throws(() => parseYaml('a: &anchor x'), /anchors, aliases and tags/);
  assert.throws(() => parseYaml('a: "x" y'), /unexpected text after the closing quote/);
  assert.throws(() => parseYaml('a: |x\n  t'), /block text starts with/);
});

test('the empty file is an empty object', () => {
  assert.deepEqual(parseYaml(''), {});
  assert.deepEqual(parseYaml('# only a comment\n'), {});
});

test('loadMinutes: front matter, plain YAML, JSON, and ignored text', () => {
  assert.deepEqual(loadMinutes('---\nmeeting: A\n---\n').doc, { meeting: 'A' });
  assert.deepEqual(loadMinutes('meeting: A\n').doc, { meeting: 'A' });
  assert.deepEqual(loadMinutes('{"meeting":"A"}').doc, { meeting: 'A' });
  assert.deepEqual(loadMinutes('\uFEFF{"meeting":"A"}').doc, { meeting: 'A' });
  const withText = loadMinutes('---\nmeeting: A\n---\n\nSome notes below.\n');
  assert.deepEqual(withText.doc, { meeting: 'A' });
  assert.match(withText.notes.join(), /ignored/);
  assert.throws(() => loadMinutes('{ "meeting": ', 'x.json'), /x\.json is not valid JSON/);
  assert.throws(() => loadMinutes('---\nmeeting: [\n---\n', 'x.md'), /x\.md: line 2/);
});
