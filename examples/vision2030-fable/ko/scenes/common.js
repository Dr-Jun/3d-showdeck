// Shared art direction: one palette, one type scale, a few layout helpers.
export const C = {
  ink: '#04050a', text: '#f3f5fa', dim: '#9aa6c0', faint: '#5d6883',
  blue: '#7aa2ff', cyan: '#5ad1ff', violet: '#b28cff', mint: '#6ff0c2',
  gold: '#ffd27a', amber: '#ff9a5c', pink: '#ff7ab8', rose: '#ff5f8f', cream: '#ffe9c8',
};
// eyebrow / kicker line above a headline
export const eyebrow = (st, t, o = {}) => st.text(t, { size: 26, font: 'semi', color: C.gold, tracking: .32, ...o });
export const headline = (st, t, o = {}) => st.text(t, { size: 92, font: 'extra', color: C.text, leading: 1.16, accent: C.gold, ...o });
export const body = (st, t, o = {}) => st.text(t, { size: 38, font: 'regular', color: '#d5dcea', leading: 1.5, accent: C.gold, accentFont: 'semi', ...o });
export const caption = (st, t, o = {}) => st.text(t, { size: 25, font: 'regular', color: C.dim, leading: 1.45, accent: C.text, ...o });

// set reveal progress on several blocks with a stagger between them
export function seq(blocks, p, gap = .18) {
  const n = blocks.length, span = 1 + gap * (n - 1);
  blocks.forEach((b, i) => { b.p = Math.min(1, Math.max(0, (p * span - i * gap))); });
}

// frosted card behind text
export const card = (st, x, y, w, h, o = {}) => st.shape({ kind: 'rect', x, y, w, h, radius: 26, fill: '#0c1226', fillAlpha: .62, fill2: '#070a16', fill2Alpha: .74, stroke: '#cfe0ff', strokeAlpha: .42, border: 1.6, shine: 1, order: 4, ...o });
// big number + caption
export function stat(st, x, y, big, small, o = {}) {
  const a = st.text(big, { x, y, size: o.size || 78, font: 'extra', color: o.color || C.gold, align: 'center', valign: 'bottom', accent: C.text });
  const b = st.text(small, { x, y: y + 10, size: o.small || 25, font: 'regular', color: C.dim, align: 'center', leading: 1.4, accent: C.text });
  return { a, b, set p(v) { a.p = v; b.p = Math.max(0, v * 1.3 - .3); }, set alpha(v) { a.alpha = v; b.alpha = v; } };
}
export const fmt = n => Math.round(n).toLocaleString('en-US');
