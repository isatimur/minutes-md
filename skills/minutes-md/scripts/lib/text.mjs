// Text helpers: HTML escaping, text direction, and notes to HTML.
// Every piece of user text goes through esc() before it reaches the page.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape a value for HTML text and attribute positions. */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
}

const RTL_CHAR = /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Adlam}]/u;
const LETTER = /\p{L}/u;

/** Direction of the first strong letter: 'rtl', 'ltr', or 'auto' when there is none. */
export function textDir(text) {
  for (const ch of String(text ?? '')) {
    if (RTL_CHAR.test(ch)) return 'rtl';
    if (LETTER.test(ch)) return 'ltr';
  }
  return 'auto';
}

const RTL_LANGS = new Set(['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'ug', 'yi', 'dv', 'ckb']);

/** Page direction for a BCP 47 language tag. */
export function langDir(lang) {
  return RTL_LANGS.has(String(lang ?? '').toLowerCase().split('-')[0]) ? 'rtl' : 'ltr';
}

const BULLET = /^[-*•]\s+/;

/**
 * Turn rough notes into safe HTML.
 * A blank line starts a new paragraph. A block where every line starts with
 * "- " becomes a list. A single newline inside a paragraph becomes <br>.
 */
export function notesToHtml(notes) {
  const blocks = String(notes ?? '').replace(/\r\n?/g, '\n').trim().split(/\n[ \t]*\n/);
  const out = [];
  for (const block of blocks) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) continue;
    if (lines.every((l) => BULLET.test(l))) {
      out.push(`<ul>${lines.map((l) => `<li dir="auto">${esc(l.replace(BULLET, ''))}</li>`).join('')}</ul>`);
    } else {
      out.push(`<p dir="auto">${lines.map(esc).join('<br>')}</p>`);
    }
  }
  return out.join('\n');
}

/** True for a real calendar date written YYYY-MM-DD. */
export function isIsoDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/** True for a 24-hour time written HH:MM. */
export const isTime = (value) => typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

/** Format an ISO date for a language: style "long" (Thursday 12 March 2026) or "short" (12 Mar 2026). */
export function fmtDate(iso, lang = 'en', style = 'long') {
  if (!isIsoDate(iso)) return String(iso ?? '');
  const opts = style === 'long'
    ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
    : { day: 'numeric', month: 'short', year: 'numeric' };
  const date = new Date(`${iso}T00:00:00Z`);
  // Day before month for plain "en", the way most minutes outside the US are written.
  const base = String(lang).toLowerCase() === 'en' ? 'en-GB' : lang;
  for (const loc of [`${base}-u-ca-gregory-nu-latn`, 'en-GB']) {
    try {
      return new Intl.DateTimeFormat(loc, { ...opts, timeZone: 'UTC' }).format(date);
    } catch {
      /* try the next locale */
    }
  }
  return iso;
}

/** Length in characters (code points), the way JSON Schema maxLength counts. */
export function charCount(text) {
  return [...String(text ?? '')].length;
}
