// A small YAML reader for minutes files. Zero dependencies.
// Supported: nested mappings and sequences, plain, "double" and 'single' quoted
// text, numbers, true/false/null, inline [lists] and {maps}, block text (| and >),
// and # comments. Not supported: anchors, aliases, tags, multi-line plain text,
// tabs for indentation. Each error names its line and says how to fix it.

export class YamlError extends Error {}

const fail = (line, msg) => {
  throw new YamlError(`line ${line}: ${msg}`);
};

/** Remove a trailing # comment, aware of quotes. */
function stripComment(s) {
  let q = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q === '"') {
      if (c === '\\') i++;
      else if (c === '"') q = null;
    } else if (q === "'") {
      if (c === "'") {
        if (s[i + 1] === "'") i++;
        else q = null;
      }
    } else if (c === '"' || c === "'") {
      if (i === 0 || /[\s[{,:]/.test(s[i - 1])) q = c;
    } else if (c === '#' && (i === 0 || /\s/.test(s[i - 1]))) {
      return s.slice(0, i).trimEnd();
    }
  }
  return s.trimEnd();
}

const ESCAPES = { n: '\n', t: '\t', r: '\r', '0': '\0', '"': '"', '\\': '\\', '/': '/', ' ': ' ' };

/** Read a quoted string starting at s[0]. Returns [value, indexAfterClosingQuote]. */
function readQuoted(s, line) {
  const q = s[0];
  let out = '';
  for (let i = 1; i < s.length; i++) {
    const c = s[i];
    if (q === '"' && c === '\\') {
      const n = s[++i];
      if (n === 'u') {
        const hex = s.slice(i + 1, i + 5);
        if (!/^[0-9a-fA-F]{4}$/.test(hex)) fail(line, 'bad \\u escape in a quoted string');
        out += String.fromCharCode(parseInt(hex, 16));
        i += 4;
      } else if (n in ESCAPES) out += ESCAPES[n];
      else fail(line, `unknown escape \\${n ?? ''} in a quoted string`);
    } else if (q === "'" && c === "'") {
      if (s[i + 1] === "'") {
        out += "'";
        i++;
      } else return [out, i + 1];
    } else if (q === '"' && c === '"') return [out, i + 1];
    else out += c;
  }
  return fail(line, `a quoted string is not closed. Close it on the same line, or use a "|" block for long text`);
}

const NUMBER = /^-?(0|[1-9]\d*)(\.\d+)?$/;

function plain(text, line) {
  const t = text.trim();
  if (t === '' || t === '~' || t === 'null') return null;
  if (t === 'true') return true;
  if (t === 'false') return false;
  if (NUMBER.test(t)) return Number(t);
  if (/^[&*!%@`]/.test(t)) fail(line, `"${t[0]}" at the start of text is not supported (anchors, aliases and tags). Put the text in quotes`);
  return t;
}

/** Parse an inline value: "text", 'text', [a, b], {k: v} or plain text. */
function scalar(text, line) {
  const s = stripComment(text).trim();
  if (s[0] === '"' || s[0] === "'") {
    const [v, end] = readQuoted(s, line);
    if (s.slice(end).trim() !== '') fail(line, `unexpected text after the closing quote: ${s.slice(end).trim().slice(0, 30)}`);
    return v;
  }
  if (s[0] === '[' || s[0] === '{') {
    const [v, end] = flow(s, 0, line);
    if (s.slice(end).trim() !== '') fail(line, `unexpected text after the closing bracket: ${s.slice(end).trim().slice(0, 30)}`);
    return v;
  }
  return plain(s, line);
}

function skipWs(s, i) {
  while (i < s.length && /\s/.test(s[i])) i++;
  return i;
}

/** Parse a flow value at s[i]. Returns [value, nextIndex]. */
function flow(s, i, line) {
  i = skipWs(s, i);
  if (s[i] === '[') {
    const list = [];
    i = skipWs(s, i + 1);
    while (s[i] !== ']') {
      if (i >= s.length) fail(line, 'a [list] is not closed');
      const [v, next] = flow(s, i, line);
      list.push(v);
      i = skipWs(s, next);
      if (s[i] === ',') i = skipWs(s, i + 1);
      else if (i >= s.length) fail(line, 'a [list] is not closed');
      else if (s[i] !== ']') fail(line, 'in a [list], separate items with commas');
    }
    return [list, i + 1];
  }
  if (s[i] === '{') {
    const map = {};
    i = skipWs(s, i + 1);
    while (s[i] !== '}') {
      if (i >= s.length) fail(line, 'a {map} is not closed');
      let key;
      if (s[i] === '"' || s[i] === "'") {
        const [k, next] = readQuoted(s.slice(i), line);
        key = k;
        i += next;
      } else {
        const m = /^[^:,{}[\]]+/.exec(s.slice(i));
        if (!m) fail(line, 'a {map} entry needs a key');
        key = m[0].trim();
        i += m[0].length;
      }
      i = skipWs(s, i);
      if (s[i] !== ':') fail(line, `in a {map}, "${key}" needs a colon and a value`);
      const [v, next] = flow(s, i + 1, line);
      map[key] = v;
      i = skipWs(s, next);
      if (s[i] === ',') i = skipWs(s, i + 1);
      else if (i >= s.length) fail(line, 'a {map} is not closed');
      else if (s[i] !== '}') fail(line, 'in a {map}, separate entries with commas');
    }
    return [map, i + 1];
  }
  if (s[i] === '"' || s[i] === "'") {
    const [v, next] = readQuoted(s.slice(i), line);
    return [v, i + next];
  }
  const m = /^[^,\]}]*/.exec(s.slice(i));
  return [plain(m[0], line), i + m[0].length];
}

/** Split "key: rest" (key may be quoted). Null when the text is not a mapping entry. */
function splitKey(text, line) {
  if (text[0] === '"' || text[0] === "'") {
    const [key, end] = readQuoted(text, line);
    const rest = text.slice(end).trimStart();
    return rest[0] === ':' && (rest.length === 1 || /\s/.test(rest[1])) ? { key, rest: rest.slice(1).trim() } : null;
  }
  if (text[0] === '[' || text[0] === '{') return null;
  const m = /^([^:#]+?):(?:\s+(.*))?$/.exec(text);
  if (!m) return null;
  return { key: m[1].trim(), rest: (m[2] || '').trim() };
}

const isSeqStart = (text) => text === '-' || text.startsWith('- ');

/** Read YAML text into a plain object. */
export function parseYaml(source) {
  const raw = String(source).replace(/\r\n?/g, '\n').split('\n');
  const lines = raw.map((text, i) => {
    if (/^\s*\t/.test(text)) fail(i + 1, 'tabs are not allowed for indentation; use spaces');
    const indent = text.length - text.trimStart().length;
    return { indent, text: text.slice(indent), no: i + 1 };
  });
  let pos = 0;

  const sig = (i) => !(lines[i].text.trim() === '' || lines[i].text.startsWith('#'));
  /** Move to the next line that holds content; return its index, or -1. */
  const peek = () => {
    while (pos < lines.length && !sig(pos)) pos++;
    return pos < lines.length ? pos : -1;
  };

  function blockScalar(head, parentIndent, line) {
    const m = /^([|>])([+-]?)(?:\s*#.*)?$/.exec(head.trim());
    if (!m) fail(line, `block text starts with "|" or ">" and nothing else on the line, not "${head.trim().slice(0, 12)}"`);
    const [, kind, chomp] = m;
    const body = [];
    let blockIndent = -1;
    while (pos < lines.length) {
      const l = lines[pos];
      if (l.text.trim() === '') {
        body.push('');
        pos++;
        continue;
      }
      if (l.indent <= parentIndent) break;
      if (blockIndent === -1) blockIndent = l.indent;
      if (l.indent < blockIndent) break;
      body.push(' '.repeat(l.indent - blockIndent) + l.text);
      pos++;
    }
    while (body.length && body[body.length - 1] === '') {
      body.pop();
      // The blank lines belong to the next block unless the text keeps them.
      if (chomp !== '+') continue;
    }
    let text;
    if (kind === '|') text = body.join('\n');
    else {
      // Folded: a single newline becomes a space; a blank line becomes a newline.
      text = '';
      for (let i = 0; i < body.length; i++) {
        if (body[i] === '') text += '\n';
        else {
          const prev = body[i - 1];
          if (i > 0 && prev !== '' && !/^\s/.test(body[i]) && !/^\s/.test(prev)) text += ' ';
          else if (i > 0 && prev !== '') text += '\n';
          text += body[i];
        }
      }
    }
    return chomp === '-' ? text : text + '\n';
  }

  function value(rest, indent, line) {
    if (rest === '' || rest.startsWith('#')) {
      const i = peek();
      if (i === -1) return null;
      const next = lines[i];
      if (next.indent > indent) return block(next.indent);
      if (next.indent === indent && isSeqStart(next.text)) return sequence(indent);
      return null;
    }
    if (rest[0] === '|' || rest[0] === '>') return blockScalar(rest, indent, line);
    return scalar(rest, line);
  }

  function mapping(indent) {
    const out = {};
    for (;;) {
      const i = peek();
      if (i === -1) break;
      const l = lines[i];
      if (l.indent < indent) break;
      if (l.indent > indent) fail(l.no, `unexpected indentation (${l.indent} spaces; expected ${indent})`);
      if (isSeqStart(l.text)) break;
      const kv = splitKey(stripComment(l.text), l.no);
      if (!kv) fail(l.no, `expected "key: value", found "${l.text.slice(0, 40)}". Quote text that holds a colon`);
      if (Object.prototype.hasOwnProperty.call(out, kv.key)) fail(l.no, `the key "${kv.key}" appears twice`);
      pos = i + 1;
      const v = value(kv.rest, indent, l.no);
      Object.defineProperty(out, kv.key, { value: v, enumerable: true, writable: true, configurable: true });
    }
    return out;
  }

  function sequence(indent) {
    const out = [];
    for (;;) {
      const i = peek();
      if (i === -1) break;
      const l = lines[i];
      if (l.indent < indent) break;
      if (l.indent > indent) fail(l.no, `unexpected indentation (${l.indent} spaces; expected ${indent})`);
      if (!isSeqStart(l.text)) break;
      const afterDash = l.text.slice(1);
      const rest = afterDash.trimStart();
      const offset = 1 + (afterDash.length - rest.length);
      if (rest === '' || rest.startsWith('#')) {
        pos = i + 1;
        const j = peek();
        out.push(j !== -1 && lines[j].indent > indent ? block(lines[j].indent) : null);
      } else if (isSeqStart(rest) || splitKey(stripComment(rest), l.no)) {
        // "- key: value" or "- - item": treat the text after the dash as a line indented to its column.
        lines[i] = { indent: indent + offset, text: rest, no: l.no };
        out.push(block(indent + offset));
      } else {
        pos = i + 1;
        out.push(rest[0] === '|' || rest[0] === '>' ? blockScalar(rest, indent, l.no) : scalar(rest, l.no));
      }
    }
    return out;
  }

  function block(indent) {
    const i = peek();
    if (i === -1) return null;
    return isSeqStart(lines[i].text) ? sequence(indent) : mapping(indent);
  }

  const first = peek();
  if (first === -1) return {};
  const result = block(lines[first].indent);
  const rest = peek();
  if (rest !== -1) fail(lines[rest].no, `unexpected text "${lines[rest].text.slice(0, 40)}"`);
  return result;
}

/**
 * Load a minutes file: JSON, YAML, or Markdown with YAML front matter.
 * Returns { doc, notes } where notes lists things the engine ignored.
 */
export function loadMinutes(text, file = 'the file') {
  const t = String(text).replace(/^﻿/, '');
  const notes = [];
  const trimmed = t.trimStart();
  if (trimmed[0] === '{') {
    try {
      return { doc: JSON.parse(trimmed), notes };
    } catch (e) {
      throw new Error(`${file} is not valid JSON: ${e.message}`);
    }
  }
  let yamlText = t;
  const rows = t.replace(/\r\n?/g, '\n').split('\n');
  const firstRow = rows.findIndex((r) => r.trim() !== '');
  if (firstRow !== -1 && rows[firstRow].trim() === '---') {
    let end = rows.findIndex((r, i) => i > firstRow && (r.trim() === '---' || r.trim() === '...'));
    if (end === -1) end = rows.length;
    else if (rows.slice(end + 1).some((r) => r.trim() !== '')) {
      notes.push('the text after the closing "---" is ignored; put everything in the front matter');
    }
    // Pad with blank lines so an error names the line of the file, not of the front matter.
    yamlText = '\n'.repeat(firstRow + 1) + rows.slice(firstRow + 1, end).join('\n');
  }
  try {
    return { doc: parseYaml(yamlText), notes };
  } catch (e) {
    if (e instanceof YamlError) throw new Error(`${file}: ${e.message}`);
    throw e;
  }
}
