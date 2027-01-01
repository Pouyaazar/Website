// Ties the live smile to scrolling: gold word -> X-ray -> scan line -> real smile.
import { WORD } from './word.js';
import { TEETH } from './teeth.js';

const $ = (id) => document.getElementById(id);
const stage = $('stage'), pin = $('pin'), canvas = $('gl'), sand = $('sand'), poster = $('poster'), ink = $('ink'), bar = $('bar'), glow = bar.querySelector('i');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const STILL = { x: -38.788, y: -20.99, w: 66.84, yaw: .32 }; // where smile.webp sits, in millimetres around the bite: shown when there is no 3D
const SIZE = 3304219; // bytes of model.json
const TOP = 30, BOT = -34; // millimetres scanned above and below the bite


let W = 0, H = 0, view = null, dust = null, flat = false, ready = false, lost = false, t0 = 0, loaded = .06, yaw = 0, mid = 0, slow = 0, before = 0, drew = false, sel = -1, pick = 0, zoomed = 0, p = 0, drag = 0, spin = 0, dirty = true, shown = true, last = 0;

const lamp = { x: -8, y: 9, i: 0, tx: -8, ty: 9, t: -1e9 };
const pose = () => {
  const phone = W < 900, m = ss(.05, .26, p), z = ss(.80, .96, p);
  const a = phone ? { x: W * .5, y: H * .325, k: Math.min(W * .85 / 60, H * .36 / 46) } : { x: W * .725, y: H * .50, k: Math.min(W * .42 / 60, H * .60 / 46) };
  const b = phone ? { x: W * .5, y: H * .43, k: Math.min(W * .80 / 73, H * .60 / 60) } : { x: W * .5, y: H * .51, k: Math.min(W * .44 / 73, H * .80 / 60) };
  const ppm = mix(a.k, b.k, m) * (1 + (phone ? .05 : .22) * z) * (1 + (phone ? .16 : .06) * zoomed);
  return { cx: mix(a.x, b.x, m) - (phone ? 0 : W * .185) * zoomed + Math.sin(yaw) * 17 * ppm * mid, cy: mix(a.y, b.y, m) - H * (phone ? .07 : .115) * z - (phone ? H * .06 : -H * .06) * zoomed, ppm }; // the sine keeps a turned smile in the middle
};
const layout = () => { W = pin.clientWidth; H = pin.clientHeight; view?.resize(W, H); dust?.resize(W, H); dirty = true; };
const read = () => { const r = stage.getBoundingClientRect(); p = flat ? 0 : Math.min(1, Math.max(0, -r.top / (r.height - H) * 1.13)); shown = r.bottom > 0 && r.top < innerHeight; dirty = true; };

const frame = (now) => {
  requestAnimationFrame(frame);
  const moving = !calm.matches && shown;
  if (!shown || (!dirty && !(moving && now - last > 32))) return;
  dirty = false; last = now;
  if (dust && !t0) t0 = now;
  if (p < .84 && sel >= 0) choose(-1);
  pick += ((sel >= 0 ? 1 : 0) - pick) * .13; zoomed = pick; if (pick > .004 && pick < .996) dirty = true;
  const age = t0 ? (now - t0) / 1000 : 0, born = calm.matches ? 1 : Math.min(1, age / 2.4); if (born < 1) dirty = true;
  // the word lifts off (fly), and its dust settles into the X-ray (xray)
  const fly = ready ? Math.min(1, Math.max(0, (p - .05) / .23)) : 0, xray = ready ? ss(.14, .24, p) : 0, gold = 1 - ss(.17, .26, p) * (ready ? 1 : 0);
  const sway = moving ? Math.sin(now / 2600) * .045 : 0; spin += (drag - spin) * .14; if (Math.abs(drag - spin) > .001) dirty = true;
  yaw = flat ? STILL.yaw : mix(-.50, .32, ss(.08, .84, p)) + spin + sway; mid = flat ? 1 : ss(.06, .26, p);
  const q = pose();
  // scan position s: 1 = the line rests under the X-ray, 0 = it has passed the top and the real smile is back
  const s = 1 - ss(.56, .80, p), line = p > .5 && s < .002 ? 0 : p < .38 ? H * 2 : q.cy - mix(TOP, BOT, s) * q.ppm, on = ready ? ss(.40, .44, p) * (1 - ss(.80, .83, p)) : 0;
  pin.style.setProperty('--gx', (q.cx / W * 100).toFixed(1) + '%');
  $('hero').style.opacity = flat ? 1 : 1 - ss(.03, .10, p); $('hero').style.visibility = p > .11 && !flat ? 'hidden' : 'visible';
  $('hint').style.opacity = flat ? 0 : (1 - ss(.01, .06, p)) * ss(1.6, 2.6, calm.matches ? 9 : age);
  $('sayA').style.opacity = ss(.32, .37, p) * (1 - ss(W < 900 ? .49 : .72, W < 900 ? .52 : .76, p));
  $('sayB').style.opacity = ss(.53, .57, p) * (1 - ss(.72, .76, p));
  const fin = flat ? 0 : ss(.86, .94, p) * (1 - Math.min(1, pick * 2.5)); $('fin').style.opacity = fin; $('fin').style.visibility = fin > .02 ? 'visible' : 'hidden'; $('fin').style.setProperty('--up', (1 - fin) * 22 + 'px');
  // the line of light under the word: it also shows how much of the 3D has loaded
  const L = $('dawn').style, half0 = q.ppm * 31 * Math.min(1, loaded); L.left = q.cx - half0 + 'px'; L.width = half0 * 2 + 'px'; L.top = q.cy + 26.5 * q.ppm + 'px'; L.opacity = flat ? 0 : (1 - .72 * ss(1.8, 3.4, age)) * (1 - ss(.03, .09, p));
  bar.style.transform = `translateY(${q.cy - mix(TOP, BOT, s) * q.ppm}px)`; bar.style.opacity = on; bar.style.visibility = on > .01 ? 'visible' : 'hidden';
  const half = q.ppm * 37, centre = q.cx - Math.sin(yaw) * 17 * q.ppm * mid; glow.style.left = centre - half + 'px'; glow.style.width = half * 2 + 'px';

  // the word as a plain drawing: there from the first moment, until the gold dust has taken its place
  { const z = Math.min(66 / WORD.w, 45 / WORD.h) * q.ppm; Object.assign(ink.style, { width: WORD.w * z + 'px', height: WORD.h * z + 'px', left: q.cx - WORD.w * z / 2 + 'px', top: q.cy - WORD.h * z / 2 + 'px', opacity: flat ? 0 : (dust && !lost ? .7 * (1 - ss(.15, .85, born)) : .7) * (1 - ss(.03, .12, p)) }); }
  if (flat) { Object.assign(poster.style, { width: STILL.w * q.ppm + 'px', left: q.cx + STILL.x * q.ppm + 'px', top: q.cy + STILL.y * q.ppm + 'px' }); return; }
  const dusty = dust && gold > .004; sand.style.visibility = dusty ? 'visible' : 'hidden'; sand.style.opacity = gold;
  if (dusty) dust.draw({ cx: q.cx, cy: q.cy, ppm: q.ppm, yaw, t: calm.matches ? 1 : now / 1000 % 3600, born, m: fly });
  canvas.style.opacity = xray; canvas.style.visibility = xray > .004 ? 'visible' : 'hidden';
  if (xray <= .004) { drew = false; return; }
  // keep it smooth: draw fewer pixels when this device is struggling
  if (drew) { slow = now - before > 60 && now - before < 400 ? slow + 1 : Math.max(0, slow - .5); if (slow > 14) { view.coarser(); slow = 0; } } before = now; drew = true;
  // the dentist's lamp: follows the pointer, and wanders slowly by itself when nobody moves it
  lamp.i = ss(.84, .93, p); const idle = now - lamp.t > 2600;
  if (idle && !calm.matches) { lamp.tx = Math.sin(now / 2300) * 17; lamp.ty = 3 + Math.sin(now / 3100) * 7; }
  lamp.x += (lamp.tx - lamp.x) * (idle ? .03 : .16); lamp.y += (lamp.ty - lamp.y) * (idle ? .03 : .16); if (!idle) dirty = true;
  view.draw({ cx: q.cx, cy: q.cy, ppm: q.ppm, yaw, line, glow: on, lamp, sel: sel >= 0 ? sel : last0, pick });
};

// Turn the smile by dragging sideways; vertical swipes still scroll the page.
let from = null, moved = 0, last0 = -9;
const aim = (e) => { if (p < .84) return; const r = pin.getBoundingClientRect(), q = pose(); lamp.tx = Math.max(-34, Math.min(34, (e.clientX - r.left - q.cx) / q.ppm)); lamp.ty = Math.max(-18, Math.min(20, (q.cy - e.clientY + r.top) / q.ppm)); lamp.t = performance.now(); dirty = true; };
pin.addEventListener('pointermove', aim); pin.addEventListener('pointerdown', aim);

// Touch a tooth: it lights up, comes closer and introduces itself.
const card = $('tooth'), ORDER = [13, 11, 9, 7, 5, 3, 1, 0, 2, 4, 6, 8, 10, 12];
function choose(id) {
  if (id >= 0) last0 = id; const was = sel; sel = id; dirty = true; card.classList.toggle('on', id >= 0); card.inert = id < 0;
  if (id < 0) { if (was >= 0) drag = 0; return; }
  const up = id < 14, k = id % 14, i = k >> 1, viewerRight = k % 2 === 0, t = TEETH[(up ? 'u' : 'l') + i], q = up ? (viewerRight ? 2 : 1) : (viewerRight ? 3 : 4);
  drag = (viewerRight ? -1 : 1) * [0, .12, .34, .56, .72, .86, .96][i] - .32;
  $('t-name').textContent = t.name; $('t-side').textContent = `${up ? 'Upper jaw' : 'Lower jaw'}, your ${viewerRight ? 'left' : 'right'} side`; $('t-num').textContent = q * 10 + i + 1;
  $('t-job').textContent = t.job; $('t-care').textContent = t.care; $('t-link').href = '#' + t.link; $('t-link').textContent = t.linkText;
}
const step = (d) => { const row = sel < 14 ? 0 : 14, n = ORDER.indexOf(sel % 14); choose(row + ORDER[(n + d + 14) % 14]); };
$('t-next').onclick = () => step(1); $('t-prev').onclick = () => step(-1); $('t-close').onclick = () => { choose(-1); $('meet').focus({ preventScroll: true }); };
$('t-jaw').onclick = () => choose((sel + 14) % 28); $('meet').onclick = () => { choose(0); $('t-close').focus({ preventScroll: true }); };
addEventListener('keydown', (e) => { if (e.key === 'Escape' && sel >= 0) choose(-1); });
canvas.addEventListener('pointerdown', (e) => { from = { x: e.clientX, y: e.clientY, d: drag }; moved = 0; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => { if (from) { moved = Math.max(moved, Math.hypot(e.clientX - from.x, e.clientY - from.y)); if (moved < 6) return; drag = Math.max(-1.3, Math.min(1.1, from.d + (e.clientX - from.x) / 260)); dirty = true; } });
for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, (e) => { if (n === 'pointerup' && from && moved < 6 && p > .86 && view) { const r = canvas.getBoundingClientRect(); choose(view.toothAt(e.clientX - r.left, e.clientY - r.top)); } from = null; });

addEventListener('scroll', read, { passive: true });
new ResizeObserver(() => { layout(); read(); }).observe(pin);
layout(); read(); requestAnimationFrame(frame);

const fallback = (err) => { // no 3D on this device: a still smile and a normal, short first screen
  console.warn('3D unavailable, still image shown:', err); flat = true; poster.style.display = 'block'; sand.style.visibility = 'hidden'; stage.style.height = '100svh'; layout(); read();
};
ink.setAttribute('viewBox', `0 0 ${WORD.w} ${WORD.h}`); ink.querySelector('path').setAttribute('d', WORD.d);
sand.addEventListener('webglcontextlost', () => { lost = true; dirty = true; }); sand.addEventListener('webglcontextrestored', () => { lost = false; dirty = true; });
canvas.addEventListener('webglcontextlost', () => { if (!flat) fallback('the graphics memory was taken away'); });
try { // the 3D parts are large, so they are fetched only now, with the word already on the screen
  const [{ createDust }, { createSmile }] = await Promise.all([import('./dust.js'), import('./smile.js')]);
  dust = await createDust(sand, W < 900); dust.resize(W, H); dirty = true;
  const made = await createSmile(canvas, (n) => { loaded = Math.max(.06, n / SIZE); dirty = true; });
  made.resize(W, H); dust.land(made.surf); view = made; loaded = 1; ready = true; dirty = true;
} catch (err) { dust = null; fallback(err); }
