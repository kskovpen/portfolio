// Screen layout shared by the flat (Canvas2D) scenes.
// On phones the experiment caption covers the top of the screen and the button bar (one or two rows)
// covers the bottom, so each scene draws its content between them, with its footer text wrapped
// to the screen width just above the buttons.

export const narrow = (W) => W < 640;
// a phone held sideways: little height, so scenes go side by side and start below the caption
export const short = (W, H) => H < 500 && W > H * 1.2;   // implies every scene's "wide" test

// a phone, upright or sideways: bigger text and less of it
export const phone = () => typeof innerWidth !== 'undefined' && Math.min(innerWidth, innerHeight) < 500;

// top of the free area: below the top row (the Back button and the experiment's title), measured, so the
// notch / Dynamic Island inset is included. An expanded caption (tapped open) is a temporary overlay.
export function safeTop() {
  let y = 20;
  const back = document.getElementById('home-btn')?.getBoundingClientRect();
  if (back?.height) y = Math.max(y, back.bottom + 10);
  const cap = document.getElementById('caption');
  if (cap?.classList.contains('show') && cap.classList.contains('mini')) y = Math.max(y, cap.getBoundingClientRect().bottom + 10);
  return y;
}

// Phones: every canvas label 20 % larger. The scenes set fonts as 'NNpx ...' strings; scaling them here
// keeps one place to tune instead of a phone variant of each of them.
if (typeof CanvasRenderingContext2D !== 'undefined') {   // (absent in the Node checks in tests/)
  const P = CanvasRenderingContext2D.prototype, d = Object.getOwnPropertyDescriptor(P, 'font');
  Object.defineProperty(P, 'font', {
    get: d.get,
    set(v) { d.set.call(this, phone() ? v.replace(/(\d+(?:\.\d+)?)px/, (_, n) => `${Math.round(n * 1.2)}px`) : v); },
  });
}

function wrap(ctx, text, maxW) {
  const lines = []; let line = '';
  for (const w of text.split(' ')) {
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

// Footer: a bold title and a grey line under it, wrapped to the screen, above the button bar.
// Returns { top, draw } so the scene can lay itself out above `top` and draw the footer last.
export function footer(ctx, W, H, title, sub, titleFont = '600 13px system-ui, sans-serif') {
  // stay above the button bar and, where shown, the scale bar and frame-rate line at the bottom left
  let bottom = H;
  for (const id of ['bar', 'scale', 'stats']) {
    const r = document.getElementById(id)?.getBoundingClientRect();
    if (r && r.height) bottom = Math.min(bottom, r.top);     // hidden elements have no height
  }
  if (bottom === H) bottom = H - 50;
  bottom -= 12;
  const maxW = W - 32;
  // phones: the title line only (the "How it works" cards carry the explanation), in bigger type
  const k = phone() ? 1.2 : 1, lt = Math.round(17 * k), ls = 15;
  ctx.font = titleFont; const tl = title ? wrap(ctx, title, maxW) : [];
  ctx.font = '11px system-ui, sans-serif'; const sl = sub && !phone() ? wrap(ctx, sub, maxW) : [];
  const h = tl.length * lt + sl.length * ls;
  const top = bottom - h;
  return {
    top: top - 10,
    draw() {
      let y = top + 13;
      // phones: centred, like the buttons under it
      const c = phone(), x = c ? W / 2 : 16;
      ctx.textAlign = c ? 'center' : 'start';
      ctx.fillStyle = '#cfd6de'; ctx.font = titleFont;
      for (const l of tl) { ctx.fillText(l, x, y); y += lt; }
      ctx.fillStyle = '#7d8894'; ctx.font = '11px system-ui, sans-serif';
      for (const l of sl) { ctx.fillText(l, x, y - 2); y += ls; }
      ctx.textAlign = 'start';
    },
  };
}
