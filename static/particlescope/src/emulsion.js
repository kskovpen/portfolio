// Nuclear emulsion under the microscope (Powell, Lattes, Occhialini, Bristol 1947).
//
// Tracks are Geant4 steps in G4_PHOTO_EMULSION (emulsion/g4/g4emulsion.cc). After development every
// ionising track is a row of black silver grains. Grain density rises with ionisation and saturates:
//   g = g_max (1 - exp(-k dE/dx)),  g_max = 2 /um,  k set so a minimum-ionising track gives 0.27 /um
// (Ilford G5: ~27 grains per 100 um), so slow pions and muons are solid black lines and the fast
// positron is a faint dotted trail. The 600 um emulsion is deeper than the microscope's depth of field:
// grains away from the focal plane blur, and the focus slowly scans through the layer as an observer's would.

import { footer, safeTop } from './layout.js';
export const G_MAX = 2.0, K = 0.36;      // grains/um, 1/(keV/um): K gives 27 grains/100 um on the decay positrons (Geant4 restricted dE/dx)
const SHOW = 8.5;                  // seconds per event
// Identify: each track coloured by what made it (the colours used everywhere in the app)
const PCOL = { pion: [184, 140, 255], muon: [64, 191, 255], positron: [255, 82, 82], electron: [89, 255, 89], proton: [255, 64, 204], nucleus: [255, 128, 38] };
const PNAME = [['pion', 'pion: comes in and stops'], ['muon', 'muon: made by the pion'], ['positron', 'positron: made by the muon'], ['electron', 'knocked-out electron'], ['proton', 'proton'], ['nucleus', 'nuclear fragment']];
const ptype = (pdg) => { const a = Math.abs(pdg); return a === 211 ? 'pion' : a === 13 ? 'muon' : pdg === -11 ? 'positron' : a === 11 ? 'electron' : a === 2212 ? 'proton' : 'nucleus'; };
const TEXT = {
  'pi+': 'A pion comes in and stops. A muon runs on, then a positron flies off.',
  'pi-': 'A pion comes in and hits a nucleus, which bursts into a “star”.',
};

function poisson(mu) {
  if (mu > 30) return Math.max(0, Math.round(mu + Math.sqrt(mu) * Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random())));
  let L = Math.exp(-mu), k = 0, p = 1;
  do { k++; p *= Math.random(); } while (p > L);
  return k - 1;
}

export class EmulsionScene {
  constructor(canvas) { this.cv = canvas; this.ctx = canvas.getContext('2d'); this.lib = null; this.k = -1; }
  async load(url = 'assets/emulsion-events.json') {
    if (this.lib) return;
    this.lib = await (await fetch(url)).json();
  }
  start(now) { this.next(now); }

  next(now) {
    const ev = this.lib.events, kind = this.k % 3 === 2 ? 'pi-' : 'pi+';   // mostly pi-mu-e chains, some stars
    this.k++;
    const pool = ev.filter((e) => e.kind === kind);
    this.ev = pool[(Math.random() * pool.length) | 0]; this.t0 = now;
    // grains, in track order (pion first): each remembers when to appear while "following the track"
    this.grains = [];
    let minx = Infinity, maxx = -Infinity, miny = Infinity, maxy = -Infinity;
    this.ev.tracks.forEach(([pdg, p], ti) => {
      const stage = Math.abs(pdg) === 211 ? 0 : Math.abs(pdg) === 13 ? 1 : pdg === -11 ? 2 : Math.abs(pdg) === 11 ? -1 : 1;
      let total = 0; for (let i = 0; i + 7 < p.length; i += 4) total += Math.hypot(p[i + 4] - p[i], p[i + 5] - p[i + 1], p[i + 6] - p[i + 2]);
      let done = 0;   // path length so far: each grain knows how far along its track it is (u, 0..1), so tracks grow the way they went
      for (let i = 0; i + 7 < p.length; i += 4) {
        const x0 = p[i], y0 = p[i + 1], z0 = p[i + 2], x1 = p[i + 4], y1 = p[i + 5], z1 = p[i + 6];
        const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0), dedx = p[i + 7];
        const n = poisson(len * G_MAX * (1 - Math.exp(-K * dedx)));
        for (let j = 0; j < n; j++) {
          const f = Math.random();
          this.grains.push({ x: x0 + f * (x1 - x0) + 0.3 * (Math.random() - 0.5), y: y0 + f * (y1 - y0) + 0.3 * (Math.random() - 0.5), z: z0 + f * (z1 - z0),
            r: 0.35 + 0.35 * Math.random(), stage, p: ptype(pdg), u: total ? (done + f * len) / total : 0 });
        }
        done += len;
        if (stage >= 0 && stage <= 1) { minx = Math.min(minx, x0); maxx = Math.max(maxx, x0); miny = Math.min(miny, y0); maxy = Math.max(maxy, y0); }
      }
    });
    // centre the field on the pion stop + muon (the interesting part)
    this.cx = (minx + maxx) / 2; this.cy = (miny + maxy) / 2;
    this.span = Math.max(500, maxx - minx, maxy - miny) * 1.15;
    // development fog: random grains throughout the layer
    for (let i = 0; i < 2600; i++) this.grains.push({ x: this.cx + (Math.random() - 0.5) * this.span * 1.6, y: this.cy + (Math.random() - 0.5) * this.span * 1.6, z: (Math.random() - 0.5) * 600, r: 0.3 + 0.3 * Math.random(), stage: -2 });
    this.text = TEXT[this.ev.kind];
  }

  draw(now, colorize = false) {
    if (!this.lib) return;
    const cv = this.cv, ctx = this.ctx, dpr = Math.min(window.devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight;
    if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const T = now - this.t0;
    if (T > SHOW) { this.next(now); return this.draw(now); }
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const zf = 180 * Math.sin(T * 0.9), dof = 12;   // focus slowly scans through the 600 um layer
    const foot = footer(ctx, W, H, this.text, `emulsion 600 µm thick · focus at ${zf >= 0 ? '+' : ''}${zf.toFixed(0)} µm (out-of-focus grains blur)`);
    // microscope field: a bright, slightly warm disc, between the caption and the footer
    const top = safeTop(W), R = Math.min(W - 16, foot.top - top) * 0.47, cx = W / 2, cy = (top + foot.top) / 2, s = 2 * R / this.span;
    const g = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R);
    g.addColorStop(0, '#ece6d4'); g.addColorStop(0.85, '#d9d1bb'); g.addColorStop(1, '#a9a18c');
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * Math.PI); ctx.fillStyle = g; ctx.fill(); ctx.clip();
    // "following the track": the pion grows in from the edge and stops, then the muon grows from its end, then the
    // positron (or the star's prongs grow out of the stop): the way each particle went
    const reveal = [0.0, 1.8, 3.2], grow = [1.6, 1.2, 0.8];
    // grains batched by opacity (12 levels, one fill each): a style change per grain made this scene
    // run at ~14 fps even on a desktop
    const NB = 12, paths = Array.from({ length: NB }, () => new Path2D()), R2 = (R + 4) * (R + 4), cpaths = {};
    for (const gr of this.grains) {
      if (gr.stage >= 0) { const k = Math.min(2, gr.stage); if (T < reveal[k] + gr.u * grow[k]) continue; }
      if (gr.stage === -1 && T < 1.0) continue;
      const x = cx + (gr.x - this.cx) * s, y = cy - (gr.y - this.cy) * s;
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) > R2) continue;     // outside the microscope field
      const blur = Math.abs(gr.z - zf) / dof;
      const rr = Math.max(0.7, gr.r * s * 2.2) * (1 + 0.12 * blur), a = Math.min(0.92, 0.95 / (1 + 0.06 * blur * blur));
      if (colorize && gr.p) { (cpaths[gr.p] ??= new Path2D()).rect(x - rr * 1.3, y - rr * 1.3, 2.6 * rr, 2.6 * rr); continue; }
      paths[Math.round(a / 0.92 * (NB - 1))].rect(x - rr, y - rr, 2 * rr, 2 * rr);
    }
    for (let k = 1; k < NB; k++) { ctx.fillStyle = `rgba(28,22,14,${(0.92 * k / (NB - 1)).toFixed(3)})`; ctx.fill(paths[k]); }
    for (const [p, path] of Object.entries(cpaths)) { const c = PCOL[p]; ctx.fillStyle = `rgb(${c[0] * 0.8 | 0},${c[1] * 0.8 | 0},${c[2] * 0.8 | 0})`; ctx.fill(path); }
    ctx.restore();
    ctx.strokeStyle = '#111'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, cy, R + 4, 0, 2 * Math.PI); ctx.stroke();
    // scale bar
    const bar = 100 * s;
    ctx.fillStyle = '#cfd6de'; ctx.fillRect(cx + R * 0.45, cy + R * 0.82, bar, 3);
    ctx.font = '11px system-ui, sans-serif'; ctx.fillText('100 µm', cx + R * 0.45, cy + R * 0.82 - 6);
    if (colorize) {   // legend: only the particles in this event
      const here = new Set(this.grains.filter((g) => g.p).map((g) => g.p));
      ctx.font = '12px system-ui, sans-serif'; ctx.textAlign = 'start'; let ly = top + 6;
      for (const [p, name] of PNAME) {
        if (!here.has(p)) continue;
        const c = PCOL[p]; ctx.fillStyle = `rgb(${c})`; ctx.beginPath(); ctx.arc(20, ly + 6, 5, 0, 2 * Math.PI); ctx.fill();
        ctx.fillStyle = '#e8eef5'; ctx.fillText(name, 32, ly + 10); ly += 18;
      }
    }
    foot.draw();
  }
}
