// Paper sizes in millimetres, portrait. Landscape swaps width and height.

export const PAPERS = {
  a4: { w: 210, h: 297, label: 'A4' },
  letter: { w: 215.9, h: 279.4, label: 'US Letter' },
};
export const PAPER_IDS = Object.keys(PAPERS);
export const DEFAULT_PAPER = 'a4';
export const ORIENTATIONS = ['landscape', 'portrait'];

/** Page width and height in mm for a paper and an orientation. */
export function pageSize(paper, orientation) {
  const p = PAPERS[paper];
  if (!p) throw new Error(`unknown paper "${paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  if (!ORIENTATIONS.includes(orientation)) throw new Error(`unknown orientation "${orientation}"; use landscape or portrait`);
  return orientation === 'landscape' ? { w: p.h, h: p.w, label: p.label } : { w: p.w, h: p.h, label: p.label };
}
