// Paper sizes in millimetres, portrait. Minutes run over as many pages as they need.

export const PAPERS = {
  a4: { w: 210, h: 297, label: 'A4', margin: '18mm 20mm 20mm' },
  letter: { w: 215.9, h: 279.4, label: 'US Letter', margin: '18mm 20mm 20mm' },
};
export const PAPER_IDS = Object.keys(PAPERS);
export const DEFAULT_PAPER = 'a4';
