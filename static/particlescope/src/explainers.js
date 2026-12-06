// "How it works" cards: three short cards per experiment, shown over the simulation the first time it is
// opened (and again from the ? button). 1 = the principle, 2 = how to read what you see, 3 = one thing to try.
// Each card: a simple drawing (inline SVG, 320 x 180, light animation where motion is the point) and ~30 words.
// Colours of particles follow the Identify legend: muon #40bfff, electron #59ff59, alpha #ff8026.

const MU = '#40bfff', EL = '#59ff59', AL = '#ff8026', GREY = '#59626e', TXT = '#9aa6b2';
const svg = (body) => `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg" role="img">${body}</svg>`;
const T = (x, y, s, c = TXT, a = 'middle', size = 10) => `<text x="${x}" y="${y}" fill="${c}" font-size="${size}" text-anchor="${a}" font-family="system-ui,sans-serif">${s}</text>`;
// a droplet track: a row of dots along a path
const drops = (d, c, w = 2.2, gap = 3.4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="0.1 ${gap}" stroke-linecap="round"/>`;
const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();   // fixed pattern

// ---- cloud chamber, card 1: a particle passes, ions appear along its path, droplets grow on them ----------
function cloudPrinciple() {
  const D = 5;                                     // seconds per loop
  const x0 = 20, y0 = 150, x1 = 300, y1 = 40;      // particle path
  let mol = '';
  for (let i = 0; i < 34; i++) mol += `<circle cx="${(12 + rnd() * 296).toFixed(0)}" cy="${(14 + rnd() * 152).toFixed(0)}" r="2.2" fill="none" stroke="${GREY}"/>`;
  let ions = '', dropsG = '';
  for (let k = 1; k <= 9; k++) {
    const f = k / 10, x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f, tPass = (0.32 * f).toFixed(3);
    const ox = 5 * Math.sin(k * 2.3), oy = 5 * Math.cos(k * 1.7);
    const show = `<animate attributeName="opacity" dur="${D}s" repeatCount="indefinite" keyTimes="0;${tPass};${(+tPass + 0.02).toFixed(3)};0.62;0.66;1" values="0;0;1;1;0;0"/>`;
    ions += `<g opacity="0">${show}<text x="${(x + ox).toFixed(1)}" y="${(y + oy).toFixed(1)}" fill="#ffb066" font-size="10" text-anchor="middle" font-family="system-ui">+</text>` +
      `<text x="${(x - ox).toFixed(1)}" y="${(y - oy + 3).toFixed(1)}" fill="#8fc8ff" font-size="11" text-anchor="middle" font-family="system-ui">−</text></g>`;
    dropsG += `<circle cx="${(x + ox * 0.6).toFixed(1)}" cy="${(y + oy * 0.6).toFixed(1)}" r="0" fill="#eaf4ff">` +
      `<animate attributeName="r" dur="${D}s" repeatCount="indefinite" keyTimes="0;0.55;0.68;0.92;1" values="0;0;4;4;0"/></circle>`;
  }
  return svg(
    `<rect width="320" height="180" fill="#05070a"/>${mol}` +
    `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="${MU}" stroke-width="1" stroke-dasharray="2 5" opacity="0.35"/>` + ions + dropsG +
    `<circle r="4.5" fill="${MU}"><animateMotion dur="${D}s" repeatCount="indefinite" path="M${x0} ${y0} L${x1} ${y1}" keyPoints="0;1;1" keyTimes="0;0.32;1" calcMode="linear"/>` +
    `<animate attributeName="opacity" dur="${D}s" repeatCount="indefinite" keyTimes="0;0.31;0.33;1" values="1;1;0;0"/></circle>` +
    T(40, 172, 'charged particle', MU, 'start') + T(236, 172, '○ air molecules', TXT, 'start') +
    `<rect x="10" y="10" width="150" height="20" fill="#05070a"/>` +
    `<g opacity="0"><animate attributeName="opacity" dur="${D}s" repeatCount="indefinite" keyTimes="0;0.2;0.24;0.54;0.58;1" values="0;0;1;1;0;0"/>${T(16, 24, '1. ions (+ −) left behind', '#cfd6de', 'start', 11)}</g>` +
    `<g opacity="0"><animate attributeName="opacity" dur="${D}s" repeatCount="indefinite" keyTimes="0;0.6;0.64;0.92;0.96;1" values="0;0;1;1;0;0"/>${T(16, 24, '2. droplets grow on the ions', '#eaf4ff', 'start', 11)}</g>`);
}

// ---- cloud chamber, card 2: the three signatures, in Identify colours ------------------------------------
function cloudSignatures() {
  const box = (x, label, sub, c, body) => `<rect x="${x}" y="10" width="96" height="120" rx="6" fill="#07090c" stroke="#1d242c"/>${body}` +
    T(x + 48, 148, label, c, 'middle', 11) + T(x + 48, 162, sub, TXT, 'middle', 9);
  return svg(
    box(8, 'muon', 'cosmic ray', MU, drops('M40 30 L46 52', MU) + drops('M70 70 L75 90', MU) + drops('M22 112 L94 98', MU, 2, 3.6)) +
    box(112, 'alpha', 'radon in the air', AL, drops('M136 104 L176 46', AL, 5.5, 2.2)) +
    box(216, 'electron', 'knocked out by γ rays', EL, drops('M232 112 q10 -14 22 -12 q10 2 6 -14 q-4 -14 12 -18 q14 -4 10 -22 q-2 -10 10 -14', EL, 1.6, 3.4)));
}

// An electron (negative) in a field pointing out of the screen turns anticlockwise and spirals inwards as it
// loses energy: comes in from below on the right of the centre, moving up.
function spiral(cx, cy, r0, r1, turns) {
  let d = `M${cx + r0} ${cy + 50} L${cx + r0} ${cy}`;
  for (let i = 1, n = Math.round(turns * 48); i <= n; i++) {
    const f = i / n, th = -f * turns * 2 * Math.PI, r = r0 + (r1 - r0) * f;   // decreasing angle = anticlockwise on screen
    d += ` L${(cx + r * Math.cos(th)).toFixed(1)} ${(cy + r * Math.sin(th)).toFixed(1)}`;
  }
  return d;
}

// ---- cloud chamber, card 3: magnetic field off / on -----------------------------------------------------
function cloudField() {
  const panel = (x, title, body) => `<rect x="${x}" y="8" width="148" height="140" rx="6" fill="#07090c" stroke="#1d242c"/>${body}${T(x + 74, 166, title, '#cfd6de', 'middle', 11)}`;
  const B = (x) => [0, 1, 2].map((i) => [0, 1, 2].map((j) => `<circle cx="${x + 30 + i * 44}" cy="${32 + j * 46}" r="3" fill="none" stroke="#3a4250"/><circle cx="${x + 30 + i * 44}" cy="${32 + j * 46}" r="0.9" fill="#3a4250"/>`).join('')).join('');
  return svg(
    panel(8, 'field off', drops('M30 132 L70 30', MU) + drops('M96 128 L128 92', AL, 5, 2.2) + drops('M60 140 L140 60', EL, 1.6)) +
    panel(164, 'field on (1.5 T)', B(164) + drops('M178 134 L200 26', MU) + drops('M278 136 Q288 120 300 106', AL, 5, 2.2) +
      drops(spiral(238, 70, 22, 5, 2.3), EL, 1.6)) +
    T(160, 178, '⊙ field pointing out of the screen', '#5f6973', 'middle', 8));
}

// ---- shared bits for the other experiments --------------------------------------------------------------
const PI = '#b88cff', POS = '#ff5252', KA = '#4dffd9', PR = '#ff40cc', GOLD = '#ffd34d', BG = '#05070a';
const bg = `<rect width="320" height="180" fill="${BG}"/>`;
const lead = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#3a3f46" stroke="#6b7480"/>`;
const line = (d, c = GREY, w = 1.2, dash = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''} stroke-linecap="round"/>`;
const fieldDots = (x0, y0, nx, ny, dx, dy) => { let o = ''; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = x0 + i * dx, y = y0 + j * dy; o += `<circle cx="${x}" cy="${y}" r="3" fill="none" stroke="#2f3843"/><circle cx="${x}" cy="${y}" r="0.9" fill="#2f3843"/>`; } return o; };
// loop an attribute: keyTimes/values over D seconds
const anim = (attr, D, kt, v) => `<animate attributeName="${attr}" dur="${D}s" repeatCount="indefinite" keyTimes="${kt}" values="${v}"/>`;
const move = (D, path, kt = '0;0.5;1', kp = '0;1;1') => `<animateMotion dur="${D}s" repeatCount="indefinite" path="${path}" keyPoints="${kp}" keyTimes="${kt}" calcMode="linear"/>`;

// ---- Rutherford -----------------------------------------------------------------------------------------
function ruthPrinciple() {
  const D = 4, paths = ['M44 90 L160 90 L310 90', 'M44 90 L160 90 L310 98', 'M44 90 L160 90 L310 80', 'M44 90 L160 90 L300 120', 'M44 90 L160 90 L74 34'];
  const a = paths.map((p, i) => `<circle r="3" fill="${AL}" opacity="0">${move(D, p, '0;0.6;1', '0;1;1')}` +
    anim('opacity', D, `0;${(i * 0.04).toFixed(2)};${(i * 0.04 + 0.01).toFixed(2)};0.6;0.62;1`, '0;0;1;1;0;0') + `</circle>`).join('');
  return svg(bg + `<rect x="18" y="80" width="26" height="20" fill="#3a3f46"/>` + line('M44 90 H158', AL, 1, '3 4') + `<rect x="158" y="50" width="4" height="80" fill="${GOLD}"/>` +
    `<rect x="54" y="18" width="30" height="8" fill="#8fc8ff" transform="rotate(-30 69 22)"/>` +
    `<circle cx="70" cy="30" r="0" fill="#bfffc8">${anim('r', D, '0;0.6;0.66;0.8;1', '0;0;9;0;0')}</circle>` + a +
    T(31, 116, 'alpha source', AL) + T(160, 146, 'gold foil', GOLD) + T(160, 157, '0.4 µm thin', TXT, 'middle', 9) + T(96, 18, 'screen: a flash', '#bfffc8', 'start'));
}
function ruthModels() {
  const pud = `<circle cx="80" cy="82" r="52" fill="rgba(255,120,120,0.12)" stroke="#6b4a4a"/>` + [[60, 60], [98, 70], [72, 100], [104, 104], [84, 80], [54, 92]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#8fc8ff"/>`).join('') +
    [64, 82, 100].map((y) => line(`M8 ${y} L152 ${y + (y - 82) * 0.05}`, AL, 1.4, '3 3')).join('');
  const nuc = `<circle cx="240" cy="82" r="52" fill="none" stroke="#2f3843" stroke-dasharray="2 3"/><circle cx="240" cy="82" r="3.5" fill="${GOLD}"/>` +
    line('M168 60 L312 58', AL, 1.4, '3 3') + line('M168 104 L312 106', AL, 1.4, '3 3') + line('M168 88 Q232 86 300 132', AL, 1.4, '3 3') + line('M168 83 Q226 82 236 82 Q226 80 172 60', AL, 1.4, '3 3');
  return svg(bg + pud + nuc + T(80, 156, 'no nucleus: all pass through', '#ff9a9a') + T(240, 156, 'nucleus: a few bounce back', GOLD) +
    T(80, 170, 'soft charge spread out', TXT, 'middle', 9) + T(240, 170, 'tiny, heavy, charged centre', TXT, 'middle', 9));
}
function ruthAngles() {
  const cx = 130, cy = 112, R = 62, at = (deg, r = R) => [cx + r * Math.cos(deg * Math.PI / 180), cy - r * Math.sin(deg * Math.PI / 180)];
  const scope = (deg, label, n, rl = 42) => { const [x, y] = at(deg); return `<g transform="rotate(${-deg} ${x} ${y})"><rect x="${x - 2}" y="${y - 7}" width="4" height="14" fill="#8fc8ff"/><rect x="${x + 2}" y="${y - 4}" width="18" height="8" fill="#59626e"/></g>` +
    T(at(deg, R + rl)[0], at(deg, R + rl)[1] - 2, label, '#e8eef5', 'middle', 10) + T(at(deg, R + rl)[0], at(deg, R + rl)[1] + 10, n, GOLD, 'middle', 10); };
  return svg(bg + `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#2a323b"/>` + `<rect x="${cx - 1.5}" y="${cy - 24}" width="3" height="48" fill="${GOLD}"/>` +
    line(`M20 ${cy} H${cx}`, AL, 1, '3 4') + scope(15, '15°', '1200 / min', 58) + scope(60, '60°', '5 / min') + scope(150, '150°', '0.4 / min') +
    T(312, 150, 'drag the microscope', '#cfd6de', 'end', 11) + T(312, 164, 'behind: rare flashes', TXT, 'end', 9));
}

// ---- Anderson (as in the scene: lead plate upright, field out of the screen) -------------------------------
function andersonPrinciple() {
  return svg(bg + fieldDots(30, 24, 7, 4, 44, 40) + line('M20 120 Q150 92 300 104', '#eaf4ff', 2.2, '0.1 4') + line('M20 150 Q90 120 128 176', '#eaf4ff', 2.2, '0.1 4') +
    T(296, 96, 'fast: gentle curve', '#cfd6de', 'end') + T(136, 172, 'slow: tight curve', '#cfd6de', 'start') + T(160, 14, '⊙ magnetic field 1.5 T, out of the screen', TXT, 'middle', 9));
}
function andersonTrack() {
  return svg(bg + lead(150, 10, 8, 160) + T(154, 178, '6 mm lead', TXT, 'middle', 9) +
    drops('M14 140 Q86 70 150 66', POS, 2.2, 3.6) + drops('M158 66 Q214 66 240 140', POS, 2.2, 3.6) +
    T(70, 132, '63 MeV', '#ff9a9a') + T(240, 158, '23 MeV', '#ff9a9a') + line('M196 36 H262', '#cfd6de', 1.2) + `<path d="M262 32 L270 36 L262 40z" fill="#cfd6de"/>` +
    T(230, 28, 'it lost energy in the lead:', '#cfd6de', 'middle', 9) + T(286, 50, 'so it went this way', '#cfd6de', 'end', 9));
}
function andersonCharge() {
  return svg(bg + fieldDots(30, 24, 7, 4, 44, 40) + lead(150, 10, 8, 160) + drops('M158 90 Q214 90 240 164', POS, 2.4, 3.4) + drops('M158 90 Q214 90 240 16', EL, 1.6, 4) +
    T(228, 177, 'positive: bends down', '#ff9a9a', 'end', 10) + T(222, 24, 'an electron', '#9affb0', 'end', 10) + T(222, 36, 'would bend up', '#9affb0', 'end', 10) +
    drops('M20 90 L150 90', POS, 2.4, 3.4) + T(80, 80, 'thin track: as light', '#cfd6de', 'middle', 9) + T(80, 104, 'as an electron', '#cfd6de', 'middle', 9));
}

// ---- Blackett -----------------------------------------------------------------------------------------------
function pairPrinciple() {
  return svg(bg + fieldDots(30, 24, 7, 4, 44, 40) + `<path d="M10 90 q8 -10 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0" fill="none" stroke="${GOLD}" stroke-width="1.6"/>` +
    `<circle cx="126" cy="90" r="7" fill="#3a3f46" stroke="#6b7480"/>` + drops('M134 90 Q220 88 262 34', EL, 1.8) + drops('M134 90 Q220 92 262 146', POS, 1.8) +
    T(60, 76, 'gamma ray', GOLD) + T(126, 112, 'lead nucleus', TXT, 'middle', 9) + T(270, 30, 'e⁻', '#9affb0', 'start', 12) + T(270, 156, 'e⁺', '#ff9a9a', 'start', 12) +
    T(214, 94, 'energy → matter', '#cfd6de', 'middle', 9));
}
function showerFan(tally) {
  const k = [-30, -20, -11, -4, 4, 11, 20, 30];
  const tr = k.map((a, i) => { const q = i % 2 ? 1 : -1, y = 90 + a * 1.6, bend = q * (14 + Math.abs(a) * 0.4); /* field out of the screen: positrons (q > 0) turn clockwise, i.e. down */ return drops(`M150 90 Q230 ${90 + a * 0.9} 300 ${y + bend}`, q > 0 ? POS : EL, 1.6, 3.6); }).join('');
  return svg(bg + lead(136, 10, 14, 160) + drops('M10 92 L136 90', EL, 1.8) + tr + T(143, 178, 'lead', TXT, 'middle', 9) + T(60, 80, 'cosmic-ray electron', '#9affb0', 'middle', 9) +
    (tally ? T(306, 18, '4 bend up (−)', '#9affb0', 'end', 10) + T(306, 172, '4 bend down (+)', '#ff9a9a', 'end', 10) : T(240, 18, 'a shower of e⁺ e⁻ pairs', '#cfd6de', 'middle', 10)));
}

// ---- Rochester ----------------------------------------------------------------------------------------------
function vPrinciple() {
  return svg(bg + line('M20 120 L170 74', '#8fc8ff', 1.2, '3 4') + drops('M170 74 Q240 40 304 30', PI, 1.8) + drops('M170 74 Q240 96 304 132', PI, 1.8) +
    T(80, 130, 'neutral particle: no track', '#8fc8ff') + T(232, 160, 'decays into two charged ones:', '#cfd6de', 'middle', 10) + T(232, 172, 'they appear from nowhere', '#cfd6de', 'middle', 10));
}
function vScene() {
  return svg(bg + lead(40, 10, 26, 160) + T(53, 178, '3 cm lead', TXT, 'middle', 9) + drops('M66 90 L300 78', PI, 1.6) + drops('M66 94 L300 112', PI, 1.6) + drops('M66 92 L300 96', PI, 1.4) +
    line('M66 80 L178 36', '#8fc8ff', 1.1, '3 4') + drops('M178 36 Q240 20 304 14', PI, 1.8) + drops('M178 36 Q236 42 300 60', PI, 1.8) +
    T(150, 28, 'the “V”', GOLD, 'end', 11) + T(120, 70, 'invisible kaon (drawn here only)', '#8fc8ff', 'start', 9) + T(200, 130, 'shower from the lead', '#cfd6de', 'middle', 9));
}
function vCharges() {
  return svg(bg + fieldDots(30, 24, 7, 4, 44, 40) + line('M20 150 L120 90', '#8fc8ff', 1.1, '3 4') + drops('M120 90 Q200 84 290 30', PI, 2) + drops('M120 90 Q206 96 284 160', PI, 2) +
    T(300, 24, 'π⁻ bends up', PI, 'end', 11) + T(290, 150, 'π⁺ bends down', PI, 'end', 11) + T(160, 14, '⊙ field out of the screen · Identify: pions are purple', TXT, 'middle', 9));
}

// ---- nuclear emulsion ---------------------------------------------------------------------------------------
function emulsionPrinciple() {
  let grains = ''; for (let i = 0; i < 16; i++) { const x = 84 + 162 * i / 15; grains += `<circle cx="${x.toFixed(1)}" cy="${(172 - 0.32 * (x - 40)).toFixed(1)}" r="2" fill="#1c160e"/>`; }
  return svg(bg + `<rect x="20" y="104" width="280" height="56" fill="#e2dbc6"/>` + line('M40 172 L290 92', '#8fc8ff', 1.2, '3 4') + grains +
    `<rect x="140" y="20" width="22" height="46" fill="#59626e"/><rect x="134" y="66" width="34" height="10" fill="#6b7480"/>` +
    T(306, 168, 'photographic emulsion, 0.6 mm', TXT, 'end', 9) + T(176, 40, 'microscope', '#cfd6de', 'start') + T(37, 176, 'particle', '#8fc8ff', 'end', 10) + T(226, 100, 'black silver grains', '#cfd6de', 'end', 9));
}
function emulsionChain() {
  return svg(bg + `<circle cx="150" cy="90" r="82" fill="#e2dbc6"/>` + `<path d="M74 120 Q110 108 150 96" stroke="#1c160e" stroke-width="3.6" fill="none"/><path d="M150 96 Q180 74 210 52" stroke="#1c160e" stroke-width="2.4" fill="none"/>` +
    drops('M210 52 L226 24', '#1c160e', 1.4, 4) + T(96, 104, 'π', '#7a3b10', 'middle', 13) + T(196, 82, 'μ', '#7a3b10', 'middle', 13) + T(236, 40, 'e', '#7a3b10', 'middle', 12) +
    T(314, 120, 'muon: always', '#cfd6de', 'end', 10) + T(314, 132, '~0.6 mm', '#cfd6de', 'end', 10) + T(314, 160, 'or a π⁻ “star”', TXT, 'end', 9) +
    [[-1, -0.4], [0.6, -1], [1, 0.5], [-0.3, 1]].map(([dx, dy]) => `<path d="M286 172 l${dx * 14} ${dy * 10}" stroke="#cfd6de" stroke-width="1.4"/>`).join(''));
}
function emulsionMeasure() {
  let ticks = ''; for (let i = 0; i <= 6; i++) ticks += `<path d="M${40 + i * 40} 120 v${i % 6 ? 6 : 10}" stroke="#cfd6de"/>` + (i ? T(40 + i * 40, 140, `${i * 100}`, TXT, 'middle', 9) : T(40, 140, '0 µm', TXT, 'middle', 9));
  return svg(bg + `<rect x="20" y="50" width="280" height="56" rx="6" fill="#e2dbc6"/>` + `<path d="M40 82 Q140 76 280 74" stroke="#1c160e" stroke-width="2.6" fill="none"/>` +
    line('M40 120 H280', '#cfd6de', 1.2) + ticks + T(160, 40, 'μ track: about 600 µm every time', '#cfd6de', 'middle', 11) + T(160, 166, 'use the 100 µm scale bar on the screen', TXT, 'middle', 9));
}

// ---- NaI(Tl) scintillator -----------------------------------------------------------------------------------
function scintPrinciple() {
  const D = 3.5;
  let rays = ''; for (let i = 0; i < 7; i++) { const a = -0.6 + i * 0.2; rays += `<path d="M150 90 L${(150 + 70 * Math.cos(a)).toFixed(0)} ${(90 + 70 * Math.sin(a)).toFixed(0)}" stroke="#b8a8ff" stroke-width="1" opacity="0">${anim('opacity', D, '0;0.4;0.45;0.7;1', '0;0;0.8;0;0')}</path>`; }
  const pulse = `<path d="M262 120 h10 l3 -40 l10 40 h20" fill="none" stroke="#7fb8ff" stroke-width="1.6" opacity="0">${anim('opacity', D, '0;0.5;0.55;0.95;1', '0;0;1;1;0')}</path>`;
  return svg(bg + `<circle cx="22" cy="90" r="5" fill="#ffb066"/>` + `<path d="M28 90 H150" stroke="#ffb066" stroke-dasharray="4 4" opacity="0.8"/>` +
    `<rect x="100" y="50" width="120" height="80" fill="rgba(90,110,220,0.35)" stroke="#9aa6b2"/>` + `<path d="M220 60 h20 l20 14 v32 l-20 14 h-20z" fill="#2a3240" stroke="#59626e"/>` +
    `<circle cx="150" cy="90" r="0" fill="rgba(225,215,255,0.9)">${anim('r', D, '0;0.38;0.42;0.6;1', '0;0;14;0;0')}</circle>` + rays + pulse +
    T(50, 80, 'gamma ray', '#ffb066') + T(160, 146, 'NaI crystal: a flash of light', '#cfd6de') + T(240, 146, 'photomultiplier', TXT, 'start', 9) + T(290, 70, 'pulse', '#7fb8ff', 'middle', 10));
}
function spectrumSketch() {
  return svg(bg + line('M30 150 H300 M30 150 V20', '#59626e', 1) +
    `<path d="M60 150 C70 112, 90 104, 110 106 C150 112, 180 116, 196 112 L204 150 M240 150 L244 30 L250 30 L254 150" fill="rgba(127,184,255,0.25)" stroke="#7fb8ff" stroke-width="1.4"/>` +
    T(247, 22, 'all its energy caught', GOLD, 'middle', 10) + T(150, 98, 'bounced out: only part caught', GOLD, 'middle', 10) + T(200, 164, 'Compton edge', TXT, 'middle', 9) +
    T(90, 164, 'backscatter', TXT, 'middle', 9) + T(300, 175, 'energy →', TXT, 'end', 9));
}
function twoSources() {
  const mini = (x, peaks, label) => line(`M${x} 140 H${x + 140} M${x} 140 V30`, '#59626e', 1) +
    `<path d="M${x + 6} 140 C${x + 20} 112, ${x + 50} 112, ${x + peaks[0] - 22} 118 ${peaks.map((p, i) => `L${x + p - 3} 140 L${x + p - 1} ${40 + i * 14} L${x + p + 2} ${40 + i * 14} L${x + p + 4} 140`).join(' ')}" fill="rgba(127,184,255,0.25)" stroke="#7fb8ff" stroke-width="1.3"/>` +
    T(x + 70, 160, label, '#cfd6de', 'middle', 11);
  return svg(bg + mini(14, [118], 'Cs-137: 662 keV') + mini(166, [96, 116], 'Co-60: 1173 + 1332 keV') + T(160, 176, 'each isotope has its own peaks: its fingerprint', TXT, 'middle', 9));
}

// ---- bubble chamber -----------------------------------------------------------------------------------------
function bubblePrinciple() {
  const D = 4.5;
  let b = ''; for (let k = 1; k <= 11; k++) { const f = k / 12, x = 20 + 280 * f, y = 118 - 40 * f; b += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="0" fill="none" stroke="#eaf4ff" stroke-width="1.2">${anim('r', D, `0;${(0.3 * f + 0.05).toFixed(2)};${(0.3 * f + 0.25).toFixed(2)};0.9;1`, '0;0;3.6;3.6;0')}</circle>`; }
  return svg(`<rect width="320" height="180" fill="#06121c"/>` + `<circle r="4" fill="${KA}">${move(D, 'M20 118 L300 78', '0;0.3;1', '0;1;1')}${anim('opacity', D, '0;0.29;0.31;1', '1;1;0;0')}</circle>` + b +
    T(160, 160, 'liquid hydrogen at −247 °C, just ready to boil', '#cfd6de', 'middle', 10) + T(160, 173, 'a charged particle leaves a line of tiny bubbles', TXT, 'middle', 9));
}
function bubbleEvent(expose) {
  const c = (col) => (expose ? col : '#eaf4ff');
  return svg(bg + fieldDots(30, 24, 7, 4, 44, 40) + drops('M4 60 L310 56', c(KA), 1.6) + drops('M4 140 L310 136', c(KA), 1.6) + drops('M4 100 L140 98', c(KA), 1.6) +
    drops('M140 98 Q220 84 310 40', c(PI), 1.6) + drops('M140 98 Q210 108 300 160', c(PR), 2.2) + drops('M140 98 Q200 92 240 70', c(PI), 1.6) +
    drops(spiral(200, 130, 12, 3, 2), c(EL), 1.2) + line('M140 98 L232 116', '#8fc8ff', 1, '2 4') + drops('M232 116 L300 112', c(PI), 1.4) + drops('M232 116 L296 128', c(PR), 1.8) +
    (expose ? T(10, 50, 'kaon beam', KA, 'start', 10) + T(296, 152, 'proton', PR, 'end', 10) + T(300, 34, 'pion', PI, 'end', 10) + T(216, 158, 'electron', EL, 'middle', 10)
      : T(10, 50, 'kaon beam →', '#cfd6de', 'start', 10) + T(140, 116, 'collision', '#cfd6de', 'middle', 10) + T(200, 158, 'spiral: slow electron', TXT, 'middle', 9) + T(270, 104, 'V: neutral decay', TXT, 'middle', 9)));
}

// ---- spark chamber ------------------------------------------------------------------------------------------
function sparkStack(animated) {
  const D = 3; let plates = '', sparks = '';
  for (let i = 0; i <= 8; i++) plates += `<rect x="104" y="${36 + i * 13}" width="136" height="2.4" fill="#59626e"/>`;
  for (let i = 0; i < 8; i++) {
    const y = 38.4 + i * 13, x = 166 + i * 2.6, z = `<path d="M${x} ${y} l1.5 3 l-2 3 l1.5 2.6" stroke="#ff7a3d" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    sparks += animated ? `<g opacity="0">${anim('opacity', D, '0;0.45;0.47;0.6;0.75;1', '0;0;1;1;0;0')}${z}</g>` : z;
  }
  return svg(bg + `<rect x="104" y="16" width="136" height="10" rx="3" fill="#1a2430" stroke="#8fc8ff"/><rect x="104" y="154" width="136" height="10" rx="3" fill="#1a2430" stroke="#8fc8ff"/>` + plates +
    (animated ? line('M162 4 L186 176', '#8fc8ff', 1, '2 4') + `<circle r="3" fill="${MU}">${move(D, 'M162 4 L186 176', '0;0.4;1', '0;1;1')}${anim('opacity', D, '0;0.39;0.41;1', '1;1;0;0')}</circle>` : '') + sparks +
    T(248, 24, 'counter', '#8fc8ff', 'start', 9) + T(248, 162, 'counter', '#8fc8ff', 'start', 9) + T(248, 90, 'metal plates', TXT, 'start', 9) + T(248, 101, 'in neon gas', TXT, 'start', 9) +
    (animated ? T(10, 80, 'both counters fire', '#cfd6de', 'start', 9) + T(10, 92, '→ high voltage', '#cfd6de', 'start', 9) + T(10, 104, '→ sparks', '#ff9a6a', 'start', 9)
      : T(10, 84, 'one spark', '#ff9a6a', 'start', 10) + T(10, 96, 'per gap', '#ff9a6a', 'start', 10) + T(10, 108, '= one muon', '#cfd6de', 'start', 10)));
}
function sparkListen() {
  const st = (x, dx) => { let o = ''; for (let i = 0; i <= 6; i++) o += `<rect x="${x}" y="${50 + i * 14}" width="60" height="2" fill="#59626e"/>`; for (let i = 0; i < 6; i++) o += `<path d="M${x + 28 + i * dx} ${52 + i * 14} l1 3 l-1.5 3 l1 3" stroke="#ff7a3d" stroke-width="2" fill="none"/>`; return o; };
  return svg(bg + st(20, 0.5) + st(100, 3) + st(180, -2) + `<path d="M262 80 h10 l14 -12 v44 l-14 -12 h-10z" fill="#cfd6de"/><path d="M292 78 q8 12 0 24 M298 72 q14 18 0 36" stroke="#cfd6de" fill="none" stroke-width="1.6"/>` +
    T(110, 160, 'mostly steep: muons rain down from above', TXT, 'middle', 9) + T(282, 132, 'crack!', '#ff9a6a', 'middle', 11) + T(282, 146, '~2 per second', TXT, 'middle', 9));
}

// ---- drift tubes --------------------------------------------------------------------------------------------
function driftPrinciple() {
  const D = 4.5, cx = 110, cy = 90, R = 70; let e = '';
  for (let k = 0; k < 7; k++) { const y = 36 + k * 18, x = 70 + (y - 8) * 20 / 164; e += `<circle r="2.4" fill="#59ff59">${move(D, `M${x} ${y} L${cx} ${cy}`, `0;${(0.12 + 0.05 * Math.abs(y - cy) / 20).toFixed(2)};${(0.3 + 0.08 * Math.hypot(x - cx, y - cy) / 20).toFixed(2)};1`, '0;0;1;1')}${anim('opacity', D, `0;0.1;0.12;${(0.3 + 0.08 * Math.hypot(x - cx, y - cy) / 20).toFixed(2)};${(0.32 + 0.08 * Math.hypot(x - cx, y - cy) / 20).toFixed(2)};1`, '0;0;1;1;0;0')}</circle>`; }
  return svg(bg + `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#0a0d12" stroke="#59626e" stroke-width="1.5"/><circle cx="${cx}" cy="${cy}" r="2" fill="#cfd6de"/>` +
    line(`M${cx - 40} 8 L${cx - 20} 172`, '#8fc8ff', 1, '2 4') + e +
    `<path d="M210 130 H240 l4 -50 l6 30 l8 -10 l6 30 H310" fill="none" stroke="#8fc8ff" stroke-width="1.5" opacity="0">${anim('opacity', D, '0;0.45;0.5;0.95;1', '0;0;1;1;0')}</path>` +
    T(cx + 10, cy + 16, 'wire', '#cfd6de', 'start', 10) + T(cx - 44, 176, 'muon', '#8fc8ff', 'end', 9) + T(26, 40, 'electrons', '#59ff59', 'start', 9) + T(26, 51, 'drift', '#59ff59', 'start', 9) + T(260, 70, 'pulse', '#8fc8ff', 'middle', 10));
}
function driftCircles() {
  const tubes = [[70, 60, 22], [130, 60, 8], [190, 60, 14], [100, 120, 18], [160, 120, 4], [220, 120, 24]];
  return svg(bg + '<g transform="translate(-18 0)">' + tubes.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="28" fill="#0a0d12" stroke="#59626e"/><circle cx="${x}" cy="${y}" r="1.4" fill="#9aa6b2"/>`).join('') +
    line('M40 4 L250 176', GOLD, 1.6) + [[70, 60], [130, 60], [100, 120], [160, 120], [190, 60], [220, 120]].map(([x, y]) => { const d = Math.abs(168 * (x - 40) - 210 * (y - 4)) / Math.hypot(168, 210); return d < 28 ? `<circle cx="${x}" cy="${y}" r="${d.toFixed(1)}" fill="none" stroke="#8fc8ff"/>` : ''; }).join('') + '</g>' +
    T(242, 40, 'circle: muon’s', '#8fc8ff', 'start', 9) + T(242, 51, 'distance to wire', '#8fc8ff', 'start', 9) + T(242, 150, 'track touches', GOLD, 'start', 9) + T(242, 161, 'every circle', GOLD, 'start', 9));
}
function driftPulses() {
  const tr = (y, t, label) => `<path d="M40 ${y} H${40 + t} l2 -18 l6 12 l6 -6 l6 12 H300" fill="none" stroke="#8fc8ff" stroke-width="1.4"/>` + line(`M${41 + t} ${y + 3} V${y - 22}`, GOLD, 1, '2 2') + T(36, y + 3, label, TXT, 'end', 9);
  return svg(bg + tr(50, 20, 'near') + tr(100, 110, 'middle') + tr(150, 220, 'far') + line('M40 166 H300', '#59626e', 1) + T(40, 177, '0', TXT, 'middle', 9) + T(260, 177, '700 ns', TXT, 'middle', 9) +
    T(170, 16, 'the farther from the wire, the later the pulse', '#cfd6de', 'middle', 10) + T(255, 142, 'time measured', GOLD, 'end', 9));
}

// ---- Super-Kamiokande ---------------------------------------------------------------------------------------
function skPrinciple() {
  // a muon going straight down, stopping at y = 104: light leaves every point of the track at 42 degrees
  // (cos θ = 1/n, water n = 1.33), so on the floor it lights a ring between the radii from the start and the end
  const x = 160, y0 = 26, y1 = 104, floor = 166, t = Math.tan(42 * Math.PI / 180), rOut = (floor - y0) * t, rIn = (floor - y1) * t;
  let sensors = '';
  for (let i = 0; i < 15; i++) { const sx = 34 + i * 18, d = Math.abs(sx - x), on = d >= rIn - 6 && d <= Math.min(rOut, 126) + 6;
    sensors += `<circle cx="${sx}" cy="${floor}" r="3.4" fill="${on ? `hsl(${200 - (d - rIn) * 0.8},95%,60%)` : '#2a3a4a'}"/><circle cx="${sx}" cy="14" r="3" fill="#2a3a4a"/>`; }
  const cl = (a, b) => Math.max(34, Math.min(286, a + b));
  return svg(`<rect width="320" height="180" fill="#04101c"/>` + `<rect x="30" y="14" width="260" height="152" fill="none" stroke="#2a323b"/>` +
    `<path d="M${x} ${y0} L${cl(x, -rOut)} ${floor} L${cl(x, -rIn)} ${floor} L${x} ${y1} L${cl(x, rIn)} ${floor} L${cl(x, rOut)} ${floor}z" fill="rgba(80,150,255,0.16)"/>` +
    [y0, (y0 + y1) / 2, y1].map((y) => line(`M${x} ${y} L${x - (floor - y) * t} ${floor} M${x} ${y} L${x + (floor - y) * t} ${floor}`, '#6fb0ff', 0.8)).join('') +
    line(`M${x} ${y0} L${x} ${y1}`, '#7fd4ff', 2.8) + sensors +
    T(x + 8, y0 + 8, 'muon', '#7fd4ff', 'start', 10) + T(x + 8, y1 + 2, 'stops', TXT, 'start', 9) +
    T(160, 178, 'light sensors light up in a ring', TXT, 'middle', 9) + T(42, 34, 'blue light at 42°', '#6fb0ff', 'start', 9) + T(42, 46, '(Cherenkov)', TXT, 'start', 9));
}
function skRings() {
  const ring = (cx, cy, r, fuzz, hue) => { let o = ''; for (let i = 0; i < 40; i++) { const a = i / 40 * 2 * Math.PI, rr = r + fuzz * (rnd() - 0.5) * 2; o += `<circle cx="${(cx + rr * Math.cos(a)).toFixed(1)}" cy="${(cy + rr * Math.sin(a)).toFixed(1)}" r="1.8" fill="hsl(${hue + 30 * Math.sin(a)},95%,60%)"/>`; } return o; };
  return svg(bg + [[55, 'muon: sharp ring'], [160, 'electron: fuzzy ring'], [265, 'π⁰: two rings']].map(([x, l]) => `<rect x="${x - 48}" y="14" width="96" height="120" rx="6" fill="#07090c" stroke="#1d242c"/>` + T(x, 150, l, '#cfd6de', 'middle', 10)).join('') +
    ring(55, 74, 28, 0.5, 210) + ring(160, 74, 26, 7, 60) + ring(250, 60, 18, 2, 30) + ring(276, 92, 16, 2, 120) + T(160, 172, 'colour = when the light arrived', TXT, 'middle', 9));
}
function skUnrolled() {
  let dots = ''; for (let i = 0; i < 46; i++) { const a = i / 46 * 2 * Math.PI; dots += `<circle cx="${(190 + 30 * Math.cos(a)).toFixed(1)}" cy="${(96 + 22 * Math.sin(a)).toFixed(1)}" r="2" fill="hsl(${(1 - i / 46) * 260},95%,60%)"/>`; }
  let bar = ''; for (let i = 0; i < 60; i++) bar += `<rect x="${130 + i * 2}" y="160" width="2" height="6" fill="hsl(${(1 - i / 59) * 260},95%,58%)"/>`;
  return svg(bg + `<circle cx="70" cy="40" r="26" fill="none" stroke="#2a323b"/><rect x="20" y="70" width="100" height="56" fill="none" stroke="#2a323b"/><circle cx="70" cy="152" r="24" fill="none" stroke="#2a323b"/>` +
    T(70, 44, 'top', TXT, 'middle', 9) + T(70, 101, 'wall', TXT, 'middle', 9) + T(70, 156, 'bottom', TXT, 'middle', 9) + line('M124 98 H146', '#cfd6de', 1) + `<path d="M146 94 L152 98 L146 102z" fill="#cfd6de"/>` +
    `<rect x="150" y="56" width="160" height="82" fill="none" stroke="#2a323b"/>` + dots + bar + T(126, 166, 'early', TXT, 'end', 9) + T(254, 166, 'late', TXT, 'start', 9) + T(230, 46, 'the tank opened flat', '#cfd6de', 'middle', 10));
}

// ---- Timepix ------------------------------------------------------------------------------------------------
const pix = (x, y, cells, s = 8) => cells.map(([i, j, c]) => `<rect x="${x + i * s}" y="${y + j * s}" width="${s - 0.6}" height="${s - 0.6}" fill="${c}"/>`).join('');
function tpxPrinciple() {
  let g = ''; for (let i = 0; i <= 12; i++) g += `<path d="M${60 + i * 12} 30 V174 M60 ${30 + i * 12} H204" stroke="#1d242c"/>`;
  return svg(bg + `<rect x="60" y="30" width="144" height="144" fill="#06080c"/>` + g + pix(60, 30, [[5, 6, '#ffd228'], [6, 6, '#e63c28'], [5, 7, '#e63c28'], [6, 7, '#ffd228'], [4, 6, '#2878e6'], [6, 5, '#2878e6']], 12) +
    line('M120 2 L130 100', '#cfd6de', 1.4, '3 3') + T(140, 14, 'a particle hits the chip', '#cfd6de', 'start', 10) +
    T(214, 70, '256 × 256 pixels,', '#cfd6de', 'start', 10) + T(214, 83, '55 µm each', '#cfd6de', 'start', 10) + T(214, 110, 'each pixel measures', TXT, 'start', 9) + T(214, 122, 'the energy it got', TXT, 'start', 9));
}
function tpxSignatures() {
  const Y = '#ffd228', Rd = '#e63c28', Bl = '#2878e6', Lb = '#3c9ae6';
  const box = (x, l, cells) => `<rect x="${x}" y="14" width="70" height="100" rx="4" fill="#06080c" stroke="#1d242c"/>${pix(x + 7, 22, cells, 8)}` + T(x + 35, 134, l, '#cfd6de', 'middle', 10);
  return svg(bg + box(8, 'alpha: blob', [[2, 4, Rd], [3, 4, Y], [4, 4, Rd], [2, 5, Y], [3, 5, '#fff3c0'], [4, 5, Y], [3, 6, Rd], [3, 3, Rd], [2, 6, Bl], [4, 3, Bl]]) +
    box(86, 'electron: worm', [[1, 1, Bl], [2, 2, Lb], [2, 3, Bl], [3, 4, Rd], [4, 4, Bl], [4, 5, Lb], [5, 6, Bl], [5, 7, Rd], [4, 8, Bl], [3, 9, Lb]]) +
    box(164, 'muon: line', [[0, 9, Bl], [1, 8, Lb], [2, 7, Bl], [3, 6, Bl], [4, 5, Lb], [5, 4, Bl], [6, 3, Bl], [7, 2, Lb]]) +
    box(242, 'gamma: dot', [[3, 5, Lb]]) + T(160, 160, 'colour = energy in each pixel (blue low, yellow high)', TXT, 'middle', 9));
}
function tpxSources() {
  const box = (x, l, sub, cells) => `<rect x="${x}" y="14" width="96" height="100" rx="4" fill="#06080c" stroke="#1d242c"/>${cells}` + T(x + 48, 132, l, '#cfd6de', 'middle', 10) + T(x + 48, 145, sub, TXT, 'middle', 9);
  const blob = (x, y) => pix(x, y, [[0, 0, '#e63c28'], [1, 0, '#ffd228'], [0, 1, '#ffd228'], [1, 1, '#e63c28']], 5);
  return svg(bg + box(8, 'Am-241', 'alphas', blob(26, 40) + blob(70, 30) + blob(46, 80) + blob(80, 90)) +
    box(112, 'Sr-90', 'electrons', drops('M126 36 q10 6 4 14 q-6 8 6 14', '#3c9ae6', 3, 2) + drops('M170 80 q12 -6 8 -16 q-4 -8 8 -12', '#3c9ae6', 3, 2) + drops('M150 100 q8 -10 18 -4', '#3c9ae6', 3, 2)) +
    box(216, 'Space Station', 'heavy nuclei', `<path d="M226 104 L300 24" stroke="#ffd228" stroke-width="7" stroke-linecap="round"/><path d="M226 104 L300 24" stroke="#fff3c0" stroke-width="2.5"/>` + drops('M232 40 L290 52', '#3c9ae6', 3, 2.4)) +
    T(160, 172, 'Identify colours each pixel by particle type', TXT, 'middle', 9));
}

export const EXPLAIN = {
  '': [
    { title: 'How it works', svg: cloudPrinciple, text: 'Cold alcohol vapour is ready to condense. A passing charged particle leaves a trail of charged atoms, and droplets grow on it.' },
    { title: 'What you’ll see', svg: cloudSignatures, text: 'Dashes: cosmic muons. Short thick tracks: alphas from radon. Wiggly lines: electrons. <b>Identify</b> colours each kind.' },
    { title: 'Try this', svg: cloudField, text: 'Turn up the <b>Magnetic field</b>: electrons curl into spirals, alphas and muons barely bend. Then add the <b>Sr-90 source</b>.' },
  ],
  rutherford: [
    { title: 'How it works', svg: ruthPrinciple, text: 'Alpha particles fly at a very thin gold foil. Each one that lands on the screen makes a tiny flash of light.' },
    { title: 'What you’ll see', svg: ruthModels, text: 'Almost every alpha goes straight through. A rare one bounces back (red). The graph tests two ideas of the atom.' },
    { title: 'Try this', svg: ruthAngles, text: 'Drag the microscope to bigger angles. Flashes get rare. Behind the foil, each one is an alpha that bounced straight back.' },
  ],
  anderson: [
    { title: 'How it works', svg: andersonPrinciple, text: 'A cloud chamber inside a strong magnet. The field bends charged tracks: the slower the particle, the tighter the curve.' },
    { title: 'What you’ll see', svg: andersonTrack, text: 'One thin track crosses a lead plate and curves tighter after it: it lost energy there, so you know its direction.' },
    { title: 'Try this', svg: andersonCharge, text: 'It bends the opposite way to an electron, yet is just as light: a positive electron, the first antimatter.' },
  ],
  blackett: [
    { title: 'How it works', svg: pairPrinciple, text: 'A gamma ray passing a heavy nucleus can turn into an electron and a positron: energy becomes matter (E = mc²).' },
    { title: 'What you’ll see', svg: () => showerFan(false), text: 'A cosmic-ray electron hits the lead and showers: a fan of electrons and positrons bending both ways.' },
    { title: 'Try this', svg: () => showerFan(true), text: 'Count tracks bending up and down over a few showers: about half and half, because they are made in pairs.' },
  ],
  rochester: [
    { title: 'How it works', svg: vPrinciple, text: 'A neutral particle leaves no track. When it decays, two charged tracks appear out of nowhere, forming a “V”.' },
    { title: 'What you’ll see', svg: vScene, text: 'A shower from the lead plate, and nearby a V starting in empty gas: the decay of an invisible kaon.' },
    { title: 'Try this', svg: vCharges, text: 'Press <b>Identify</b>: both arms of the V are pions, one positive and one negative, so they bend opposite ways.' },
  ],
  emulsion: [
    { title: 'How it works', svg: emulsionPrinciple, text: 'A thick photographic film records cosmic rays. Each charged particle leaves a line of black silver grains, seen under a microscope.' },
    { title: 'What you’ll see', svg: emulsionChain, text: 'A thick pion track stops; a muon of fixed length starts there; then a faint electron. Sometimes a “star” instead.' },
    { title: 'Try this', svg: emulsionMeasure, text: 'Measure the muon with the 100 µm scale bar: about 0.6 mm every time. Watch grains blur as the focus scans.' },
  ],
  scint: [
    { title: 'How it works', svg: scintPrinciple, text: 'A gamma ray makes the crystal flash. A photomultiplier turns the flash into a pulse: the brighter the flash, the more energy.' },
    { title: 'What you’ll see', svg: spectrumSketch, text: 'Each gamma adds one count. The tall peak on the right: all its energy caught. The wide, low hump to its left: it bounced out, leaving only part.' },
    { title: 'Try this', svg: twoSources, text: 'Switch between <b>Cs-137</b> and <b>Co-60</b>: the peaks jump to each source’s energies.' },
  ],
  bubble: [
    { title: 'How it works', svg: bubblePrinciple, text: 'Liquid hydrogen is kept just ready to boil. A charged particle leaves a line of tiny bubbles, photographed with a flash.' },
    { title: 'What you’ll see', svg: () => bubbleEvent(false), text: 'Straight lines: the kaon beam. Where one hits a proton, new particles spray out. Spirals: slow electrons.' },
    { title: 'Try this', svg: () => bubbleEvent(true), text: 'Zoom in: the tiny spirals along the beam are electrons knocked out of atoms. Press <b>Identify</b> to colour each particle.' },
  ],
  spark: [
    { title: 'How it works', svg: () => sparkStack(true), text: 'Metal plates in neon gas. When both counters see a muon, high voltage makes sparks jump along its trail.' },
    { title: 'What you’ll see', svg: () => sparkStack(false), text: 'A line of bright sparks, one per gap: the path of one cosmic muon.' },
    { title: 'Try this', svg: sparkListen, text: 'Listen for the crack of each event, about two a second. Drag to view the stack from the side.' },
  ],
  drift: [
    { title: 'How it works', svg: driftPrinciple, text: 'A muon frees electrons in the gas. They drift to a thin wire and multiply into an electric pulse.' },
    { title: 'What you’ll see', svg: driftCircles, text: 'Blue circles: the muon’s distance from each wire. Yellow: the track touching them all.' },
    { title: 'Try this', svg: driftPulses, text: 'Tubes the muon passed far from fire later. The yellow mark: where each pulse’s time is measured.' },
  ],
  superk: [
    { title: 'How it works', svg: skPrinciple, text: 'A particle faster than light travels in water gives off a cone of blue light. Sensors on the walls catch the ring.' },
    { title: 'What you’ll see', svg: skRings, text: 'Sharp ring: a muon. Fuzzy ring: an electron. Colour shows when the light arrived, from early to late.' },
    { title: 'Try this', svg: skUnrolled, text: 'Compare the two views: the tank in 3D, and opened flat (top, wall, bottom). Wait for each kind of event.' },
  ],
  timepix: [
    { title: 'How it works', svg: tpxPrinciple, text: 'A silicon chip with 65,536 pixels, each measuring the energy that lands on it: a camera for single particles.' },
    { title: 'What you’ll see', svg: tpxSignatures, text: 'Blobs: alphas. Worms: electrons. Lines: muons and protons. Dots: gamma rays. Colour shows energy.' },
    { title: 'Try this', svg: tpxSources, text: 'Switch sources: <b>Am-241</b> gives alphas, <b>Sr-90</b> electrons, the <b>Space Station</b> heavy cosmic nuclei. Try <b>Identify</b>.' },
  ],
};
