// Words printed on the page, by language. A document can override any of them
// with a "labels" map. Unknown languages fall back to English.

const EN = {
  minutes: 'Minutes',
  date: 'Date',
  time: 'Time',
  venue: 'Venue',
  chair: 'Chair',
  secretary: 'Secretary',
  present: 'Present',
  apologies: 'Apologies',
  alsoPresent: 'Also present',
  quorum: 'Quorum',
  quorumMet: 'met',
  quorumNotMet: 'not met',
  of: 'of',
  item: 'Item',
  motion: 'Motion',
  proposedBy: 'Proposed by',
  secondedBy: 'Seconded by',
  for: 'For',
  against: 'Against',
  abstained: 'Abstained',
  carried: 'Carried',
  lost: 'Lost',
  tied: 'Tied',
  withdrawn: 'Withdrawn',
  deferred: 'Deferred',
  noVote: 'No vote recorded',
  decision: 'Decision',
  decisions: 'Decisions register',
  actions: 'Action points',
  action: 'Action',
  owner: 'Owner',
  due: 'Due',
  vote: 'Vote',
  agreed: 'Agreed',
  ref: 'Ref',
  noOwner: 'Owner needed',
  noDue: 'Date needed',
  nextMeeting: 'Next meeting',
  closed: 'The meeting closed at',
  signoff: 'Signed as a true record',
  signature: 'Signature',
  signedOn: 'Date signed',
  draft: 'Draft for approval',
  approved: 'Approved',
  page: 'Page',
  none: 'None.',
};

const AR = {
  minutes: 'محضر الاجتماع',
  date: 'التاريخ',
  time: 'الوقت',
  venue: 'المكان',
  chair: 'رئيس الجلسة',
  secretary: 'أمين السر',
  present: 'الحاضرون',
  apologies: 'المعتذرون',
  alsoPresent: 'حضور بصفة مراقب',
  quorum: 'النصاب',
  quorumMet: 'مكتمل',
  quorumNotMet: 'غير مكتمل',
  of: 'من',
  item: 'البند',
  motion: 'اقتراح',
  proposedBy: 'مقدّم الاقتراح',
  secondedBy: 'مؤيّد الاقتراح',
  for: 'مع',
  against: 'ضد',
  abstained: 'امتنع',
  carried: 'أُقرّ',
  lost: 'رُفض',
  tied: 'تعادل',
  withdrawn: 'سُحب',
  deferred: 'أُجّل',
  noVote: 'لم يُسجَّل تصويت',
  decision: 'قرار',
  decisions: 'سجل القرارات',
  actions: 'بنود المتابعة',
  action: 'المهمة',
  owner: 'المسؤول',
  due: 'الموعد',
  vote: 'التصويت',
  agreed: 'اتُّفق عليه',
  ref: 'الرقم',
  noOwner: 'المسؤول غير محدد',
  noDue: 'الموعد غير محدد',
  nextMeeting: 'الاجتماع القادم',
  closed: 'اختُتم الاجتماع الساعة',
  signoff: 'صودق عليه كمحضر صحيح',
  signature: 'التوقيع',
  signedOn: 'تاريخ التوقيع',
  draft: 'مسودة بانتظار الاعتماد',
  approved: 'معتمد',
  page: 'صفحة',
  none: 'لا يوجد.',
};

const PT = {
  ...EN,
  minutes: 'Ata', date: 'Data', time: 'Hora', venue: 'Local', chair: 'Presidente', secretary: 'Secretário',
  present: 'Presentes', apologies: 'Faltas justificadas', alsoPresent: 'Também presentes', quorum: 'Quórum',
  quorumMet: 'atingido', quorumNotMet: 'não atingido', of: 'de', item: 'Ponto', motion: 'Proposta',
  proposedBy: 'Proposta de', secondedBy: 'Apoiada por', for: 'A favor', against: 'Contra', abstained: 'Abstenções',
  carried: 'Aprovada', lost: 'Rejeitada', tied: 'Empate', withdrawn: 'Retirada', deferred: 'Adiada',
  noVote: 'Sem votação registada', decision: 'Deliberação', decisions: 'Registo de deliberações',
  actions: 'Ações', action: 'Ação', owner: 'Responsável', due: 'Prazo', vote: 'Votação', agreed: 'Acordado',
  ref: 'N.º', noOwner: 'Falta responsável', noDue: 'Falta prazo', nextMeeting: 'Próxima reunião',
  closed: 'A reunião terminou às', signoff: 'Assinado como registo fiel', signature: 'Assinatura',
  signedOn: 'Data da assinatura', draft: 'Projeto para aprovação', approved: 'Aprovada', page: 'Página', none: 'Nenhuma.',
};

const ES = {
  ...EN,
  minutes: 'Acta', date: 'Fecha', time: 'Hora', venue: 'Lugar', chair: 'Presidente', secretary: 'Secretario',
  present: 'Asistentes', apologies: 'Excusas', alsoPresent: 'También presentes', quorum: 'Quórum',
  quorumMet: 'alcanzado', quorumNotMet: 'no alcanzado', of: 'de', item: 'Punto', motion: 'Moción',
  proposedBy: 'Propuesta de', secondedBy: 'Secundada por', for: 'A favor', against: 'En contra', abstained: 'Abstenciones',
  carried: 'Aprobada', lost: 'Rechazada', tied: 'Empate', withdrawn: 'Retirada', deferred: 'Aplazada',
  noVote: 'Sin votación registrada', decision: 'Acuerdo', decisions: 'Registro de acuerdos',
  actions: 'Acciones', action: 'Acción', owner: 'Responsable', due: 'Fecha límite', vote: 'Votación', agreed: 'Acordado',
  ref: 'N.º', noOwner: 'Falta responsable', noDue: 'Falta fecha', nextMeeting: 'Próxima reunión',
  closed: 'La reunión terminó a las', signoff: 'Firmado como fiel reflejo', signature: 'Firma',
  signedOn: 'Fecha de firma', draft: 'Borrador para aprobación', approved: 'Aprobada', page: 'Página', none: 'Ninguna.',
};

const FR = {
  ...EN,
  minutes: 'Procès-verbal', date: 'Date', time: 'Heure', venue: 'Lieu', chair: 'Président', secretary: 'Secrétaire',
  present: 'Présents', apologies: 'Excusés', alsoPresent: 'Également présents', quorum: 'Quorum',
  quorumMet: 'atteint', quorumNotMet: 'non atteint', of: 'sur', item: 'Point', motion: 'Motion',
  proposedBy: 'Proposée par', secondedBy: 'Appuyée par', for: 'Pour', against: 'Contre', abstained: 'Abstentions',
  carried: 'Adoptée', lost: 'Rejetée', tied: 'Égalité', withdrawn: 'Retirée', deferred: 'Reportée',
  noVote: 'Aucun vote enregistré', decision: 'Décision', decisions: 'Registre des décisions',
  actions: 'Actions', action: 'Action', owner: 'Responsable', due: 'Échéance', vote: 'Vote', agreed: 'Convenu',
  ref: 'N°', noOwner: 'Responsable manquant', noDue: 'Échéance manquante', nextMeeting: 'Prochaine réunion',
  closed: 'La séance est levée à', signoff: 'Signé pour valoir procès-verbal', signature: 'Signature',
  signedOn: 'Date de signature', draft: 'Projet à approuver', approved: 'Approuvé', page: 'Page', none: 'Aucune.',
};

const DE = {
  ...EN,
  minutes: 'Protokoll', date: 'Datum', time: 'Uhrzeit', venue: 'Ort', chair: 'Vorsitz', secretary: 'Schriftführung',
  present: 'Anwesend', apologies: 'Entschuldigt', alsoPresent: 'Außerdem anwesend', quorum: 'Beschlussfähigkeit',
  quorumMet: 'gegeben', quorumNotMet: 'nicht gegeben', of: 'von', item: 'Punkt', motion: 'Antrag',
  proposedBy: 'Antrag von', secondedBy: 'Unterstützt von', for: 'Ja', against: 'Nein', abstained: 'Enthaltungen',
  carried: 'Angenommen', lost: 'Abgelehnt', tied: 'Stimmengleichheit', withdrawn: 'Zurückgezogen', deferred: 'Vertagt',
  noVote: 'Keine Abstimmung vermerkt', decision: 'Beschluss', decisions: 'Beschlussregister',
  actions: 'Aufgaben', action: 'Aufgabe', owner: 'Zuständig', due: 'Frist', vote: 'Abstimmung', agreed: 'Vereinbart',
  ref: 'Nr.', noOwner: 'Zuständigkeit fehlt', noDue: 'Frist fehlt', nextMeeting: 'Nächste Sitzung',
  closed: 'Die Sitzung endete um', signoff: 'Als richtig bestätigt', signature: 'Unterschrift',
  signedOn: 'Datum der Unterschrift', draft: 'Entwurf zur Genehmigung', approved: 'Genehmigt', page: 'Seite', none: 'Keine.',
};

export const LABEL_SETS = { en: EN, ar: AR, pt: PT, es: ES, fr: FR, de: DE };
export const LABEL_KEYS = Object.keys(EN);

/** Labels for a language tag, with the document's own overrides on top. */
export function labelsFor(lang, overrides) {
  const base = LABEL_SETS[String(lang || 'en').toLowerCase().split('-')[0]] || EN;
  const out = { ...base };
  if (overrides && typeof overrides === 'object') {
    for (const [k, v] of Object.entries(overrides)) if (k in EN && typeof v === 'string' && v.trim()) out[k] = v;
  }
  return out;
}
