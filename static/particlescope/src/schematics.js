// Our own apparatus schematics for the history pages (inline SVG, 320 x 200).
const T = (x, y, s, a = 'start', c = '#9aa6b2') => `<text x="${x}" y="${y}" fill="${c}" font-size="9" text-anchor="${a}" font-family="system-ui,sans-serif">${s}</text>`;
const trk = (d, c = '#eaf4ff', w = 1.6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="0.1 3.2" stroke-linecap="round"/>`;
const line = (d, c = '#59626e', w = 1.2, dash = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
const arrow = `<defs><marker id="ar" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L6 3L0 6z" fill="#8fc8ff"/></marker></defs>`;
const svg = (body) => `<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">${arrow}${body}</svg>`;
const lead = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#3a3f46" stroke="#6b7480"/>`;

export const SCHEMATICS = {
  '': svg(
    `<rect x="56" y="30" width="180" height="130" rx="4" fill="#07090c" stroke="#59626e"/>` +
    `<rect x="58" y="32" width="176" height="12" fill="#2a2116"/>${T(146, 24, 'cloth soaked in alcohol', 'middle')}` +
    `<rect x="58" y="132" width="176" height="26" fill="#0f1a26"/>${T(146, 176, 'cold plate on dry ice, −78 °C', 'middle')}` +
    `<rect x="58" y="112" width="176" height="20" fill="rgba(143,200,255,0.10)"/>${T(242, 125, 'tracks form')}` +
    `<path d="M85 60 v40 M105 60 v40 M125 60 v40 M175 60 v40 M195 60 v40 M215 60 v40" stroke="#4d5a68" stroke-dasharray="2 4"/>${T(242, 84, 'vapour sinks')}` +
    trk('M74 128 L144 116') + trk('M188 130 L202 118', '#ffb066', 3) + trk('M220 126 q-8 -6 -2 -10 q6 -4 0 -8', '#eaf4ff', 1.2) +
    `<rect x="6" y="108" width="40" height="26" fill="none" stroke="#8fc8ff"/>${T(26, 145, 'light', 'middle')}` +
    T(104, 108, 'muon', 'middle', '#cfd6de') + T(194, 110, 'α', 'middle', '#ffb066')),
  anderson: svg(
    // the chamber in its magnet (field out of the page: the dots), the lead plate across it, and the track: gentle below,
    // tight above the plate, with an arrowhead for the way it went
    `<circle cx="160" cy="100" r="85" fill="#07090c" stroke="#59626e"/><circle cx="100" cy="70" r="3" fill="none" stroke="#3a4552"/><circle cx="100" cy="70" r="0.8" fill="#3a4552"/><circle cx="100" cy="130" r="3" fill="none" stroke="#3a4552"/><circle cx="100" cy="130" r="0.8" fill="#3a4552"/><circle cx="130" cy="40" r="3" fill="none" stroke="#3a4552"/><circle cx="130" cy="40" r="0.8" fill="#3a4552"/><circle cx="130" cy="70" r="3" fill="none" stroke="#3a4552"/><circle cx="130" cy="70" r="0.8" fill="#3a4552"/><circle cx="130" cy="130" r="3" fill="none" stroke="#3a4552"/><circle cx="130" cy="130" r="0.8" fill="#3a4552"/><circle cx="130" cy="160" r="3" fill="none" stroke="#3a4552"/><circle cx="130" cy="160" r="0.8" fill="#3a4552"/><circle cx="190" cy="40" r="3" fill="none" stroke="#3a4552"/><circle cx="190" cy="40" r="0.8" fill="#3a4552"/><circle cx="190" cy="70" r="3" fill="none" stroke="#3a4552"/><circle cx="190" cy="70" r="0.8" fill="#3a4552"/><circle cx="190" cy="130" r="3" fill="none" stroke="#3a4552"/><circle cx="190" cy="130" r="0.8" fill="#3a4552"/><circle cx="190" cy="160" r="3" fill="none" stroke="#3a4552"/><circle cx="190" cy="160" r="0.8" fill="#3a4552"/><circle cx="220" cy="70" r="3" fill="none" stroke="#3a4552"/><circle cx="220" cy="70" r="0.8" fill="#3a4552"/><circle cx="220" cy="130" r="3" fill="none" stroke="#3a4552"/><circle cx="220" cy="130" r="0.8" fill="#3a4552"/>` + T(160, 10, 'magnetic field ⊙ out of the page', 'middle') +
    lead(78, 97, 164, 6) + T(246, 104, '6 mm lead') +
    trk('M126 182 A260 260 0 0 1 150 103', '#ff7a7a', 2) + trk('M150 97 A62 62 0 0 1 204 52', '#ff7a7a', 2) +
    `<path d="M199 56 L206 50" stroke="#ff7a7a" stroke-width="1.2" marker-end="url(#arR)"/>` +
    `<defs><marker id="arR" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L6 3L0 6z" fill="#ff7a7a"/></marker></defs>` +
    T(142, 160, '63 MeV', 'end', '#ff9a9a') + T(214, 50, '23 MeV:', 'start', '#ff9a9a') + T(214, 61, 'slowed, bends more', 'start', '#cfd6de')),
  blackett: svg(
    `<rect x="100" y="8" width="120" height="14" rx="7" fill="#1a2430" stroke="#8fc8ff"/>${T(226, 18, 'Geiger counter')}` +
    `<circle cx="160" cy="100" r="62" fill="#07090c" stroke="#59626e"/>` + lead(100, 92, 120, 8) + T(226, 99, 'lead') +
    `<rect x="100" y="178" width="120" height="14" rx="7" fill="#1a2430" stroke="#8fc8ff"/>${T(226, 188, 'Geiger counter')}` +
    trk('M158 4 L159 92', '#cfd6de', 1.8) + T(166, 56, 'cosmic ray', 'start', '#cfd6de') +
    [-26, -14, -5, 6, 15, 27].map((k, i) => trk(`M159 100 Q${159 + k * 0.6} 130 ${159 + k * 1.6 + (i % 2 ? 10 : -10)} 158`, i % 2 ? '#ff7a7a' : '#7dff9a', 1.3)).join('') +
    `<path d="M70 22 L70 186" stroke="#8fc8ff" stroke-dasharray="3 3"/>${T(8, 96, 'both fire:')}${T(8, 107, 'photo taken')}` +
    T(250, 150, 'e⁺', 'start', '#ff9a9a') + T(250, 162, 'e⁻', 'start', '#9affb0')),
  rochester: svg(
    `<rect x="40" y="20" width="240" height="160" rx="6" fill="#07090c" stroke="#59626e"/>` + lead(40, 56, 240, 20) + T(272, 69, '3 cm lead', 'end', '#cfd6de') +
    trk('M150 22 L156 56', '#cfd6de', 1.8) + T(146, 38, 'cosmic ray', 'end', '#cfd6de') +
    trk('M157 76 L120 178', '#b88cff') + trk('M157 76 L196 178', '#b88cff') +
    line('M157 76 L178 118', '#8fc8ff', 1.2, '3 3') + T(186, 100, 'K⁰: neutral, no track', 'start', '#8fc8ff') +
    trk('M178 118 Q164 150 150 174', '#ff7a7a') + trk('M178 118 Q206 146 240 160', '#7dff9a') +
    T(154, 176, 'π⁺', 'start', '#ff9a9a') + T(244, 158, 'π⁻', 'start', '#9affb0') + T(214, 128, '← the V', 'start', '#ffd34d')),
  bubble: svg(
    `<rect x="40" y="40" width="200" height="110" rx="14" fill="#07090c" stroke="#59626e"/>${T(140, 166, 'liquid hydrogen, −247 °C', 'middle')}` +
    `<rect x="250" y="70" width="40" height="50" fill="#1a2430" stroke="#8fc8ff"/><path d="M250 95 h-10" stroke="#8fc8ff"/>${T(270, 132, 'piston', 'middle')}` +
    `<circle cx="80" cy="22" r="8" fill="none" stroke="#cfd6de"/><circle cx="200" cy="22" r="8" fill="none" stroke="#cfd6de"/>${T(140, 26, 'cameras', 'middle')}` +
    trk('M4 80 L120 84', '#4dffd9') + trk('M4 96 L238 100', '#4dffd9') + trk('M4 112 L238 116', '#4dffd9') +
    trk('M120 84 Q170 60 236 52', '#b88cff', 1.3) + trk('M120 84 Q180 98 236 124', '#ff7a7a', 1.3) + trk('M150 108 q10 -6 6 -12 q-6 -4 -8 2 q0 6 6 4', '#ffd34d', 1.1) +
    T(8, 74, 'K⁻ beam →', 'start', '#4dffd9') + T(114, 74, 'collision', 'end', '#cfd6de') + T(300, 190, 'field ⊙ 1.5 T', 'end')),
  rutherford: svg(
    `<circle cx="170" cy="100" r="78" fill="none" stroke="#2a323b" stroke-dasharray="3 4"/>` +
    `<rect x="20" y="88" width="34" height="24" fill="#3a3f46" stroke="#6b7480"/><rect x="26" y="96" width="8" height="8" fill="#ffb066"/>${T(37, 126, 'alpha source', 'middle')}` +
    line('M54 100 H168', '#ffb066', 1.2, '3 3') + `<rect x="168" y="70" width="4" height="60" fill="#ffd34d"/>${T(170, 144, 'gold foil', 'middle', '#ffd34d')}` +
    line('M172 100 H246', '#ffb066', 1, '3 3') + line('M172 100 L222 44', '#ffb066', 1, '3 3') + line('M170 100 L118 52', '#ffb066', 1, '3 3') +
    `<g transform="translate(222 44) rotate(-48)"><rect x="-2" y="-9" width="4" height="18" fill="#8fc8ff"/><rect x="2" y="-6" width="34" height="12" fill="#59626e"/></g>` +
    T(270, 140, 'microscope:', 'middle', '#8fc8ff') + T(270, 151, 'turns around', 'middle', '#8fc8ff') +
    T(96, 44, 'rare: bounced back', 'middle', '#ff9a9a')),
  spark: svg(
    `<rect x="76" y="14" width="160" height="10" rx="3" fill="#1a2430" stroke="#8fc8ff"/>${T(242, 22, 'scintillator')}` +
    Array.from({ length: 11 }, (_, i) => `<rect x="76" y="${34 + i * 12.6}" width="160" height="3" fill="#59626e"/>`).join('') +
    `<rect x="76" y="176" width="160" height="10" rx="3" fill="#1a2430" stroke="#8fc8ff"/>${T(242, 184, 'scintillator')}` +
    line('M128 6 L188 194', '#40bfff', 1, '3 4') + T(124, 10, 'muon', 'end', '#40bfff') +
    Array.from({ length: 10 }, (_, i) => { const y = 37 + i * 12.6, x = 128 + (y + 4.8 - 6) * 60 / 188; return `<path d="M${x} ${y} l1.2 3 l-1.6 3 l1 3.6" stroke="#ff7a3d" stroke-width="2" fill="none"/>`; }).join('') +
    `<path d="M62 19 V181" stroke="#8fc8ff" stroke-dasharray="3 3"/>${T(6, 96, 'both fire:')}${T(6, 107, '10 kV')}` +
    T(242, 100, 'neon gas')),
  emulsion: svg(
    `<path d="M40 150 L120 120 L290 120 L210 150 Z" fill="#e2dbc6" stroke="#8a8270"/><path d="M40 150 L40 158 L210 158 L210 150 M210 158 L290 128 L290 120" fill="none" stroke="#8a8270"/>` +
    T(160, 176, 'glass plate with 0.6 mm of emulsion', 'middle') +
    `<path d="M150 30 L150 90" stroke="#59626e" stroke-width="16"/><path d="M142 90 h16 l-4 14 h-8 z" fill="#59626e"/>${T(166, 44, 'microscope', 'start')}` +
    `<path d="M90 140 L150 134" stroke="#1c160e" stroke-width="2.2"/><path d="M150 134 L196 128" stroke="#1c160e" stroke-width="1.6"/>` +
    T(100, 114, 'π comes in', 'middle', '#cfd6de') + T(198, 114, 'μ: 0.6 mm', 'middle', '#cfd6de') +
    T(16, 24, 'left for weeks', 'start') + T(16, 35, 'on a mountain', 'start')),
  scint: svg(
    `<circle cx="40" cy="100" r="5" fill="#ffb066"/>${T(40, 122, 'γ source', 'middle')}` + line('M46 100 L116 96', '#ffb066', 1.2, '4 4') +
    `<rect x="110" y="60" width="80" height="80" fill="rgba(90,110,220,0.35)" stroke="#9aa6b2"/>${T(150, 54, 'NaI crystal', 'middle')}` +
    `<circle cx="130" cy="95" r="7" fill="rgba(210,200,255,0.9)"/><path d="M130 95 L168 118" stroke="#ffb066" stroke-dasharray="3 3"/><circle cx="168" cy="118" r="10" fill="rgba(210,200,255,0.9)"/>` +
    T(150, 160, 'light flashes', 'middle', '#cfd6de') +
    `<rect x="190" y="70" width="50" height="60" fill="#3a4250"/>${T(215, 146, 'photomultiplier', 'middle')}` +
    `<path d="M240 100 H258 l3 -30 l6 30 H300" stroke="#7fd4ff" fill="none"/>${T(270, 60, 'height = energy', 'middle', '#7fd4ff')}`),
  superk: svg(
    `<rect x="70" y="16" width="150" height="168" rx="4" fill="#06121f" stroke="#59626e"/>${T(145, 196, '50,000 t of water · 11,146 light sensors', 'middle')}` +
    Array.from({ length: 14 }, (_, i) => `<circle cx="70" cy="${24 + i * 12}" r="3" fill="#2a323b"/><circle cx="220" cy="${24 + i * 12}" r="3" fill="#2a323b"/>`).join('') +
    line('M120 150 L170 70', '#40bfff', 1.6) + T(116, 160, 'muon', 'end', '#40bfff') +
    `<path d="M170 70 L208 24 M170 70 L220 54" stroke="#4da6ff" stroke-width="1" opacity="0.8"/><path d="M150 102 L196 16 M150 102 L220 74" stroke="#4da6ff" stroke-width="1" opacity="0.5"/>` +
    `<path d="M220 24 V76" stroke="#7fd4ff" stroke-width="4"/>${T(226, 44, 'ring of light', 'start', '#7fd4ff')}${T(226, 55, 'on the wall', 'start', '#7fd4ff')}` +
    T(14, 40, '1 km of rock', 'start') + T(14, 51, 'above', 'start')),
  timepix: svg(
    // chip drawn at x 30..210 so the labels on its right fit inside the 320-wide picture
    `<rect x="30" y="70" width="180" height="22" fill="#4a5664" stroke="#8a96a4"/>${T(216, 84, 'silicon, 0.3 mm')}` +
    Array.from({ length: 12 }, (_, i) => `<circle cx="${38 + i * 14.9}" cy="97" r="3" fill="#c0a060"/>`).join('') + T(216, 100, 'bump bonds') +
    `<rect x="30" y="102" width="180" height="16" fill="#1f5f3a" stroke="#3f8f5a"/>${T(216, 113, 'readout chip:')}${T(216, 124, '256 × 256 pixels')}` +
    line('M120 20 L140 92', '#40bfff', 1.4) + T(116, 18, 'particle', 'end', '#40bfff') +
    `<path d="M136 80 L130 96 M136 80 L142 96" stroke="#ffd34d" stroke-dasharray="2 2"/>${T(150, 60, 'charge drifts to the pixels', 'start', '#ffd34d')}` +
    `<rect x="126" y="102" width="16" height="16" fill="#e63c28" opacity="0.8"/>${T(134, 140, 'each pixel measures its energy', 'middle', '#cfd6de')}`),
  drift: svg(
    `<circle cx="110" cy="100" r="80" fill="#0a0d12" stroke="#9aa6b2" stroke-width="3"/>${T(110, 196, 'gas tube, 3 cm wide', 'middle')}` +
    `<circle cx="110" cy="100" r="2.5" fill="#ffd34d"/>${T(124, 92, 'wire', 'start', '#ffd34d')}` +
    line('M60 10 L150 190', '#40bfff', 1.2, '3 4') + T(56, 18, 'muon', 'end', '#40bfff') +
    [[70, 30], [80, 50], [90, 70], [100, 90], [118, 126], [128, 146], [138, 166]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#7dff9a"/><path d="M${x} ${y} L${110 + (x - 110) * 0.25} ${100 + (y - 100) * 0.25}" stroke="#7dff9a" stroke-opacity="0.5" marker-end="url(#ar)"/>`).join('') +
    `<circle cx="110" cy="100" r="12" fill="none" stroke="#8fc8ff" stroke-dasharray="2 2"/>` +
    `<path d="M112 100 H230" stroke="#59626e"/><path d="M230 88 l18 12 l-18 12 z" fill="none" stroke="#8fc8ff"/>${T(239, 80, 'amplifier', 'middle')}` +
    `<path d="M250 100 H268 l4 -18 l4 26 l4 -8 H300" fill="none" stroke="#7dff9a"/>${T(284, 124, 'signal', 'middle')}` +
    T(200, 52, 'first electron in:', 'start', '#cfd6de') + T(200, 63, 'closest distance', 'start', '#cfd6de')),
};
