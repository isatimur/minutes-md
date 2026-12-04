// Validate a minutes document. Zero dependencies: this mirrors
// schema/minutes-md.schema.json, and test/engine.test.mjs keeps the two in step.
// Errors block rendering. Warnings flag gaps a secretary would want to close:
// an action without an owner or a date, a motion nobody seconded, a quorum not met.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS } from './papers.mjs';
import { LABEL_KEYS } from './labels.mjs';
import { charCount, isIsoDate, isTime } from './text.mjs';
import { personOf, knownPerson, sameName, motionResult, voteTotal } from './model.mjs';

export const LIMITS = {
  meeting: 120,
  organisation: 80,
  venue: 120,
  chair: 80,
  secretary: 80,
};
export const ITEM_LIMITS = { title: 120, discussion: 4000 };
export const LINE_LIMITS = { decision: 400, task: 300, owner: 80, motion: 400, mover: 80, seconder: 80, name: 80, role: 60, label: 80 };
export const MAX = { items: 40, perItem: 20, people: 60 };
export const REQUIRED = ['meeting', 'date', 'items'];
export const TOP_FIELDS = [
  '$schema', 'meeting', 'organisation', 'date', 'start', 'end', 'venue', 'chair', 'secretary',
  'attendees', 'apologies', 'also_present', 'quorum', 'status', 'items', 'next_meeting',
  'theme', 'paper', 'lang', 'labels',
];
export const ITEM_FIELDS = ['title', 'discussion', 'decisions', 'actions', 'motions'];
export const ACTION_FIELDS = ['task', 'owner', 'due'];
export const MOTION_FIELDS = ['motion', 'mover', 'seconder', 'for', 'against', 'abstain', 'result'];
export const NEXT_FIELDS = ['date', 'start', 'venue'];
export const RESULTS = ['carried', 'lost', 'tied', 'withdrawn', 'deferred'];
export const STATUSES = ['draft', 'approved'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const isCount = (v) => Number.isInteger(v) && v >= 0 && v <= 100000;

/** Check a document. Returns { errors, warnings }. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  const err = (m) => errors.push(m);
  const warn = (m) => warnings.push(m);
  if (!isObj(doc)) return { errors: ['the file must hold one object of meeting details (meeting, date, items, ...)'], warnings };

  for (const key of Object.keys(doc)) {
    if (!TOP_FIELDS.includes(key)) err(`unknown field "${key}" (allowed: ${TOP_FIELDS.slice(1).join(', ')})`);
  }
  const text = (obj, key, where, max, { required = false } = {}) => {
    const v = obj[key];
    if (v === undefined || v === null) {
      if (required) err(`${where}"${key}" is required`);
      return;
    }
    if (typeof v !== 'string') return err(`${where}"${key}" must be text`);
    if (required && v.trim() === '') return err(`${where}"${key}" is required and must not be empty`);
    if (max && charCount(v) > max) err(`${where}"${key}" has ${charCount(v)} characters; the limit is ${max}`);
  };

  for (const [key, max] of Object.entries(LIMITS)) text(doc, key, '', max, { required: key === 'meeting' });
  for (const key of ['$schema', 'theme', 'paper', 'lang']) text(doc, key, '');
  if (doc.date === undefined || doc.date === null) err('"date" is required (write it as YYYY-MM-DD)');
  else if (!isIsoDate(doc.date)) err(`"date" is "${doc.date}"; write a real date as YYYY-MM-DD, for example 2026-03-12`);
  for (const key of ['start', 'end']) {
    if (doc[key] !== undefined && !isTime(doc[key])) err(`"${key}" is "${doc[key]}"; write a 24-hour time as HH:MM, for example 19:30 (quote it in YAML)`);
  }
  if (isTime(doc.start) && isTime(doc.end) && doc.end < doc.start) warn(`"end" ${doc.end} is before "start" ${doc.start}`);
  if (doc.theme !== undefined && typeof doc.theme === 'string' && !THEME_IDS.includes(doc.theme)) err(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (doc.paper !== undefined && typeof doc.paper === 'string' && !PAPER_IDS.includes(doc.paper)) err(`"paper" is "${doc.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  if (typeof doc.lang === 'string' && !LANG.test(doc.lang)) err(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-BR" or "ar"`);
  if (doc.status !== undefined && !STATUSES.includes(doc.status)) err(`"status" is "${doc.status}"; use ${STATUSES.join(' or ')}`);
  if (doc.quorum !== undefined && !(Number.isInteger(doc.quorum) && doc.quorum >= 1 && doc.quorum <= 1000)) err('"quorum" must be a whole number of members, 1 or more');
  if (doc.labels !== undefined) {
    if (!isObj(doc.labels)) err('"labels" must be a map such as { present: "Here" }');
    else {
      for (const [k, v] of Object.entries(doc.labels)) {
        if (!LABEL_KEYS.includes(k)) err(`labels: unknown label "${k}" (allowed: ${LABEL_KEYS.join(', ')})`);
        else if (typeof v !== 'string') err(`labels.${k} must be text`);
        else if (charCount(v) > LINE_LIMITS.label) err(`labels.${k} has ${charCount(v)} characters; the limit is ${LINE_LIMITS.label}`);
      }
    }
  }

  // People lists.
  const people = (key) => {
    const list = doc[key];
    if (list === undefined) return [];
    if (!Array.isArray(list)) {
      err(`"${key}" must be a list of names`);
      return [];
    }
    if (list.length > MAX.people) err(`"${key}" has ${list.length} people; the limit is ${MAX.people}`);
    const out = [];
    list.forEach((entry, i) => {
      const where = `${key} #${i + 1}: `;
      if (typeof entry === 'string') {
        if (entry.trim() === '') err(`${where}the name is empty`);
        else if (charCount(entry) > LINE_LIMITS.name) err(`${where}the name is longer than ${LINE_LIMITS.name} characters`);
      } else if (isObj(entry)) {
        for (const k of Object.keys(entry)) if (!['name', 'role'].includes(k)) err(`${where}unknown field "${k}" (allowed: name, role)`);
        text(entry, 'name', where, LINE_LIMITS.name, { required: true });
        text(entry, 'role', where, LINE_LIMITS.role);
      } else err(`${where}use a name, or a map with name and role`);
      out.push(personOf(entry));
    });
    return out;
  };
  const attendees = people('attendees');
  const apologies = people('apologies');
  const also = people('also_present');
  const everyone = [...attendees, ...apologies, ...also];
  for (const a of attendees) {
    if (apologies.some((b) => sameName(a.name, b.name) && a.name && b.name)) warn(`"${a.name}" is in both attendees and apologies`);
  }
  if (!attendees.length) warn('no attendees are listed, so votes and owners cannot be checked');
  if (doc.quorum && attendees.length && attendees.length < doc.quorum) warn(`the quorum is ${doc.quorum} but ${attendees.length} ${attendees.length === 1 ? 'person was' : 'people were'} present`);
  for (const role of ['chair', 'secretary']) {
    if (typeof doc[role] === 'string' && doc[role].trim() && attendees.length && !knownPerson(doc[role], [...attendees, ...also])) {
      warn(`the ${role} "${doc[role]}" is not in the attendees list`);
    }
  }
  if (!doc.chair) warn('no chair is named, so the signature block has no name');

  // Next meeting.
  if (doc.next_meeting !== undefined) {
    const n = doc.next_meeting;
    if (!isObj(n)) err('"next_meeting" must be a map with date, start and venue');
    else {
      for (const k of Object.keys(n)) if (!NEXT_FIELDS.includes(k)) err(`next_meeting: unknown field "${k}" (allowed: ${NEXT_FIELDS.join(', ')})`);
      if (n.date !== undefined && !isIsoDate(n.date)) err(`next_meeting: "date" is "${n.date}"; write it as YYYY-MM-DD`);
      if (n.start !== undefined && !isTime(n.start)) err(`next_meeting: "start" is "${n.start}"; write it as HH:MM`);
      text(n, 'venue', 'next_meeting: ', LIMITS.venue);
      if (isIsoDate(n.date) && isIsoDate(doc.date) && n.date <= doc.date) warn(`next_meeting: the date ${n.date} is not after this meeting (${doc.date})`);
    }
  }

  // Items.
  if (doc.items === undefined) err('"items" is required: a list with at least one item, each with a title');
  else {
    if (!Array.isArray(doc.items) || doc.items.length === 0) err('"items" must be a list with at least one item');
    else {
      if (doc.items.length > MAX.items) err(`"items" has ${doc.items.length} entries; the limit is ${MAX.items}`);
      doc.items.forEach((it, i) => {
        const at = `item ${i + 1}: `;
        if (!isObj(it)) return err(`${at}each item must be a map with a title`);
        for (const k of Object.keys(it)) if (!ITEM_FIELDS.includes(k)) err(`${at}unknown field "${k}" (allowed: ${ITEM_FIELDS.join(', ')})`);
        text(it, 'title', at, ITEM_LIMITS.title, { required: true });
        text(it, 'discussion', at, ITEM_LIMITS.discussion);
        const list = (key, each) => {
          if (it[key] === undefined) return;
          if (!Array.isArray(it[key])) return err(`${at}"${key}" must be a list`);
          if (it[key].length > MAX.perItem) err(`${at}"${key}" has ${it[key].length} entries; the limit is ${MAX.perItem}`);
          it[key].forEach(each);
        };
        list('decisions', (d, j) => {
          if (typeof d !== 'string' || d.trim() === '') err(`${at}decision ${j + 1} must be text`);
          else if (charCount(d) > LINE_LIMITS.decision) err(`${at}decision ${j + 1} has ${charCount(d)} characters; the limit is ${LINE_LIMITS.decision}`);
        });
        list('actions', (x, j) => {
          const w = `${at}action ${j + 1}: `;
          if (!isObj(x)) return err(`${w}use a map with task, owner and due`);
          for (const k of Object.keys(x)) if (!ACTION_FIELDS.includes(k)) err(`${w}unknown field "${k}" (allowed: ${ACTION_FIELDS.join(', ')})`);
          text(x, 'task', w, LINE_LIMITS.task, { required: true });
          text(x, 'owner', w, LINE_LIMITS.owner);
          const label = typeof x.task === 'string' ? ` ("${x.task.slice(0, 40)}")` : '';
          if (x.due !== undefined && x.due !== null && !isIsoDate(x.due)) err(`${w}"due" is "${x.due}"; write a real date as YYYY-MM-DD`);
          if (typeof x.owner !== 'string' || !x.owner.trim()) warn(`${at}action ${j + 1}${label} has no owner`);
          else if (everyone.length && !knownPerson(x.owner, everyone)) warn(`${at}action ${j + 1}${label}: the owner "${x.owner}" is not on the attendee list`);
          if (x.due === undefined || x.due === null) warn(`${at}action ${j + 1}${label} has no due date`);
          else if (isIsoDate(x.due) && isIsoDate(doc.date) && x.due < doc.date) warn(`${at}action ${j + 1}${label} is due ${x.due}, before the meeting (${doc.date})`);
        });
        list('motions', (m, j) => {
          const w = `${at}motion ${j + 1}: `;
          if (!isObj(m)) return err(`${w}use a map with motion, mover, seconder and the vote counts`);
          for (const k of Object.keys(m)) if (!MOTION_FIELDS.includes(k)) err(`${w}unknown field "${k}" (allowed: ${MOTION_FIELDS.join(', ')})`);
          text(m, 'motion', w, LINE_LIMITS.motion, { required: true });
          text(m, 'mover', w, LINE_LIMITS.mover);
          text(m, 'seconder', w, LINE_LIMITS.seconder);
          let countsOk = true;
          for (const k of ['for', 'against', 'abstain']) {
            if (m[k] !== undefined && !isCount(m[k])) {
              err(`${w}"${k}" must be a whole number, 0 or more`);
              countsOk = false;
            }
          }
          if (m.result !== undefined && !RESULTS.includes(m.result)) err(`${w}"result" is "${m.result}"; use one of: ${RESULTS.join(', ')}`);
          const total = voteTotal(m);
          if (countsOk && attendees.length && total > attendees.length) {
            err(`${w}${total} votes are recorded (for ${m.for ?? 0}, against ${m.against ?? 0}, abstained ${m.abstain ?? 0}) but only ${attendees.length} people were present`);
          }
          if (countsOk && m.result && ['carried', 'lost'].includes(m.result)) {
            const f = m.for ?? 0;
            const a = m.against ?? 0;
            const worked = f > a ? 'carried' : f < a ? 'lost' : 'tied';
            if ((m.for !== undefined || m.against !== undefined) && worked !== m.result && worked !== 'tied') err(`${w}the result says ${m.result} but the votes say ${worked} (${f} for, ${a} against)`);
          }
          if (m.for === undefined && m.against === undefined && !m.result) warn(`${at}motion ${j + 1} has no vote counts and no result`);
          if (!m.mover) warn(`${at}motion ${j + 1} has no mover`);
          if (!m.seconder && motionResult(m) === 'carried') warn(`${at}motion ${j + 1} has no seconder`);
          if (m.mover && m.seconder && sameName(m.mover, m.seconder)) warn(`${at}motion ${j + 1}: the mover and the seconder are the same person (${m.mover})`);
          for (const k of ['mover', 'seconder']) {
            if (typeof m[k] === 'string' && m[k].trim() && attendees.length && !knownPerson(m[k], [...attendees, ...also])) warn(`${at}motion ${j + 1}: the ${k} "${m[k]}" is not on the attendee list`);
          }
        });
      });
    }
  }
  return { errors, warnings };
}
