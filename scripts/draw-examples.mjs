// Draw the simple product illustrations the examples use, so their pages are
// not empty. Shapes, not photos: every image is a flat SVG made from a few
// paths and the product's own colour. Some products have no image on purpose,
// to show the typographic placeholder.
// Run: node scripts/draw-examples.mjs   (writes examples/<example>/images/<SKU>.svg)
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// ---------- colour helpers ----------
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (rgb) => '#' + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
/** Mix towards white (amt > 0) or black (amt < 0). */
const shade = (h, amt) => toHex(hex(h).map((v) => (amt >= 0 ? v + (255 - v) * amt : v * (1 + amt))));

const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
<ellipse cx="200" cy="338" rx="128" ry="13" fill="#000" opacity=".1"/>
${body}
</svg>
`;
const flame = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -34 C 12 -18 14 -6 0 4 C -14 -6 -12 -18 0 -34 Z" fill="#f2a93b"/><path d="M0 -20 C 6 -11 6 -4 0 1 C -6 -4 -6 -11 0 -20 Z" fill="#fff1c2"/></g>`;
const raw = '#dccfb9';

// ---------- shapes ----------
const S = {
  mug: (c) => `<rect x="118" y="140" width="146" height="190" rx="20" fill="${c}"/>
<rect x="118" y="292" width="146" height="38" rx="0" fill="${raw}"/><rect x="118" y="310" width="146" height="20" rx="14" fill="${raw}"/>
<path d="M264 182 h14 a44 44 0 0 1 0 88 h-14" fill="none" stroke="${c}" stroke-width="20"/>
<ellipse cx="191" cy="140" rx="73" ry="13" fill="${shade(c, -0.35)}"/><rect x="132" y="160" width="14" height="118" rx="7" fill="#fff" opacity=".16"/>`,
  cup: (c) => `<ellipse cx="200" cy="318" rx="118" ry="22" fill="${shade(c, -0.12)}"/><ellipse cx="200" cy="312" rx="96" ry="14" fill="${shade(c, 0.12)}"/>
<path d="M142 214 h116 l-10 84 q-48 18 -96 0 z" fill="${c}"/><path d="M256 232 h8 a24 24 0 0 1 0 48 h-14" fill="none" stroke="${c}" stroke-width="12"/>
<ellipse cx="200" cy="214" rx="58" ry="10" fill="${shade(c, -0.4)}"/><rect x="154" y="226" width="10" height="56" rx="5" fill="#fff" opacity=".18"/>`,
  tumbler: (c) => `<path d="M140 128 h120 l-12 196 q-48 14 -96 0 z" fill="${c}"/><path d="M146 290 h108 l-6 34 q-48 14 -96 0 z" fill="${raw}"/>
<ellipse cx="200" cy="128" rx="60" ry="11" fill="${shade(c, -0.38)}"/><rect x="156" y="146" width="12" height="130" rx="6" fill="#fff" opacity=".16"/>`,
  bowl: (c, w = 108) => `<path d="M${200 - w} 214 h${2 * w} q-8 112 -${w} 112 q-${w - 8} 0 -${w} -112 z" fill="${c}"/>
<path d="M${200 - w * 0.55} 312 h${w * 1.1} l-8 16 h-${w * 1.1 - 16} z" fill="${raw}"/>
<ellipse cx="200" cy="214" rx="${w}" ry="${w * 0.18}" fill="${shade(c, -0.32)}"/><ellipse cx="200" cy="218" rx="${w - 12}" ry="${w * 0.13}" fill="${shade(c, 0.1)}"/>`,
  nest: (c) => [[118, 0.15, 0], [88, 0, -44], [58, -0.15, -80]].map(([w, k, dy]) => `<g transform="translate(0 ${dy})"><path d="M${200 - w} 214 h${2 * w} q-6 ${w * 0.9} -${w} ${w * 0.9} q-${w - 6} 0 -${w} -${w * 0.9} z" fill="${shade(c, k)}"/><ellipse cx="200" cy="214" rx="${w}" ry="${w * 0.17}" fill="${shade(c, k - 0.3)}"/></g>`).join(''),
  bottle: (c) => `<rect x="180" y="74" width="40" height="90" rx="8" fill="${c}"/><ellipse cx="200" cy="74" rx="22" ry="7" fill="${shade(c, -0.4)}"/>
<path d="M200 150 C 300 150 300 326 250 330 H150 C100 326 100 150 200 150 Z" fill="${c}"/><path d="M150 300 H250 C 262 312 258 328 250 330 H150 C 142 328 138 312 150 300 Z" fill="${raw}"/>
<path d="M150 200 C 140 230 140 270 150 290" stroke="#fff" stroke-width="10" stroke-linecap="round" fill="none" opacity=".16"/>`,
  bud: (c) => `<rect x="190" y="150" width="20" height="70" rx="6" fill="${c}"/><ellipse cx="200" cy="150" rx="12" ry="5" fill="${shade(c, -0.4)}"/>
<circle cx="200" cy="272" r="62" fill="${c}"/><path d="M152 300 a62 62 0 0 0 96 0 z" fill="${raw}"/>
<path d="M200 150 C 196 110 220 84 236 70" stroke="#5c7048" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="240" cy="66" rx="16" ry="8" transform="rotate(-30 240 66)" fill="#7a9061"/>`,
  jug: (c) => `<path d="M150 130 h96 l18 -10 l-6 26 q34 70 22 180 h-150 q-14 -110 20 -180 z" fill="${c}"/>
<path d="M262 170 q60 10 40 80 q-10 30 -40 40" fill="none" stroke="${c}" stroke-width="18" stroke-linecap="round"/>
<path d="M134 300 h142 l-4 26 h-136 z" fill="${raw}"/><ellipse cx="198" cy="130" rx="50" ry="9" fill="${shade(c, -0.38)}"/>`,
  plate: (c) => `<circle cx="200" cy="214" r="128" fill="${shade(c, -0.08)}"/><circle cx="200" cy="214" r="122" fill="${c}"/>
<circle cx="200" cy="214" r="84" fill="${shade(c, 0.1)}"/><path d="M110 170 a100 100 0 0 1 60 -60" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" opacity=".25"/>`,
  planter: (c) => `<path d="M200 170 C 170 100 120 100 104 92 C 130 130 150 160 196 176 Z" fill="#6e8a58"/><path d="M204 170 C 230 90 280 80 300 70 C 280 120 250 160 206 178 Z" fill="#5c7a49"/><path d="M200 176 C 196 120 206 80 214 56 C 226 100 220 140 206 180 Z" fill="#7f9a66"/>
<path d="M130 170 h140 l-16 146 h-108 z" fill="${c}"/><rect x="122" y="160" width="156" height="22" rx="6" fill="${shade(c, -0.18)}"/>
<ellipse cx="200" cy="324" rx="96" ry="14" fill="${shade(c, -0.25)}"/>`,
  // apparel
  sweater: (c) => `<path d="M146 98 L104 112 L66 262 L104 274 L134 186 L134 330 L266 330 L266 186 L296 274 L334 262 L296 112 L254 98 Q200 128 146 98 Z" fill="${c}"/>
<path d="M134 312 h132 v18 h-132 z M66 262 l38 12 l-4 14 l-38 -12 z M334 262 l-38 12 l4 14 l38 -12 z" fill="${shade(c, -0.2)}"/>
<path d="M146 98 Q200 128 254 98 Q200 146 146 98 Z" fill="${shade(c, -0.28)}"/>
${[150, 170, 190, 210, 230, 250].map((x) => `<line x1="${x}" y1="314" x2="${x}" y2="328" stroke="${shade(c, -0.35)}" stroke-width="2"/>`).join('')}`,
  cardigan: (c) => S.sweater(c) + `<path d="M200 120 V330" stroke="${shade(c, -0.35)}" stroke-width="4"/>${[160, 200, 240, 280].map((y) => `<circle cx="210" cy="${y}" r="5" fill="#e9e3d6"/>`).join('')}`,
  tee: (c) => `<path d="M146 100 L84 128 L104 186 L136 174 L136 330 L264 330 L264 174 L296 186 L316 128 L254 100 Q200 128 146 100 Z" fill="${c}"/>
<path d="M146 100 Q200 128 254 100 Q200 140 146 100 Z" fill="${shade(c, -0.25)}"/><path d="M84 128 l20 58 l8 -3 l-20 -58 z M316 128 l-20 58 l-8 -3 l20 -58 z" fill="${shade(c, -0.12)}"/>`,
  shirt: (c, c2) => `<path d="M150 96 L104 112 L70 262 L106 272 L136 190 L136 332 L264 332 L264 190 L294 272 L330 262 L296 112 L250 96 Z" fill="${c}"/>
${c2 ? [146, 172, 198, 224, 250].map((x) => `<rect x="${x}" y="100" width="6" height="232" fill="${c2}" opacity=".45"/>`).join('') : ''}
<path d="M150 96 L200 136 L182 162 L160 116 Z M250 96 L200 136 L218 162 L240 116 Z" fill="${shade(c, -0.15)}"/>
<path d="M200 136 V332" stroke="${shade(c, -0.3)}" stroke-width="3"/>${[170, 210, 250, 290].map((y) => `<circle cx="206" cy="${y}" r="4" fill="${shade(c, -0.45)}"/>`).join('')}
<rect x="222" y="176" width="30" height="34" rx="3" fill="${shade(c, -0.1)}"/>`,
  trouser: (c, c2, short = false) => {
    const h = short ? 150 : 240;
    return `<path d="M138 92 h124 l${short ? 12 : 20} ${h} h-64 l-18 -${h - 64} l-18 ${h - 64} h-64 z" fill="${c}"/>
<rect x="138" y="92" width="124" height="20" fill="${shade(c, -0.22)}"/><path d="M200 112 V160" stroke="${shade(c, -0.35)}" stroke-width="3"/>
<path d="M168 120 L160 ${92 + h - 10} M232 120 L240 ${92 + h - 10}" stroke="${shade(c, -0.18)}" stroke-width="3"/>`;
  },
  short: (c) => S.trouser(c, null, true),
  beanie: (c) => `<path d="M118 258 Q118 112 200 112 Q282 112 282 258 Z" fill="${c}"/><rect x="110" y="236" width="180" height="62" rx="12" fill="${shade(c, -0.15)}"/>
${[130, 150, 170, 190, 210, 230, 250, 270].map((x) => `<line x1="${x}" y1="244" x2="${x}" y2="290" stroke="${shade(c, -0.32)}" stroke-width="3"/>`).join('')}<circle cx="200" cy="104" r="20" fill="${shade(c, 0.12)}"/>`,
  cap: (c) => `<path d="M116 238 Q120 128 210 126 Q290 128 292 238 Z" fill="${c}"/><path d="M116 238 Q60 244 54 270 Q140 276 210 248 Z" fill="${shade(c, -0.25)}"/>
<path d="M210 126 Q196 180 200 238" stroke="${shade(c, -0.3)}" stroke-width="3" fill="none"/><circle cx="210" cy="128" r="6" fill="${shade(c, -0.3)}"/><rect x="116" y="232" width="176" height="10" fill="${shade(c, -0.15)}"/>`,
  tote: (c) => `<path d="M160 160 C 160 70 240 70 240 160" stroke="${shade(c, -0.25)}" stroke-width="12" fill="none"/>
<path d="M128 156 h144 l12 176 h-168 z" fill="${c}"/><rect x="128" y="156" width="144" height="16" fill="${shade(c, -0.12)}"/><rect x="170" y="230" width="60" height="38" fill="${shade(c, -0.12)}"/>`,
  // candles
  jar: (c) => `<rect x="128" y="138" width="144" height="190" rx="16" fill="${c}"/><ellipse cx="200" cy="150" rx="66" ry="10" fill="${shade(c, 0.5)}" opacity=".9"/>
<rect x="148" y="210" width="104" height="70" rx="2" fill="#efe7d8"/><rect x="168" y="232" width="64" height="4" fill="#2a2622"/><rect x="178" y="246" width="44" height="3" fill="#8d847a"/><rect x="186" y="258" width="28" height="3" fill="#8d847a"/>
<rect x="140" y="150" width="10" height="160" rx="5" fill="#fff" opacity=".14"/><line x1="200" y1="150" x2="200" y2="132" stroke="#222" stroke-width="3"/>${flame(200, 128)}`,
  tin: (c) => `<ellipse cx="200" cy="300" rx="106" ry="24" fill="${shade(c, -0.2)}"/><rect x="94" y="232" width="212" height="68" fill="${c}"/><ellipse cx="200" cy="232" rx="106" ry="24" fill="${shade(c, 0.25)}"/>
<ellipse cx="200" cy="232" rx="90" ry="18" fill="#efe6d4"/><line x1="200" y1="232" x2="200" y2="214" stroke="#222" stroke-width="3"/>${flame(200, 210)}
<rect x="104" y="246" width="12" height="48" fill="#fff" opacity=".2"/>`,
  tapers: (c, c2) => `<ellipse cx="200" cy="320" rx="80" ry="14" fill="#b8955a"/><rect x="150" y="300" width="100" height="20" fill="#a3834c"/>
<rect x="164" y="104" width="22" height="200" rx="4" fill="${c}"/><rect x="214" y="124" width="22" height="180" rx="4" fill="${c2 || c}"/>
<rect x="168" y="110" width="5" height="190" fill="#fff" opacity=".18"/><line x1="175" y1="104" x2="175" y2="88" stroke="#222" stroke-width="2.5"/><line x1="225" y1="124" x2="225" y2="108" stroke="#222" stroke-width="2.5"/>${flame(175, 86, 0.8)}${flame(225, 106, 0.8)}`,
  twisted: (c, c2) => `<ellipse cx="200" cy="320" rx="80" ry="14" fill="#b8955a"/>${[[175, c, 104], [225, c2 || c, 124]].map(([x, col, top]) => `<path d="M${x - 11} ${top} ${Array.from({ length: 8 }, (_, i) => `q${i % 2 ? -8 : 8} 12 0 24`).join(' ')} V312 h22 V${top} z" fill="${col}"/><path d="M${x - 11} ${top + 6} ${Array.from({ length: 7 }, (_, i) => `l22 12 m-22 12`).join(' ')}" stroke="${shade(col, -0.2)}" stroke-width="3"/><line x1="${x}" y1="${top}" x2="${x}" y2="${top - 16}" stroke="#222" stroke-width="2.5"/>${flame(x, top - 18, 0.8)}`).join('')}`,
  holder: (c) => `<ellipse cx="200" cy="318" rx="110" ry="20" fill="${shade(c, -0.25)}"/><ellipse cx="200" cy="310" rx="110" ry="20" fill="${c}"/><ellipse cx="200" cy="306" rx="90" ry="13" fill="${shade(c, 0.25)}"/>
<path d="M176 306 V200 q24 -8 48 0 V306 z" fill="${c}"/><rect x="170" y="190" width="60" height="18" rx="4" fill="${shade(c, -0.15)}"/><path d="M300 304 q40 -6 34 -34 q-4 -14 -18 -10" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round"/>
<rect x="182" y="210" width="8" height="90" fill="#fff" opacity=".2"/>`,
  diffuser: (c) => `${[[-30, '#5a4330'], [-12, '#6b513a'], [8, '#5a4330'], [24, '#6b513a']].map(([a, col]) => `<line x1="200" y1="190" x2="${200 + a * 3}" y2="60" stroke="${col}" stroke-width="4" stroke-linecap="round"/>`).join('')}
<rect x="182" y="168" width="36" height="34" rx="4" fill="#2a2622"/><path d="M200 196 C 290 196 286 330 250 330 H150 C114 330 110 196 200 196 Z" fill="${c}"/>
<rect x="160" y="250" width="80" height="44" fill="#efe7d8"/><rect x="176" y="266" width="48" height="4" fill="#2a2622"/>`,
  matches: (c, c2) => `${[-24, -10, 4, 18, 30].map((dx, i) => `<line x1="${200 + dx}" y1="200" x2="${200 + dx * 1.6}" y2="${104 + i * 4}" stroke="#d9c39b" stroke-width="5"/><circle cx="${200 + dx * 1.6}" cy="${100 + i * 4}" r="6" fill="${i % 2 ? c2 || '#7a1f1c' : '#141313'}"/>`).join('')}
<rect x="138" y="180" width="124" height="148" rx="12" fill="${c}" opacity=".92"/><rect x="132" y="170" width="136" height="20" rx="6" fill="${c2 || '#c9a45c'}"/>
<rect x="158" y="236" width="84" height="50" fill="#efe7d8"/><rect x="176" y="256" width="48" height="4" fill="#2a2622"/>`,
  // stationery
  notebook: (c) => `<g transform="rotate(-6 200 220)"><rect x="118" y="96" width="176" height="236" rx="6" fill="${shade(c, -0.25)}"/><rect x="110" y="90" width="176" height="236" rx="6" fill="${c}"/>
<line x1="128" y1="96" x2="128" y2="320" stroke="#efe5d3" stroke-width="2" stroke-dasharray="7 6"/><rect x="246" y="90" width="12" height="236" fill="${shade(c, -0.3)}"/>
<rect x="150" y="140" width="80" height="44" rx="3" fill="#efe5d3"/><rect x="162" y="156" width="56" height="4" fill="#2a1c10"/><rect x="170" y="168" width="40" height="3" fill="#7a6650"/></g>`,
  pocket: (c, c2) => [[-14, c2 || shade(c, -0.15), 118], [-4, shade(c, 0.12), 150], [8, c, 184]].map(([r, col, x]) => `<g transform="rotate(${r} ${x + 50} 230)"><rect x="${x}" y="150" width="100" height="150" rx="4" fill="${col}"/><line x1="${x + 10}" y1="154" x2="${x + 10}" y2="296" stroke="#efe5d3" stroke-width="2" stroke-dasharray="6 5"/></g>`).join(''),
  journal: (c) => `<rect x="112" y="104" width="182" height="226" rx="14" fill="${c}"/><rect x="290" y="104" width="10" height="226" rx="4" fill="${shade(c, -0.3)}"/>
<path d="M294 210 C 340 210 340 240 300 244 C 260 248 250 270 280 290" stroke="#d9c39b" stroke-width="4" fill="none"/><rect x="112" y="200" width="182" height="8" fill="#d9c39b"/>
<rect x="126" y="118" width="154" height="198" rx="10" fill="none" stroke="${shade(c, 0.2)}" stroke-width="2" stroke-dasharray="6 5"/>`,
  envelope: (c, c2) => [[-8, c2 || shade(c, 0.3), 96], [4, c, 126]].map(([r, col, y]) => `<g transform="rotate(${r} 200 ${y + 80})"><rect x="90" y="${y}" width="220" height="150" rx="4" fill="${col}"/><path d="M90 ${y} L200 ${y + 84} L310 ${y}" fill="none" stroke="${shade(col, -0.22)}" stroke-width="4"/><rect x="262" y="${y + 14}" width="30" height="36" fill="#24408f" opacity=".75"/></g>`).join(''),
  letter: (c) => `${[[-7, 0.2], [-2, 0.1], [4, 0]].map(([r, k]) => `<g transform="rotate(${r} 200 214)"><rect x="118" y="92" width="164" height="232" fill="${shade(c, k)}"/>${Array.from({ length: 9 }, (_, i) => `<line x1="136" y1="${136 + i * 20}" x2="264" y2="${136 + i * 20}" stroke="#b9a582" stroke-width="2"/>`).join('')}</g>`).join('')}`,
  postcards: (c) => [[-12, shade(c, 0.25), 0], [-2, shade(c, 0.12), 0], [8, c, 1]].map(([r, col, gull]) => `<g transform="rotate(${r} 200 230)"><rect x="104" y="150" width="192" height="130" rx="3" fill="${col}"/>${gull ? `<path d="M160 214 q20 -24 40 0 q20 -24 40 0" fill="none" stroke="#24408f" stroke-width="7" stroke-linecap="round"/><path d="M120 256 h160" stroke="#24408f" stroke-width="3"/>` : ''}</g>`).join(''),
  pencils: (c, c2) => [[-24, c], [-8, c2 || shade(c, 0.25)], [8, c]].map(([r, col]) => `<g transform="rotate(${r + 40} 200 210)"><rect x="80" y="196" width="190" height="26" fill="${col}"/><rect x="80" y="196" width="190" height="8" fill="${shade(col, 0.2)}"/><path d="M270 196 l40 13 l-40 13 z" fill="#e6cfa6"/><path d="M298 205 l12 4 l-12 4 z" fill="#2b2b2b"/><rect x="66" y="196" width="16" height="26" fill="#b8955a"/></g>`).join(''),
  pen: (c) => `<g transform="rotate(-38 200 210)"><rect x="70" y="194" width="200" height="34" rx="17" fill="${c}"/><rect x="200" y="194" width="10" height="34" fill="#c9a45c"/>
<path d="M270 196 l60 15 l-60 15 z" fill="#c3c7cc"/><line x1="282" y1="211" x2="326" y2="211" stroke="#6d7177" stroke-width="2"/><rect x="96" y="186" width="90" height="8" rx="3" fill="#c9a45c"/><rect x="80" y="200" width="110" height="6" rx="3" fill="#fff" opacity=".18"/></g>`,
  washi: (c) => `<circle cx="200" cy="214" r="104" fill="${c}"/><circle cx="200" cy="214" r="50" fill="#e8d7bb"/><circle cx="200" cy="214" r="104" fill="none" stroke="${shade(c, -0.2)}" stroke-width="6"/>`,
  stamp: (c) => `<ellipse cx="200" cy="96" rx="38" ry="30" fill="#8a6440"/><rect x="186" y="118" width="28" height="70" fill="#9b7450"/>
<rect x="128" y="186" width="144" height="70" rx="6" fill="#b08a5c"/><rect x="134" y="256" width="132" height="16" fill="${c}"/>
<path d="M90 324 q22 -26 44 0 q22 -26 44 0" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" opacity=".8"/>`,
  inkpad: (c) => `<rect x="96" y="176" width="208" height="128" rx="14" fill="#2a2622"/><rect x="112" y="190" width="176" height="98" rx="8" fill="${c}"/>
<rect x="96" y="150" width="208" height="20" rx="6" fill="#4a4540" transform="rotate(-8 96 170)"/>`,
  // bike
  frontlight: (c, c2) => `<path d="M90 240 q0 -26 26 -26 h70 v52 h-70 q-26 0 -26 -26z" fill="#1e2125"/><rect x="170" y="150" width="140" height="120" rx="40" fill="${c}"/>
<circle cx="290" cy="210" r="46" fill="${shade(c, -0.3)}"/><circle cx="290" cy="210" r="36" fill="#f4f6d8"/><circle cx="290" cy="210" r="18" fill="#fffde8"/>
<rect x="200" y="166" width="54" height="10" rx="5" fill="${c2 || '#c6f432'}"/><rect x="196" y="250" width="70" height="8" rx="4" fill="#fff" opacity=".12"/>`,
  rearlight: (c) => `<rect x="150" y="108" width="100" height="210" rx="34" fill="${c}"/><rect x="164" y="124" width="72" height="150" rx="26" fill="#c9302a"/>
<rect x="176" y="140" width="48" height="118" rx="18" fill="#ef5a4c"/><rect x="190" y="288" width="20" height="12" rx="4" fill="#c6f432"/><rect x="120" y="190" width="30" height="40" rx="6" fill="#1e2125"/>`,
  bell: (c) => `<rect x="120" y="280" width="160" height="26" rx="13" fill="#1e2125"/><path d="M128 284 q0 -120 72 -120 q72 0 72 120 z" fill="${c}"/>
<path d="M150 270 q4 -76 50 -84" stroke="#fff" stroke-width="10" fill="none" opacity=".25" stroke-linecap="round"/><circle cx="200" cy="160" r="10" fill="${shade(c, -0.3)}"/>
<path d="M270 300 l50 -30" stroke="${shade(c, -0.2)}" stroke-width="10" stroke-linecap="round"/>`,
  ulock: (c) => `<path d="M140 250 V160 a60 60 0 0 1 120 0 V250" fill="none" stroke="${c}" stroke-width="30"/><path d="M140 250 V170" stroke="#fff" stroke-width="6" opacity=".15"/>
<rect x="104" y="238" width="192" height="46" rx="20" fill="#1e2125"/><rect x="190" y="252" width="20" height="18" rx="4" fill="#c6f432"/>`,
  bottle: (c) => `<rect x="168" y="70" width="64" height="40" rx="10" fill="#1e2125"/><rect x="176" y="104" width="48" height="16" fill="#2f3338"/>
<path d="M176 120 q-30 20 -30 60 v130 q0 18 18 18 h72 q18 0 18 -18 v-130 q0 -40 -30 -60 z" fill="${c}"/><rect x="146" y="200" width="108" height="56" fill="${shade(c, -0.15)}"/>
<rect x="160" y="150" width="10" height="160" rx="5" fill="#fff" opacity=".2"/>`,
  cage: (c) => `<path d="M176 120 q-30 20 -30 60 v130 q0 18 18 18 h72 q18 0 18 -18 v-130 q0 -40 -30 -60 z" fill="#e3e6ea"/>
<path d="M150 150 v170 h100 v-170" fill="none" stroke="${c}" stroke-width="12" stroke-linejoin="round"/><path d="M150 230 q50 30 100 0 M150 180 l100 80 M250 180 l-100 80" fill="none" stroke="${c}" stroke-width="10"/>`,
  framebag: (c) => `<path d="M90 130 L310 130 L200 320 Z" fill="${c}"/><path d="M110 142 L290 142" stroke="#c6f432" stroke-width="5"/><path d="M118 150 L200 296" stroke="${shade(c, 0.25)}" stroke-width="3" stroke-dasharray="8 6"/>
${[130, 190, 250].map((x) => `<rect x="${x}" y="118" width="18" height="28" rx="3" fill="#2f3338"/>`).join('')}`,
  saddle: (c) => `<path d="M80 170 h160 q70 0 90 50 q-60 70 -170 70 h-80 z" fill="${c}"/><rect x="150" y="160" width="22" height="140" fill="#2f3338"/>
<rect x="220" y="160" width="22" height="134" fill="#2f3338"/><path d="M96 200 h120" stroke="#c6f432" stroke-width="5"/><path d="M60 150 h120 q20 0 20 -14 h-140 z" fill="#1e2125"/>`,
  multitool: (c) => `<g transform="rotate(-18 200 210)"><rect x="100" y="182" width="200" height="56" rx="20" fill="${c}"/>
${[-36, -20, -6].map((r) => `<rect x="270" y="196" width="80" height="14" rx="4" fill="${shade(c, -0.25)}" transform="rotate(${r} 270 203)"/>`).join('')}<circle cx="128" cy="210" r="9" fill="#2f3338"/><circle cx="272" cy="210" r="9" fill="#2f3338"/>
<rect x="150" y="196" width="100" height="10" rx="5" fill="#fff" opacity=".25"/></g>`,
};

// ---------- the examples ----------
const EX = {
  'hallbo-ceramics': {
    'HB-M01': ['mug', '#3d6f87'], 'HB-M02': ['cup', '#c9cbc6'], 'HB-M03': ['tumbler', '#cdb892'],
    'HB-B01': ['bowl', '#d8cbb3'], 'HB-B02': ['bowl', '#3d6f87', 130], 'HB-B03': ['nest', '#6b7a55'],
    'HB-V01': ['bottle', '#2e3236'], 'HB-V02': ['bud', '#a7b08a'], 'HB-V03': ['jug', '#d8cbb3'], 'HB-V04': ['planter', '#c9cbc6'],
    'HB-P01': ['plate', '#c9cbc6'],
  },
  'ondine-row': {
    'OR-K01': ['sweater', '#1f2a44'], 'OR-K02': ['cardigan', '#b9bdb8'], 'OR-S01': ['shirt', '#f1f0eb', '#8ea2c0'], 'OR-S02': ['tee', '#e6e1d6'],
    'OR-S03': ['shirt', '#4f5b3a'], 'OR-T01': ['trouser', '#1f2a44'], 'OR-T02': ['trouser', '#2b3a63'], 'OR-T03': ['short', '#9caf88'],
    'OR-A01': ['tote', '#e4dccb'], 'OR-A03': ['cap', '#1f2a44'], 'OR-K03': ['beanie', '#d23c2a'],
  },
  'vesper-wick': {
    'VW-C01': ['jar', '#2a2828'], 'VW-C02': ['jar', '#9a5a1e'], 'VW-C03': ['jar', '#5b5f63'], 'VW-C04': ['tin', '#b8955a'],
    'VW-T01': ['tapers', '#ece4d2', '#5c1f22'], 'VW-T02': ['twisted', '#ece4d2', '#8c9a7f'], 'VW-T03': ['holder', '#b8955a'],
    'VW-H01': ['diffuser', '#2a2828'], 'VW-H03': ['matches', '#3a3634', '#c9a45c'],
  },
  'papelaria-gaivota': {
    'PG-C01': ['notebook', '#24408f'], 'PG-C02': ['pocket', '#b08a5c', '#8b8c88'], 'PG-C03': ['journal', '#7a4a2b'],
    'PG-P01': ['envelope', '#c9a272', '#f1ece2'], 'PG-P02': ['letter', '#f1ece2'], 'PG-P03': ['postcards', '#f1ece2'],
    'PG-E01': ['pencils', '#24408f', '#d9c09a'], 'PG-E02': ['pen', '#1d1b1a'], 'PG-S01': ['stamp', '#24408f'], 'PG-S02': ['inkpad', '#8e2a1c'],
  },
  kettlerun: {
    'KR-L01': ['frontlight', '#2f3338', '#c6f432'], 'KR-L02': ['rearlight', '#2f3338'], 'KR-B01': ['bell', '#c3c7cc'], 'KR-B02': ['ulock', '#16181b'],
    'KR-C01': ['bottle', '#9fc3d6'], 'KR-C02': ['cage', '#16181b'], 'KR-T01': ['framebag', '#16181b'], 'KR-T02': ['saddle', '#59613f'], 'KR-T03': ['multitool', '#c3c7cc'],
  },
};

let n = 0;
for (const [example, items] of Object.entries(EX)) {
  const dir = path.join(root, 'examples', example, 'images');
  mkdirSync(dir, { recursive: true });
  for (const [sku, [shape, c, c2]] of Object.entries(items)) {
    const draw = S[shape];
    if (!draw) throw new Error(`no shape ${shape}`);
    writeFileSync(path.join(dir, `${sku}.svg`), svg(draw(c, c2)));
    n++;
  }
}
console.log(`drew ${n} illustrations into examples/*/images/`);
