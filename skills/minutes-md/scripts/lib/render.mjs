// Render a minutes document to one self-contained, print-ready HTML file.
// @page matches the paper. The minutes flow over as many pages as they need,
// with the page number in the foot. Every user string goes through esc() or
// notesToHtml(); numbers are coerced; CSS strings are escaped by cssStr().

import { esc, langDir, notesToHtml, fmtDate } from './text.mjs';
import { PAPERS, DEFAULT_PAPER } from './papers.mjs';
import { labelsFor } from './labels.mjs';
import { buildModel } from './model.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#e4e3df;padding:36px 12px 20px;min-height:100vh}
.doc{position:relative;width:var(--w);max-width:100%;margin:0 auto 36px;background:#fff;padding:var(--pad);font-size:10pt;
  box-shadow:0 1px 2px rgba(0,0,0,.08),0 18px 44px rgba(0,0,0,.16);overflow-wrap:anywhere;hyphens:manual}
.doc ul,.doc ol{list-style:none}
.doc table{width:100%;border-collapse:collapse}
.doc th{text-align:start;font-weight:inherit}
.doc dl,.doc dd{margin:0}
.doc h1,.doc h2{font-size:inherit;font-weight:inherit}
.m-meta{display:flex;flex-wrap:wrap}
.m-people{display:flex;flex-wrap:wrap}
.m-motion,.m-sig,.m-close,.m-table tr,.m-decs li,.m-acts li,.m-meta>div,.m-list li{break-inside:avoid}
.doc[dir=rtl] *{letter-spacing:0!important;text-transform:none!important;font-style:normal!important;font-variant:normal!important}
.doc[dir=rtl] *{font-variant-numeric:lining-nums!important}
.m-missing{color:#b3261e}
.m-ref,.m-owner,.m-due,.m-tag{white-space:nowrap}
.m-item>.m-item-h,.m-reg>h2,.m-people h2{break-after:avoid}
.m-disc p,.m-disc li{orphans:3;widows:3}
.m-disc ul li{position:relative;padding-inline-start:1.3em}
.m-disc ul li::before{content:"";position:absolute;inset-inline-start:.2em;top:.62em;width:.34em;height:.34em;border-radius:50%;background:currentColor;opacity:.7}
.m-disc p+p,.m-disc p+ul,.m-disc ul+p{margin-top:.55em}
.m-bar{display:flex;overflow:hidden}
.m-bar i{display:block;min-width:0}
.m-sigline{display:block}
.preview{display:flex;flex-direction:column;align-items:center;gap:14px;flex:none}
.preview figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.preview figcaption span{color:#5f6368;font-weight:400}
.previews{display:flex;flex-wrap:wrap;gap:36px;justify-content:center;align-items:flex-start}
.pv{overflow:hidden;box-shadow:0 1px 2px rgba(0,0,0,.08),0 14px 36px rgba(0,0,0,.14);background:#fff}
.pv .doc{zoom:var(--zoom);margin:0;box-shadow:none;width:var(--w);height:var(--h);overflow:hidden;max-width:none}
@media (max-width:820px){.doc{padding:7vw}}
@media print{
  html,body{background:none}
  body{padding:0;min-height:0}
  .doc{width:auto;max-width:none;margin:0;padding:0;box-shadow:none;overflow:visible}
}`;

const READY = `<script>(function(){var d=document.documentElement;function ok(){d.setAttribute('data-fit','ok');}if(document.fonts&&document.fonts.ready)document.fonts.ready.then(ok,ok);else ok();addEventListener('load',function(){if(document.fonts)document.fonts.ready.then(ok,ok);});})();</script>`;

const pickTheme = (id) => {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
};

const pickPaper = (id) => {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
};

/** Escape text for a CSS string: no quote, backslash, newline or angle bracket survives. */
export const cssStr = (s) => String(s ?? '').replace(/[\\"<>&\n\r\f{}]/g, (c) => `\\${c.charCodeAt(0).toString(16)} `);

const num = (v) => (Number.isFinite(Number(v)) ? Math.max(0, Math.floor(Number(v))) : 0);

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

const ROMAN = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
const roman = (n) => {
  let out = '';
  for (const [v, s] of ROMAN) while (n >= v) { out += s; n -= v; }
  return out;
};
const numeral = (n, kind) => (kind === 'roman' ? roman(n) : kind === 'padded' ? String(n).padStart(2, '0') : String(n));

/** Up to three initials. Joined scripts (Arabic, Hebrew) give one letter, so the letters never run together. */
const initials = (s) => {
  const ws = String(s).split(/\s+/).filter((w) => /^\p{L}/u.test(w));
  if (!ws.length) return '';
  if (/[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(ws[0])) return [...ws[0]][0];
  return ws.map((w) => [...w][0].toUpperCase()).slice(0, 3).join('');
};

const timeRange = (m) => (m.start ? `<bdi dir="ltr">${esc(m.start)}${m.end ? `–${esc(m.end)}` : ''}</bdi>` : '');

function person(p, L) {
  const role = p.roleKey ? L[p.roleKey] : p.role;
  return `<li><span class="m-pn" dir="auto">${esc(p.name)}</span>${role ? `<span class="m-pr" dir="auto">${esc(role)}</span>` : ''}</li>`;
}

function peopleList(cls, title, list, L) {
  if (!list.length) return '';
  return `<div class="m-list ${cls}"><h2>${esc(title)} <span class="m-count">${list.length}</span></h2><ul>${list.map((p) => person(p, L)).join('')}</ul></div>`;
}

function motion(m, L) {
  const nums = m.hasVotes
    ? `<span class="m-n m-for"><i>${esc(L.for)}</i><b>${num(m.for)}</b></span><span class="m-n m-against"><i>${esc(L.against)}</i><b>${num(m.against)}</b></span><span class="m-n m-abstain"><i>${esc(L.abstained)}</i><b>${num(m.abstain)}</b></span>`
    : m.result ? '' : `<span class="m-novote">${esc(L.noVote)}</span>`;
  const total = num(m.for) + num(m.against) + num(m.abstain);
  const bar = m.hasVotes && total
    ? `<span class="m-bar" aria-hidden="true"><i class="f" style="flex:${num(m.for)}"></i><i class="x" style="flex:${num(m.abstain)}"></i><i class="a" style="flex:${num(m.against)}"></i></span>`
    : '';
  const by = [
    m.mover ? `<span class="m-by"><i>${esc(L.proposedBy)}</i> <b dir="auto">${esc(m.mover)}</b></span>` : '',
    m.seconder ? `<span class="m-by"><i>${esc(L.secondedBy)}</i> <b dir="auto">${esc(m.seconder)}</b></span>` : '',
  ].join('');
  const result = m.result ? `<span class="m-result">${esc(L[m.result] || m.result)}</span>` : '';
  return `<div class="m-motion m-r-${esc(m.result || 'none')}">
<p class="m-motion-t"><span class="m-tag">${esc(L.motion)}</span><span class="m-motion-x" dir="auto">${esc(m.text)}</span></p>
${by ? `<p class="m-motion-by">${by}</p>` : ''}
<div class="m-vote">${result}${nums}${m.ref ? `<span class="m-ref">${esc(m.ref)}</span>` : ''}${bar}</div>
</div>`;
}

function who(a, L, lang) {
  const owner = a.owner ? `<b class="m-owner" dir="auto">${esc(a.owner)}</b>` : `<b class="m-owner m-missing">${esc(L.noOwner)}</b>`;
  const due = a.due ? `<span class="m-due">${esc(fmtDate(a.due, lang, 'short'))}</span>` : `<span class="m-due m-missing">${esc(L.noDue)}</span>`;
  return { owner, due };
}

function item(it, L, theme, lang) {
  const parts = [];
  if (it.discussion.trim()) parts.push(`<div class="m-disc">${notesToHtml(it.discussion)}</div>`);
  for (const m of it.motions) parts.push(motion(m, L));
  if (it.decisions.length) {
    parts.push(`<ul class="m-decs">${it.decisions.map((d) => `<li><span class="m-ref">${esc(d.ref)}</span><span class="m-tag">${esc(L.decision)}</span><span class="m-dec-t" dir="auto">${esc(d.text)}</span></li>`).join('')}</ul>`);
  }
  if (it.actions.length) {
    parts.push(`<ul class="m-acts">${it.actions.map((a) => {
      const w = who(a, L, lang);
      return `<li><span class="m-ref">${esc(a.ref)}</span><span class="m-tag">${esc(L.action)}</span><span class="m-act-t" dir="auto">${esc(a.task)}</span><span class="m-act-who">${w.owner}${w.due}</span></li>`;
    }).join('')}</ul>`);
  }
  return `<section class="m-item" id="item-${it.n}">
<h2 class="m-item-h"><span class="m-no">${esc(numeral(it.n, langDir(lang) === 'rtl' && theme.numerals === 'roman' ? 'decimal' : theme.numerals))}</span><span class="m-item-t" dir="auto">${esc(it.title)}</span></h2>
<div class="m-body">${parts.join('\n')}</div>
</section>`;
}

function voteCell(d, L) {
  if (!d.motion) return `<span class="m-result">${esc(L.agreed)}</span>`;
  const m = d.motion;
  const counts = m.hasVotes ? ` <span class="m-tally"><bdi dir="ltr">${num(m.for)} – ${num(m.against)} – ${num(m.abstain)}</bdi></span>` : '';
  return `<span class="m-result">${esc(L.carried)}</span>${counts}`;
}

function registers(m, L, lang) {
  const out = [];
  if (m.decisions.length) {
    out.push(`<section class="m-reg m-reg-dec"><h2>${esc(L.decisions)}</h2>
<table class="m-table"><thead><tr><th class="c-ref">${esc(L.ref)}</th><th class="c-item">${esc(L.item)}</th><th class="c-text">${esc(L.decision)}</th><th class="c-vote">${esc(L.vote)}</th></tr></thead><tbody>
${m.decisions.map((d) => `<tr><td class="c-ref"><span class="m-ref">${esc(d.ref)}</span></td><td class="c-item">${d.item}</td><td class="c-text" dir="auto">${esc(d.text)}</td><td class="c-vote">${voteCell(d, L)}</td></tr>`).join('\n')}
</tbody></table></section>`);
  }
  if (m.actions.length) {
    out.push(`<section class="m-reg m-reg-act"><h2>${esc(L.actions)}</h2>
<table class="m-table"><thead><tr><th class="c-ref">${esc(L.ref)}</th><th class="c-text">${esc(L.action)}</th><th class="c-owner">${esc(L.owner)}</th><th class="c-due">${esc(L.due)}</th><th class="c-item">${esc(L.item)}</th></tr></thead><tbody>
${m.actions.map((a) => {
    const w = who(a, L, lang);
    return `<tr><td class="c-ref"><span class="m-ref">${esc(a.ref)}</span></td><td class="c-text" dir="auto">${esc(a.task)}</td><td class="c-owner">${w.owner}</td><td class="c-due">${w.due}</td><td class="c-item">${a.item}</td></tr>`;
  }).join('\n')}
</tbody></table></section>`);
  }
  return out.join('\n');
}

function closing(m, L, lang) {
  const next = m.next && (m.next.date || m.next.start || m.next.venue)
    ? `<p class="m-next"><span class="m-k">${esc(L.nextMeeting)}</span><span class="m-v">${[m.next.date ? esc(fmtDate(m.next.date, lang, 'long')) : '', m.next.start ? `<bdi dir="ltr">${esc(m.next.start)}</bdi>` : '', m.next.venue ? `<span dir="auto">${esc(m.next.venue)}</span>` : ''].filter(Boolean).join('<span class="m-dot"> · </span>')}</span></p>`
    : '';
  const closed = m.end ? `<p class="m-closed">${esc(L.closed)} <bdi dir="ltr">${esc(m.end)}</bdi>.</p>` : '';
  const sig = (role, name) => `<div class="m-sig"><span class="m-sigline"></span><b class="m-signame" dir="auto">${esc(name || '')}</b><span class="m-sigrole">${esc(L[role])}</span><span class="m-datebox"><i>${esc(L.signedOn)}</i><span class="m-sigline"></span></span></div>`;
  return `<section class="m-close">
${closed}${next}
<div class="m-sign"><p class="m-sign-h">${esc(L.signoff)}</p><div class="m-sigs">${sig('chair', m.chair)}${sig('secretary', m.secretary)}</div></div>
</section>`;
}

/** One document of minutes. */
function minutes(doc, theme, paper) {
  const m = buildModel(doc);
  const L = labelsFor(m.lang, doc.labels);
  const lang = m.lang;
  const meta = [
    [L.date, esc(fmtDate(m.date, lang, 'long'))],
    [L.time, timeRange(m)],
    [L.venue, m.venue ? `<span dir="auto">${esc(m.venue)}</span>` : ''],
    [L.chair, m.chair ? `<span dir="auto">${esc(m.chair)}</span>` : ''],
    [L.secretary, m.secretary ? `<span dir="auto">${esc(m.secretary)}</span>` : ''],
  ].filter(([, v]) => v);
  const quorum = m.quorum ? `<p class="m-quorum"><span class="m-k">${esc(L.quorum)}</span> <bdi>${num(m.quorum)}</bdi> · ${m.present.length >= num(m.quorum) ? esc(L.quorumMet) : esc(L.quorumNotMet)} (<bdi>${m.present.length}</bdi> ${esc(L.quorumPresent)})</p>` : '';
  const status = m.status ? `<p class="m-status m-status-${esc(m.status)}">${esc(m.status === 'approved' ? L.approved : L.draft)}</p>` : '';
  return `<article class="doc theme-${theme.id}" lang="${esc(lang)}" dir="${langDir(lang)}" style="--w:${paper.w}mm;--h:${paper.h}mm;--pad:${paper.margin}">
<header class="m-head">
${theme.monogram && m.organisation ? `<span class="m-mono" aria-hidden="true">${esc(initials(m.organisation))}</span>` : ''}
${m.organisation ? `<p class="m-org" dir="auto">${esc(m.organisation)}</p>` : ''}
<h1 class="m-title"><span class="m-word">${esc(L.minutes)}</span><span class="m-meeting" dir="auto">${esc(m.meeting)}</span></h1>
${status}
<dl class="m-meta">${meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>
</header>
<section class="m-people">
${peopleList('m-present', L.present, m.present, L)}${peopleList('m-apol', L.apologies, m.apologies, L)}${peopleList('m-also', L.alsoPresent, m.also, L)}
${quorum}
</section>
<div class="m-items">
${m.items.map((it) => item(it, L, theme, lang)).join('\n')}
</div>
${registers(m, L, lang)}
${closing(m, L, lang)}
</article>`;
}

function pageCss(doc, theme, paper) {
  const m = buildModel(doc);
  const L = labelsFor(m.lang, doc.labels);
  const left = cssStr([m.organisation, m.meeting].filter(Boolean).join(' · '));
  const p = { left, page: cssStr(L.page), of: cssStr(L.of) };
  return `@page{size:${paper.w}mm ${paper.h}mm;margin:${paper.margin}}\n${theme.pageCss ? theme.pageCss(p) : ''}`;
}

function shell({ doc, themes, css, body, webfonts }) {
  const lang = doc.lang || 'en';
  const L = labelsFor(lang, doc.labels);
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(L.minutes)} · ${esc(doc.meeting)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
${css}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
${body}
${READY}
</body>
</html>
`;
}

/** Render one print-ready set of minutes. Options override the document's theme and paper. */
export function renderMinutes(doc, { theme, paper, webfonts = true } = {}) {
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  return shell({ doc, themes: [t], css: pageCss(doc, t, p), body: minutes(doc, t, p), webfonts });
}

/** Render the first page of the same minutes in several themes side by side. */
export function renderPreview(doc, { themes = THEME_IDS, paper, webfonts = true } = {}) {
  const list = themes.map(pickTheme);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const zoom = 0.42;
  const body = `<div class="previews">\n${list
    .map((t) => `<figure class="preview"><div class="pv" style="width:${(p.w * zoom).toFixed(1)}mm;height:${(p.h * zoom).toFixed(1)}mm;--zoom:${zoom};--w:${p.w}mm;--h:${p.h}mm">${minutes(doc, t, p)}</div><figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n')}\n</div>`;
  return shell({ doc, themes: list, css: `@page{size:${PAPERS[DEFAULT_PAPER].w}mm ${PAPERS[DEFAULT_PAPER].h}mm;margin:10mm}`, body, webfonts });
}
