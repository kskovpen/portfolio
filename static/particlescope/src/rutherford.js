// Rutherford / Geiger-Marsden gold-foil experiment (1909-1913).
//
// What the observers actually saw: through a microscope, faint green flashes on a zinc-sulphide
// screen, each one a single alpha particle. They counted them by eye, in the dark, at different
// angles from the beam. The user does the same: drag the microscope arm, count, and watch the
// counting rate against angle build up next to Rutherford's 1/sin^4(theta/2) law.
//
// Physics: dN/dOmega per alpha from Geant4 (single Coulomb scattering in 0.4 um Au, 7.69 MeV alphas;
// rutherford/g4/g4foil.cc). Beyond ~30 degrees single scattering dominates and Geant4 agrees with the
// Rutherford formula, which is then used where Geant4 statistics run out.

import { footer, phone, safeTop, short } from './layout.js';
const DEG = Math.PI / 180;
const RATE_15 = 2000;                      // flashes per second at 15 degrees (a very strong source, so that bounce-backs come every second or
                                           // two without speeding up time; only the angle dependence is physics)
const BEAM = 2e6;                          // alphas per second through the foil in the apparatus view (the same strong source); the
                                           // fractions deflected and bounced back are Geant4's
const T_HIT = 0.8;                         // s (display time): an alpha's flight source -> foil -> screen in the drawing
const FWD_DRAWN = 14;                      // straight-through alphas drawn per second: a sample (all of them would be a solid line)
const GM1913 = [                           // Geiger & Marsden 1913 (Phil. Mag. 25, 604), gold: angle, scintillations
  [150, 33.1], [135, 43.0], [120, 51.9], [105, 69.5], [75, 211], [60, 477], [45, 1435], [37.5, 3300], [30, 7800], [22.5, 27300], [15, 132000]];

const HINTS = ['Most go straight through. Drag the microscope.', 'Fewer here. Go round further.', 'Rare: these bounced back.'];

export class RutherfordScene {
  constructor(canvas) {
    this.cv = canvas; this.ctx = canvas.getContext('2d');
    this.theta = 15; this.flashes = []; this.alphas = []; this.last = 0;
    this.drag = false;
    canvas.addEventListener('pointerdown', (e) => this.pointer(e, true));
    canvas.addEventListener('pointermove', (e) => this.drag && this.pointer(e, false));
    window.addEventListener('pointerup', () => { this.drag = false; });
  }
  async load(url = 'assets/rutherford-au.json') {
    if (this.tab) return;
    const d = await (await fetch(url)).json();
    this.tab = d.dNdOmega;                 // [theta deg, dN/dOmega per alpha per sr]
    this.ruth = d.ruthK;                   // Rutherford constant: dN/dOmega = K / sin^4(theta/2)
    this.thomsonRms = d.thomsonRms;        // degrees: plum-pudding (multiple small deflections) width
    this.norm = RATE_15 / this.dNdO(15);
    // angle distribution per alpha, dP/dtheta = 2 pi sin(theta) dN/dOmega, as a cumulative table (0.1 deg steps)
    this.cdf = [0];
    for (let i = 1; i <= 1800; i++) { const th = (i - 0.5) / 10; this.cdf.push(this.cdf[i - 1] + 2 * Math.PI * Math.sin(th * DEG) * this.dNdO(th) * 0.1 * DEG); }
    this.F = (th) => this.cdf[1800] - this.cdf[Math.round(th * 10)];   // fraction scattered beyond th
    this.reset();
  }
  reset() { this.flashes = []; this.alphas = []; this.fired = 0; this.back = 0; this.fwdT = 0; }
  // an angle drawn from the true distribution, restricted to lo..hi degrees
  sample(lo, hi) {
    const c = this.cdf, a = c[Math.round(lo * 10)], b = c[Math.round(hi * 10)], u = a + Math.random() * (b - a);
    let i = Math.round(lo * 10); while (i < 1800 && c[i + 1] < u) i++;
    return (i + Math.random()) / 10;
  }

  dNdO(th) {
    const t = this.tab;
    if (th >= t[t.length - 1][0]) return this.ruth / Math.pow(Math.sin(th * DEG / 2), 4);
    for (let i = 1; i < t.length; i++) if (th <= t[i][0]) {
      const a = t[i - 1], b = t[i], f = (th - a[0]) / (b[0] - a[0]);
      return Math.exp(Math.log(a[1]) + f * (Math.log(b[1]) - Math.log(a[1])));
    }
    return t[0][1];
  }
  // plum-pudding prediction, normalised to the same forward intensity: Gaussian in theta
  thomson(th) { const s = this.thomsonRms; return this.dNdO(1) * Math.exp(-(th * th - 1) / (2 * s * s)); }
  rate(th) { return this.norm * this.dNdO(th); }   // flashes per (real) second at angle th

  // ---- input: drag the microscope arm in the apparatus view ----
  pointer(e, down) {
    const r = this.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, A = this.app;
    if (!A) return;
    const dx = x - A.cx, dy = y - A.cy, d = Math.hypot(dx, dy);
    if (down && (d > A.R * 1.35 || d < A.R * 0.3)) return;
    this.drag = true;
    const th = Math.abs(Math.atan2(dy, dx)) / DEG;  // beam goes +x; angle measured from it
    this.theta = Math.min(150, Math.max(5, Math.round(th)));
  }

  step(dt) {
    if (!this.tab) return;
    const sdt = dt, lam = this.rate(this.theta) * sdt;
    let n = poisson(lam);
    // one to one: every flash in the eyepiece is an alpha drawn in the apparatus, flying source -> foil -> the
    // microscope's screen; its flash appears when it lands. At most 2 new ones per frame (more would only merge
    // into a white glow); flash and drawn alpha are capped together, so they always match.
    for (let i = 0; i < Math.min(n, 2) && this.alphas.length < 400; i++)
      this.alphas.push({ th: this.theta + 1.2 * (Math.random() - 0.5), kind: 'hit', age: -Math.random() * dt });
    // the apparatus view: every alpha deflected beyond 30 deg is drawn (bounce-backs, beyond 90, in red), plus a
    // small sample of the ones that go straight through; the tally counts them all
    const nAll = BEAM * sdt; this.fired += nAll;
    const nBack = poisson(nAll * this.F(90)), nWide = poisson(nAll * (this.F(30) - this.F(90)));
    this.back += nBack;
    // the drawn sample is the same wherever the microscope is (the 'hit' ones above only time its flashes)
    const add = (th, kind) => {
      const t = th * (Math.random() < 0.5 ? 1 : -1);
      if (this.alphas.length >= 400) return;
      // only a few are drawn at once (the tally counts them all), so each stays readable
      if (kind !== 'fwd' && this.alphas.filter((o) => o.kind === kind).length >= (kind === 'back' ? 2 : 8)) return;
      this.alphas.push({ th: t, kind, age: -Math.random() * dt });
    };
    for (let i = 0; i < Math.min(nBack, 6); i++) add(this.sample(90, 179.9), 'back');
    for (let i = 0; i < Math.min(nWide, 6); i++) add(this.sample(30, 90), 'wide');
    for (this.fwdT += dt * FWD_DRAWN; this.fwdT >= 1; this.fwdT--) add(this.sample(0.5, 30), 'fwd');
    for (const a of this.alphas) {
      a.age += dt;
      if (a.kind === 'hit' && !a.landed && a.age >= T_HIT) {   // it reaches the zinc-sulphide screen: one flash
        a.landed = a.age;
        const r = 0.92 * Math.sqrt(Math.random()), p = 2 * Math.PI * Math.random();
        const back = Math.abs(a.th) > 90;   // an alpha that bounced back into the microscope
        this.flashes.push({ x: r * Math.cos(p), y: r * Math.sin(p), b: 0.6 + 0.8 * Math.random(), age: 0, back });
      }
    }
    this.alphas = this.alphas.filter((a) => a.age < (a.kind === 'back' ? 2.2 : a.kind === 'hit' ? T_HIT + 0.25 : 1));
    for (const f of this.flashes) f.age += dt;
    this.flashes = this.flashes.filter((f) => f.age < (f.back ? 1.2 : 0.5));
  }

  draw(now, id = false) {
    const dt = this.last ? Math.min(0.05, now - this.last) : 0; this.last = now;
    this.step(dt);
    const cv = this.cv, ctx = this.ctx, dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = cv.clientWidth, H = cv.clientHeight;
    if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#020305'; ctx.fillRect(0, 0, W, H);
    if (!this.tab) return;

    const wide = W > H * 1.15;
    // tall screens: eyepiece, apparatus and plot stacked between the caption and the buttons
    const t0 = safeTop(W), bottom = footer(ctx, W, H, '', '').top, A = bottom - t0;
    // --- eyepiece ---
    const sh = short(W, H);    // phone sideways: eyepiece left, apparatus and plot right, all below the caption
    const eR = sh ? Math.min(W * 0.2, (A - 70) / 2) : wide ? Math.min(H * 0.31, W * 0.24) : Math.min(W * 0.36, A * (phone() ? 0.12 : 0.17));
    const eX = sh ? Math.max(24 + eR, 150) : wide ? 24 + eR : W / 2, eY = sh ? t0 + eR : wide ? 40 + eR : t0 + eR;
    const g = ctx.createRadialGradient(eX, eY, 0, eX, eY, eR);
    g.addColorStop(0, '#07100a'); g.addColorStop(1, '#020403');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(eX, eY, eR, 0, 2 * Math.PI); ctx.fill();
    ctx.strokeStyle = '#2c3530'; ctx.lineWidth = 6; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.arc(eX, eY, eR - 3, 0, 2 * Math.PI); ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    for (const f of this.flashes) {
      if (f.age < 0) continue;
      // a ZnS scintillation lasts microseconds; the dark-adapted eye holds it for ~0.1-0.2 s
      const k = Math.exp(-f.age / 0.16) * f.b, x = eX + f.x * eR, y = eY + f.y * eR, rr = 6 + 16 * k;
      const gg = ctx.createRadialGradient(x, y, 0, x, y, rr);
      gg.addColorStop(0, `rgba(240,255,240,${Math.min(1, 1.5 * k)})`); gg.addColorStop(0.3, `rgba(130,255,160,${Math.min(1, 1.1 * k)})`); gg.addColorStop(1, 'rgba(40,200,80,0)');
      ctx.fillStyle = gg; ctx.fillRect(x - rr, y - rr, 2 * rr, 2 * rr);
    }
    ctx.globalCompositeOperation = 'source-over';
    for (const f of this.flashes) {   // marks the bounce-backs (the flash itself is green, as zinc sulphide gives)
      if (!f.back || f.age < 0) continue;
      const k = Math.max(0, 1 - f.age / 1.2), x = eX + f.x * eR, y = eY + f.y * eR;
      ctx.strokeStyle = `rgba(255,107,90,${k})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, 14 + 10 * (1 - k), 0, 2 * Math.PI); ctx.stroke();
    }
    ctx.lineWidth = 1; ctx.restore();
    // phones: no caption under the eyepiece (the "How it works" cards say what it is), the rest moves up
    const ph = phone(), k = ph ? 1.2 : 1;
    ctx.textAlign = 'center';
    // what the flashes are, said right under them (every screen size)
    ctx.fillStyle = '#cfd6de'; ctx.font = '12px system-ui, sans-serif';
    {
      ctx.fillText(this.theta > 90 ? 'Each flash: a bounced-back alpha' : 'Each flash: one alpha', eX, eY + eR + 20);
    }
    ctx.fillStyle = '#e8eef5'; ctx.font = '600 14px system-ui, sans-serif';
    const rNow = this.rate(this.theta) * 60;
    ctx.fillText(`θ = ${this.theta}°  ·  ${rNow >= 10 ? rNow.toFixed(0) : rNow >= 0.1 ? rNow.toFixed(1) : rNow.toFixed(3)} ${ph ? 'flashes/min' : 'flashes per minute'}`, eX, eY + eR + 50);
    // the hint under it, wrapped (to the eyepiece column on wide screens); measured now so the apparatus goes below it
    const hint = HINTS[this.theta < 30 ? 0 : this.theta < 90 ? 1 : 2];
    ctx.font = '11px system-ui, sans-serif';
    const hLines = [], hMax = wide ? Math.max(2 * eR + 40, 220) : W - 32, hY = eY + eR + 70, hL = 14 * k;
    const wrap = (txt) => { const out = []; let line = ''; for (const w of txt.split(' ')) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > hMax && line) { out.push(line); line = w; } else line = t; } out.push(line); return out; };
    hLines.push(...wrap(hint));
    // the apparatus below sits at a fixed place whatever the angle (it must not jump while the arm is dragged)
    const maxLines = Math.max(...HINTS.map((h) => wrap(h).length));
    const hintEnd = hY + (maxLines - 1) * hL;
    ctx.textAlign = 'start';

    // --- apparatus (top view): source, beam, foil, microscope arm ---
    const px0 = wide ? eX + eR + 40 : 16, pw = wide ? W - px0 - 20 : W - 32;
    const aR = Math.min(pw * 0.32, sh ? A * 0.22 : wide ? H * 0.17 : Math.max(36, Math.min(A * (ph ? 0.14 : 0.1), (bottom - Math.max(eY + eR + 60, hintEnd + 22) - 150) / 2))), acx = px0 + pw * 0.5, acy = sh ? t0 + aR * 1.2 : wide ? 40 + aR * 1.2 : Math.max(eY + eR + 60, hintEnd + 22) + aR;
    this.app = { cx: acx, cy: acy, R: aR };
    ctx.strokeStyle = '#2a323b'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(acx, acy, aR, 0, 2 * Math.PI); ctx.stroke();
    ctx.fillStyle = '#3a3f46'; ctx.fillRect(acx - aR * 1.25, acy - 9, 26, 18);                 // lead block + source
    ctx.fillStyle = '#ffb066'; ctx.fillRect(acx - aR * 1.25 + 4, acy - 3, 6, 6);
    ctx.strokeStyle = 'rgba(255,176,102,0.5)'; ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.moveTo(acx - aR * 1.25 + 26, acy); ctx.lineTo(acx, acy); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#ffd34d'; ctx.fillRect(acx - 1.5, acy - aR * 0.35, 3, aR * 0.7);       // gold foil
    // the alphas that make the flashes: foil -> screen (the beam itself mostly goes straight through)
    ctx.strokeStyle = 'rgba(255,176,102,0.25)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(acx, acy); ctx.lineTo(acx + aR * 1.15, acy); ctx.stroke(); ctx.lineWidth = 1.5;
    // every alpha deflected beyond 30 deg (bounce-backs in red, labelled) and a sample of the straight-through ones
    const sx0 = acx - aR * 1.25 + 13;
    const newestBack = this.alphas.filter((a) => a.kind === 'back' && a.age >= 0).reduce((m, a) => (!m || a.age < m.age ? a : m), null);
    for (const a of this.alphas) {
      if (a.age < 0) continue;
      const t1 = 0.3, hit = a.kind === 'hit', back = a.kind === 'back' || (hit && Math.abs(a.th) > 90), t2 = back ? 0.9 : 0.5, ang = a.th * DEG;
      if (hit && a.landed) {    // landed on the screen: a green flash there, the same moment as in the eyepiece
        const k = 1 - (a.age - a.landed) / 0.25, x = acx + aR * Math.cos(ang), y = acy - aR * Math.sin(ang);
        const gg = ctx.createRadialGradient(x, y, 0, x, y, 9); gg.addColorStop(0, back ? `rgba(255,150,130,${k})` : `rgba(190,255,200,${k})`); gg.addColorStop(1, 'rgba(60,220,100,0)');
        ctx.fillStyle = gg; ctx.fillRect(x - 9, y - 9, 18, 18); continue;
      }
      if (hit) continue;   // the alphas making the flashes are not drawn in flight: the drawing must not follow the microscope
      let x, y, r = 0;
      if (a.age < t1) { x = sx0 + (acx - sx0) * a.age / t1; y = acy; }
      else {   // after the foil; bounce-backs stop inside the circle, label and all
        r = Math.min(1, (a.age - t1) / t2) * aR * (hit ? 1 : back ? 0.85 : 1.2); x = acx + r * Math.cos(ang); y = acy - r * Math.sin(ang);
      }
      const fade = Math.min(1, Math.max(0, (back ? 2.2 : 1) - a.age) / 0.3);
      if (r > 0 && a.kind !== 'fwd' && !hit) {          // its path after the foil
        ctx.strokeStyle = back ? `rgba(255,107,90,${0.8 * fade})` : `rgba(255,190,120,${0.45 * fade})`; ctx.lineWidth = back ? 2 : 1.2;
        ctx.beginPath(); ctx.moveTo(acx, acy); ctx.lineTo(x, y); ctx.stroke();
      }
      ctx.fillStyle = back ? `rgba(255,107,90,${hit ? 1 : fade})` : hit ? 'rgba(255,214,150,1)' : a.kind === 'wide' ? `rgba(255,190,120,${fade})` : `rgba(255,176,102,${0.7 * fade})`;
      ctx.beginPath(); ctx.arc(x, y, back ? 4 : hit ? 3 : a.kind === 'wide' ? 3 : 2.2, 0, 2 * Math.PI); ctx.fill();
      if (back && !hit && r > aR * 0.5 && a === newestBack) {
        ctx.font = '600 12px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('bounced back!', Math.max(x, acx - aR * 0.75), y + (y < acy ? -9 : 17)); ctx.textAlign = 'start';
      }
    }
    ctx.lineWidth = 1;
    const ta = this.theta * DEG, mx = acx + aR * Math.cos(ta), my = acy - aR * Math.sin(ta);
    ctx.strokeStyle = 'rgba(143,200,255,0.35)'; ctx.beginPath(); ctx.moveTo(acx, acy); ctx.lineTo(mx, my); ctx.stroke();
    ctx.save(); ctx.translate(mx, my); ctx.rotate(-ta);
    ctx.fillStyle = '#8fc8ff'; ctx.fillRect(-2, -8, 4, 16);                                    // ZnS screen
    ctx.fillStyle = '#59626e'; ctx.fillRect(2, -5, 24, 10);                                    // microscope tube
    ctx.restore();
    ctx.fillStyle = '#7d8894'; ctx.font = '10px system-ui, sans-serif';
    ctx.fillText('source', acx - aR * 1.25, acy + 24); ctx.fillText('gold foil', acx + 6, acy + aR * 0.35 + 12);
    ctx.fillText('drag the microscope ↻', acx + aR * 0.45, acy - aR - 8);
    // --- plot: counting rate vs angle ---
    const gx = px0 + 34, gy = acy + aR + 34, gw = pw - 50, gh = sh ? Math.max(60, bottom - gy - 20) : wide ? Math.max(120, H - gy - 110) : Math.max(70, bottom - gy - 20);
    const yMin = 1, yMax = 6;                                      // log10 flashes/min
    const X = (th) => gx + gw * th / 160, Y = (v) => gy + gh * (1 - (Math.log10(Math.max(v, 1e-9)) - yMin) / (yMax - yMin));
    ctx.fillStyle = 'rgba(12,14,18,0.85)'; ctx.fillRect(gx - 34, gy - 22, gw + 48, gh + 52);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 1;
    for (let e = yMin; e <= yMax; e++) { ctx.beginPath(); ctx.moveTo(gx, Y(10 ** e)); ctx.lineTo(gx + gw, Y(10 ** e)); ctx.stroke(); }
    for (let t = 0; t <= 160; t += 30) { ctx.beginPath(); ctx.moveTo(X(t), gy); ctx.lineTo(X(t), gy + gh); ctx.stroke(); }
    ctx.fillStyle = '#5f6973'; ctx.font = '10px system-ui, sans-serif';
    for (let e = yMin, st = gh / (yMax - yMin) < 16 ? 2 : 1; e < yMax; e += st) ctx.fillText(e === 0 ? '1' : `10${sup(e)}`, gx - 30, Y(10 ** e) + 3);
    for (let t = 0; t <= 150; t += 30) ctx.fillText(`${t}°`, X(t) - 6, gy + gh + 14);
    if (!ph) { ctx.fillStyle = '#7d8894'; ctx.fillText('flashes per minute vs angle', gx, gy - 8); }
    // Rutherford / Geant4 (everything on the plot stays inside its frame)
    ctx.save(); ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip();
    ctx.strokeStyle = '#8fc8ff'; ctx.lineWidth = 1.5; ctx.beginPath();
    for (let t = 3; t <= 160; t += 1) { const v = this.rate(t) * 60; t === 3 ? ctx.moveTo(X(t), Y(v)) : ctx.lineTo(X(t), Y(v)); }
    ctx.stroke();
    // Geiger & Marsden 1913, scaled to the curve at 45 degrees
    const s45 = this.rate(45) * 60 / 1435;
    ctx.strokeStyle = '#cfd6de'; ctx.lineWidth = 1;
    for (const [t, c] of GM1913) ctx.strokeRect(X(t) - 3, Y(c * s45) - 3, 6, 6);
    // where the microscope is now
    const mv = this.rate(this.theta) * 60;
    ctx.strokeStyle = 'rgba(255,211,77,0.35)'; ctx.setLineDash([2, 3]);
    ctx.beginPath(); ctx.moveTo(X(this.theta), gy); ctx.lineTo(X(this.theta), gy + gh); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(X(this.theta), Y(mv), 5, 0, 2 * Math.PI); ctx.fill();
    ctx.restore();
    // legend
    if (ph) {   // phones: the legend is one line above the plot, so it never covers the curve
      ctx.font = '10px system-ui, sans-serif'; let x = gx - 30;
      for (const [c, t] of [['#ffd34d', '● you'], ['#8fc8ff', '— prediction'], ['#cfd6de', '□ measured in 1913']]) { ctx.fillStyle = c; ctx.fillText(t, x, gy - 8); x += ctx.measureText(t).width + 12; }
    } else {
      const lx = gx + gw - 150, ly = gy + 6;
      ctx.font = '10px system-ui, sans-serif';
      ctx.fillStyle = '#ffd34d'; ctx.fillText('● your microscope', lx, ly + 8);
      ctx.fillStyle = '#8fc8ff'; ctx.fillText('— prediction (Rutherford)', lx, ly + 22);
      ctx.fillStyle = '#cfd6de'; ctx.fillText('□ measured in 1913', lx, ly + 36);
    }

    ctx.fillStyle = '#ffd34d'; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'center';
    if (!id) hLines.forEach((l, i) => ctx.fillText(l, eX, hY + i * hL));
    else {   // Identify: in the hint's place, what happened to each alpha (two columns)
      const items = [['#ffb066', 'went straight through'], ['#ffbe78', 'deflected'], ['#ff6b5a', 'bounced back'], ['#a8ffb4', 'flash on your screen']];
      ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'start';
      const colW = Math.min(170, hMax / 2), x0 = eX - colW;
      items.forEach(([c, t], i) => { const x = x0 + (i % 2) * colW, y = hY - 4 + Math.floor(i / 2) * 15; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + 4, y - 4, 4, 0, 2 * Math.PI); ctx.fill(); ctx.fillStyle = '#e8eef5'; ctx.fillText(t, x + 12, y); });
      ctx.textAlign = 'center';
    }
    ctx.textAlign = 'start';
  }
}

function sup(e) { return String(e).split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'['0123456789'.indexOf(c)] ?? (c === '-' ? '⁻' : c)).join(''); }
function poisson(mu) {
  if (mu > 50) return Math.max(0, Math.round(mu + Math.sqrt(mu) * Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random())));
  let L = Math.exp(-mu), k = 0, p = 1;
  do { k++; p *= Math.random(); } while (p > L);
  return k - 1;
}
