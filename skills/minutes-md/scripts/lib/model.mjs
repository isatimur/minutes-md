// Turn a minutes document into the model the renderer and the `actions`
// command share: numbered items, a decisions register and an action list.
// buildModel expects a document that passed validate().

import { langDir } from './text.mjs';

/** A person entry is "Name" or { name, role }. */
export function personOf(entry) {
  if (entry && typeof entry === 'object') return { name: String(entry.name ?? '').trim(), role: String(entry.role ?? '').trim() };
  return { name: String(entry ?? '').trim(), role: '' };
}

const words = (s) => String(s ?? '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').split(' ').filter(Boolean);

/** Loose match: "Priya" matches "Priya Nair"; "Treasurer" matches a person whose role is Treasurer. */
export function sameName(a, b) {
  const x = words(a);
  const y = words(b);
  if (!x.length || !y.length) return false;
  const [short, long] = x.length <= y.length ? [x, y] : [y, x];
  return short.every((w) => long.includes(w));
}

/** Does this name (or role) match anyone in the list? */
export function knownPerson(name, people) {
  return people.some((p) => sameName(name, p.name) || (p.role && sameName(name, p.role)));
}

const sum = (m) => (m.for ?? 0) + (m.against ?? 0) + (m.abstain ?? 0);

/** The result of a motion: the stated one, or worked out from the counts. */
export function motionResult(m) {
  if (m.result) return m.result;
  if (m.for === undefined && m.against === undefined) return null;
  const f = m.for ?? 0;
  const a = m.against ?? 0;
  return f > a ? 'carried' : f < a ? 'lost' : 'tied';
}

export function buildModel(doc) {
  const lang = doc.lang || 'en';
  const present = (doc.attendees || []).map(personOf);
  const roleFor = (p) => {
    if (p.role) return p;
    if (doc.chair && sameName(p.name, doc.chair)) return { ...p, roleKey: 'chair' };
    if (doc.secretary && sameName(p.name, doc.secretary)) return { ...p, roleKey: 'secretary' };
    return p;
  };

  let d = 0;
  let a = 0;
  const decisions = [];
  const actions = [];
  const items = (doc.items || []).map((it, i) => {
    const n = i + 1;
    const motions = (it.motions || []).map((m) => {
      const mm = {
        text: m.motion,
        mover: m.mover || '',
        seconder: m.seconder || '',
        for: m.for,
        against: m.against,
        abstain: m.abstain,
        hasVotes: m.for !== undefined || m.against !== undefined || m.abstain !== undefined,
        result: motionResult(m),
        ref: null,
      };
      if (mm.result === 'carried') {
        mm.ref = `D${++d}`;
        decisions.push({ ref: mm.ref, item: n, text: mm.text, motion: mm });
      }
      return mm;
    });
    const decs = (it.decisions || []).map((text) => {
      const dec = { ref: `D${++d}`, text };
      decisions.push({ ref: dec.ref, item: n, text, motion: null });
      return dec;
    });
    const acts = (it.actions || []).map((x) => {
      const act = { ref: `A${++a}`, task: x.task, owner: x.owner || '', due: x.due || '', item: n };
      actions.push(act);
      return act;
    });
    return { n, title: it.title, discussion: it.discussion || '', motions, decisions: decs, actions: acts };
  });

  return {
    lang,
    dir: langDir(lang),
    meeting: doc.meeting,
    organisation: doc.organisation || '',
    date: doc.date,
    start: doc.start || '',
    end: doc.end || '',
    venue: doc.venue || '',
    chair: doc.chair || '',
    secretary: doc.secretary || '',
    status: doc.status || '',
    quorum: doc.quorum,
    present: present.map(roleFor),
    apologies: (doc.apologies || []).map(personOf),
    also: (doc.also_present || []).map(personOf),
    items,
    decisions,
    actions,
    next: doc.next_meeting || null,
  };
}

export { sum as voteTotal };
