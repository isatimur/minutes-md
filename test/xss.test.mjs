// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every field, theme and paper;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderMinutes, renderPreview } from '../skills/minutes-md/scripts/lib/render.mjs';
import { actionsTable } from '../skills/minutes-md/scripts/lib/actions.mjs';
import { buildModel } from '../skills/minutes-md/scripts/lib/model.mjs';
import { THEME_IDS } from '../skills/minutes-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/minutes-md/scripts/lib/papers.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '- <b onmouseover=alert(1)>list item</b>',
  '&lt;script&gt; already escaped &amp; stays text',
  'x"}@import url(//evil.example/x.css);{a:"',
];

/** A document that fills every field that holds text, with `a` in each one. */
function hostile(a) {
  return {
    meeting: a,
    organisation: a,
    date: '2026-03-12',
    start: '19:00',
    end: '20:00',
    venue: a,
    chair: a,
    secretary: a,
    attendees: [a, { name: a, role: a }],
    apologies: [a],
    also_present: [{ name: a, role: a }],
    quorum: 2,
    status: 'draft',
    items: [
      {
        title: a,
        discussion: `${a}\n\n- ${a}\n- ${a}`,
        decisions: [a],
        actions: [{ task: a, owner: a, due: '2026-04-01' }, { task: a }],
        motions: [{ motion: a, mover: a, seconder: a, for: 2, against: 1, abstain: 0 }],
      },
    ],
    next_meeting: { date: '2026-04-01', start: '19:00', venue: a },
    labels: { present: a, decision: a, page: a, of: a, minutes: a },
  };
}

/** The only <script> in a page is the ready script; no tag carries an on* handler. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  assert.equal((html.match(/<\/style>/gi) || []).length, 1, `${label}: the style block ends once`);
  // Look at attribute names only: drop quoted values, which hold escaped text.
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|svg|iframe|object|embed)\b/i, `${label}: injected tag`);
  assert.doesNotMatch(html, /<b onmouseover/i, `${label}: injected b tag`);
  assert.doesNotMatch(html, /<[^>]*javascript:/i, `${label}: javascript: URL in a tag`);
  // In the style block, text may sit inside a quoted CSS string only. Drop the strings; nothing hostile may remain.
  const css = (html.match(/<style>([\s\S]*?)<\/style>/)?.[1] || '').replace(/"(?:[^"\\]|\\[\s\S])*"/g, '""');
  assert.doesNotMatch(css, /evil|@import/i, `${label}: injected CSS outside a string`);
}

test('attack strings in every field, theme and paper are escaped', () => {
  for (const attack of ATTACKS) {
    const doc = hostile(attack);
    for (const theme of THEME_IDS) {
      for (const paper of PAPER_IDS) assertSafe(renderMinutes(doc, { theme, paper }), `${theme}/${paper}: ${attack}`);
    }
  }
});

test('each field alone: the attack never lands anywhere raw', () => {
  const fields = ['meeting', 'organisation', 'venue', 'chair', 'secretary'];
  for (const attack of ATTACKS.slice(0, 6)) {
    for (const f of fields) {
      const doc = { meeting: 'M', date: '2026-03-12', items: [{ title: 'T' }], [f]: attack };
      for (const theme of THEME_IDS) assertSafe(renderMinutes(doc, { theme }), `${f}/${theme}: ${attack}`);
    }
  }
});

test('the lang attribute cannot break out of its quotes', () => {
  const html = renderMinutes({ meeting: 'M', date: '2026-03-12', items: [{ title: 'T' }], lang: 'en" onload="alert(1)' });
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('numbers are coerced: text in a vote count never reaches the page', () => {
  const doc = { meeting: 'M', date: '2026-03-12', items: [{ title: 'T', motions: [{ motion: 'x', for: '<script>alert(1)</script>', against: '1; evil', abstain: {} }] }], quorum: '<b>' };
  assertSafe(renderMinutes(doc), 'votes');
});

test('an unknown theme name is rejected, never written into a class', () => {
  assert.throws(() => renderMinutes({ meeting: 'M', date: '2026-03-12', items: [{ title: 'T' }] }, { theme: '"><script>' }), /unknown theme/);
});

test('preview escapes too', () => {
  assertSafe(renderPreview(hostile(ATTACKS[1])), 'preview');
});

test('the actions table does not give a spreadsheet a formula to run', () => {
  const model = buildModel(hostile('=cmd|calc!A1'));
  for (const format of ['csv', 'markdown']) {
    const out = actionsTable(model, { format });
    assert.doesNotMatch(out, /(^|,|\| )=cmd/m, format);
  }
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', '{', '}', '\\', 'script', 'onerror', ' ', '\n', '\n\n', '- ', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261204;
  const CASES = 250;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const doc = hostile(text(10));
    doc.items[0].discussion = text(30);
    doc.labels = { page: text(4), of: text(3), present: text(4) };
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      assertSafe(renderMinutes(doc, { theme }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, theme ${theme})`;
      throw e;
    }
  }
});
