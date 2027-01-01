// Each treatment has its own small scene (q from 0 to 1), played when its panel opens.
import { GEO, CHIPS } from './geo.js';
const cl = (x) => Math.min(1, Math.max(0, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, out = (x) => 1 - Math.pow(1 - cl(x), 3);
const move = (el, v, mm, extra = '') => { el.style.transform = `translate(${v[0] * mm * 100}%,${v[1] * mm * 100}%) ${extra}`; };
const $1 = (o, s) => o.querySelector(s), bump = (x, at, w) => Math.exp(-Math.pow((x - at) / w, 2));

const make = {
  implant(o) {
    const g = GEO.implant, spin = $1(o, '.spin'), strip = spin.firstChild, cap = $1(o, '.cap'), full = $1(o, '.full'), bone = $1(o, '.fade'), [x0, y0, x1, y1] = g.box;
    Object.assign(spin.style, { left: x0 * 100 + '%', top: y0 * 100 + '%', width: (x1 - x0) * 100 + '%', height: (y1 - y0) * 100 + '%', right: 'auto', bottom: 'auto' });
    return (q) => {
      const a = ss(0, .10, q), z = (innerWidth < 900 ? 1.5 : 6.9) * (1 - ss(.02, .16, q)) + 16.1 * (1 - cl((q - .14) / .40)), turn = z / 2.4, f = ((Math.floor(turn * 20) % 20) + 20) % 20;
      spin.style.opacity = a; spin.style.transform = `translateY(${g.up[1] * z / (y1 - y0) * 100}%)`; strip.style.transform = `translateX(${-f * 5}%)`;
      const c = out((q - .69) / .24); cap.style.opacity = ss(.67, .76, q); move(cap, g.up, 13 * (1 - c)); const e = ss(.92, .99, q); full.style.opacity = e; cap.style.visibility = spin.style.visibility = bone.style.visibility = e > .99 ? 'hidden' : 'visible';
    };
  },
  crown(o) {
    const g = GEO.crown, cap = $1(o, '.cap'), base = $1(o, '.base'), full = $1(o, '.full');
    return (q) => { const c = ss(.18, .80, q), hit = Math.exp(-Math.pow((q - .84) / .03, 2)); cap.style.opacity = ss(0, .14, q); move(cap, g.up, 5 * (1 - c) - 8.6 * c, `rotate(${(1 - c) * -9}deg)`); base.style.transform = `translateY(${hit * .5}%)`; const e = ss(.86, .97, q); full.style.opacity = e; cap.style.visibility = base.style.visibility = e > .99 ? 'hidden' : 'visible'; };
  },
  veneers(o) {
    const g = GEO.veneers, cap = $1(o, '.cap'), base = $1(o, '.base'), full = $1(o, '.full');
    return (q) => { const c = ss(.18, .84, q); cap.style.opacity = ss(0, .14, q); move(cap, g.front, 3.4 * (1 - c) - 8.4 * c, `rotate(${(1 - c) * 7}deg)`); const e = ss(.86, .97, q); full.style.opacity = e; cap.style.visibility = base.style.visibility = e > .99 ? 'hidden' : 'visible'; };
  },
  root(o) {
    const full = $1(o, '.full'), inside = $1(o, '.inside'), ill = $1(o, '.ill'), i = ill.firstChild, fill = $1(o, '.fill'), f = fill.firstChild;
    i.style.background = 'radial-gradient(60% 45% at 50% 40%,#ff5a3c,#b3121c 70%)'; f.style.background = 'linear-gradient(#fff3d8,#f0b56e)'; ill.style.filter = 'drop-shadow(0 0 10px rgba(255,60,40,.9))'; fill.style.filter = 'drop-shadow(0 0 8px rgba(255,200,120,.65))';
    return (q) => { const open = ss(.02, .20, q) * (1 - ss(.88, 1, q)); full.style.opacity = 1 - open * .93; inside.style.opacity = open; ill.style.opacity = open * (.82 + .18 * Math.sin(q * 60)); i.style.clipPath = `inset(${ss(.24, .52, q) * 82}% 0 0 0)`; if (q > .53) ill.style.opacity = 0; fill.style.opacity = open; f.style.clipPath = `inset(${82 - ss(.56, .86, q) * 82}% 0 0 0)`; };
  },
  ortho(o) { const [a, b] = o.querySelectorAll('.strip'); return (q) => { const f = ss(.12, .90, q) * 9, n = Math.min(8, Math.floor(f)); a.style.backgroundPosition = `0 ${n / 9 * 100}%`; b.style.backgroundPosition = `0 ${(n + 1) / 9 * 100}%`; b.style.opacity = f - n; }; },
  white(o) {
    const full = $1(o, '.full'), glow = $1(o, '.glow'), box = $1(o, '.chips'), [AW, AH] = CHIPS.atlas;
    const chips = CHIPS.list.map((c, i) => { const e = document.createElement('div'); e.className = 'chip'; Object.assign(e.style, { left: c.x / 8.2 + '%', top: c.y / 8.2 + '%', width: c.w / 8.2 + '%', height: c.h / 8.2 + '%', backgroundSize: `${AW / c.w * 100}% ${AH / c.h * 100}%`, backgroundPosition: `${c.u / Math.max(1, AW - c.w) * 100}% ${c.v / Math.max(1, AH - c.h) * 100}%` }); box.append(e); const r = Math.sin(i * 12.9898) * 43758.5453 % 1; return { e, c, r, side: Math.sign(c.x + c.w / 2 - CHIPS.mid) || 1 }; });
    const order = chips.map((_, i) => i).sort((a, b) => chips[a].r - chips[b].r), rank = []; order.forEach((n, i) => { rank[n] = i / order.length; });
    return (q) => {
      chips.forEach(({ e, r, side }, i) => { const t = cl((q - .04 - rank[i] * .42) / .24), shake = t > 0 && t < .16 ? Math.sin(t * 260) * 1.2 : 0, fall = Math.max(0, t - .14) / .86; e.style.transform = `translate(${side * fall * (90 + 130 * Math.abs(r)) + shake}%,${fall * fall * 900 - fall * 120}%) rotate(${side * fall * (120 + 160 * r)}deg)`; e.style.opacity = 1 - ss(.72, 1, t); });
      full.style.opacity = ss(.42, .68, q); glow.style.opacity = ss(.72, 1, q);
    };
  },
  // Two screws turn into the bone one after the other, then three joined crowns come down on them.
  fixed(o) {
    const boxes = [[.1927, .4522, .3508, .8315], [.6492, .4522, .8073, .8315]], cap = $1(o, '.cap');
    const spins = [...o.querySelectorAll('.spin')].map((e, i) => { const [x0, t0, x1, t1] = boxes[i]; Object.assign(e.style, { left: x0 * 100 + '%', top: t0 * 100 + '%', width: (x1 - x0) * 100 + '%', height: (t1 - t0) * 100 + '%', right: 'auto', bottom: 'auto' }); return { e, strip: e.firstChild, h: t1 - t0 }; });
    return (q) => {
      spins.forEach(({ e, strip, h }, i) => { const p = q - i * .07, z = 1.5 * (1 - ss(.02, .12, p)) + 14.5 * (1 - cl((p - .08) / .36)), turn = z / 2.4; e.style.opacity = ss(0, .08, p); e.style.transform = `translateY(${-.0239 * z / h * 100}%)`; strip.style.transform = `translateX(${-(((Math.floor(turn * 20) % 20) + 20) % 20) * 5}%)`; });
      const c = out((q - .68) / .22); cap.style.opacity = ss(.66, .74, q); move(cap, [0, -.0239], 7 * (1 - c));
    };
  },
  // The two neighbours are shaped, then the bridge comes down on both of them.
  bridge(o) {
    const teeth = $1(o, '.teeth'), base = $1(o, '.base'), cap = $1(o, '.cap');
    return (q) => { const t = ss(.30, .48, q), c = ss(.58, .84, q), hit = bump(q, .87, .03); teeth.style.opacity = 1 - t; base.style.opacity = ss(.26, .36, q); cap.style.opacity = ss(.56, .66, q); move(cap, [0, -.0195], 7 * (1 - c), `rotate(${(1 - c) * -3}deg)`); base.style.transform = `translateY(${hit * .4}%)`; };
  },
  // Decay breaks away in pieces, then the filling rises in three layers.
  fill(o) {
    const box = $1(o, '.chips'), rot = $1(o, '.rot'), bad = $1(o, '.bad'), add = $1(o, '.add'), full = $1(o, '.full'), X = [375, 440, 508, 580], Y = [25, 88, 150, 232], jit = (i, j, k) => (Math.sin(i * 12.9 + j * 78.2 + k * 37.7) * 43758.5 % 1) * 13, at = (i, j) => [X[i] + (i % 3 ? jit(i, j, 1) : 0), Y[j] + (j % 3 ? jit(i, j, 2) : 0)], chips = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const e = new Image(), p = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], c = [0, 1].map((k) => p.reduce((s, v) => s + v[k], 0) / 32.8); e.src = '/clinic-demo/fill-bad.webp'; e.alt = ''; e.style.clipPath = `polygon(${p.map((v) => v.map((n) => n / 8.2 + '%').join(' ')).join(',')})`; e.style.transformOrigin = c.map((n) => n + '%').join(' '); box.append(e); chips.push({ e, d: j * .035 + Math.abs(jit(i, j, 3)) * .006, r: jit(i, j, 4) / 13, far: .6 + i * .35 }); }
    return (q) => {
      for (const { e, d, r, far } of chips) { const t = cl((q - .20 - d) / .22), shake = t > 0 && t < .2 ? Math.sin(t * 200) * .35 : 0, f = Math.max(0, t - .15) / .85; e.style.transform = `translate(${f * far * 22 + shake}%,${f * f * 62 - f * 13}%) rotate(${f * (90 + 160 * r)}deg)`; e.style.opacity = 1 - ss(.6, 1, t); }
      bad.style.opacity = q < .2 ? 1 : 0; rot.style.opacity = 1 - ss(.26, .46, q); const up = (ss(.50, .59, q) + ss(.62, .71, q) + ss(.74, .83, q)) / 3; add.style.opacity = q > .5 ? 1 : 0; add.style.clipPath = `inset(${(232 - 207 * up) / 8.2}% 0 0 0)`; full.style.opacity = ss(.86, .97, q);
    };
  },
  // Three layers of resin, each set by a blue light, then a last polish.
  composite(o) {
    const L = [...o.querySelectorAll('.layer')], light = $1(o, '.light'), shine = $1(o, '.shine').firstChild, start = [.14, .34, .54]; L.forEach((e) => { e.style.transformOrigin = '47% 78%'; });
    return (q) => { L.forEach((e, i) => { const t = ss(start[i], start[i] + .12, q); e.style.opacity = i === 2 ? t : cl(t * 1.6); if (i < 2) e.style.transform = `scale(${.72 + .28 * t})`; }); light.style.opacity = Math.max(.55 * bump(q, .30, .022), .55 * bump(q, .50, .022), ss(.68, .72, q) * (1 - ss(.80, .85, q)) * (.88 + .12 * Math.sin(q * 90))); shine.style.transform = `translateX(${-100 + 200 * ss(.86, 1, q)}%)`; };
  },
  // The denture turns, sits down on the gum, and comes off again.
  denture(o) {
    const [a, b] = o.querySelectorAll('.turn'), n = 10;
    return (q) => { const off = ss(.74, .96, q), f = ss(.18, .50, q) * (n - 1) - off * 5, i = Math.min(n - 2, Math.max(0, Math.floor(f))), lift = 1 - ss(.22, .54, q) + .74 * off, y = -52 * lift + bump(q, .55, .02) * .8; [a, b].forEach((e, k) => { e.style.backgroundPosition = `0 ${(i + k) / (n - 1) * 100}%`; e.style.transform = `translateY(${y}%)`; }); const s = ss(.12, .22, q); a.style.opacity = s; b.style.opacity = s * cl(f - i); };
  },
  // Numb, loosen, lift out, heal.
  extract(o) {
    const tooth = $1(o, '.tooth'), numb = $1(o, '.numb'), clot = $1(o, '.clot'), healed = $1(o, '.healed'); tooth.style.transformOrigin = '50% 77%';
    return (q) => { const loose = ss(.24, .34, q) * (1 - ss(.50, .56, q)), up = ss(.50, .74, q); numb.style.opacity = ss(.02, .10, q) * (1 - ss(.24, .36, q)) * (.75 + .25 * Math.sin(q * 50)); tooth.style.transform = `translateY(${-up * 46 - loose * 1.2}%) rotate(${Math.sin((q - .24) * 62) * 4.5 * loose + up * 7}deg)`; tooth.style.opacity = 1 - ss(.64, .74, q); clot.style.opacity = ss(.50, .60, q); healed.style.opacity = ss(.78, .98, q); };
  }
};

// Plays one scene from start to end, once its pictures are ready. Returns a function that stops it.
const LENGTH = 4400, LONG = { fixed: 5400, bridge: 5000, fill: 5600, composite: 5800, denture: 5800, extract: 5800 }, EXTRA = { fixed: ['/clinic-demo/implant-spin.webp'], denture: ['/clinic-demo/denture-turn.webp'], implant: ['/clinic-demo/implant-spin.webp'], root: ['/clinic-demo/root-canal.webp'], white: ['/clinic-demo/white-chips.webp'], ortho: ['/clinic-demo/ortho.webp'] }, ready = new WeakMap();
export function play(id, box, steps) {
  let raf = 0, on = true; if (!ready.has(box)) ready.set(box, make[id](box)); const show = ready.get(box), list = [...steps];
  const draw = (q) => { show(q); const at = list.filter((s) => q >= +s.dataset.at).length - 1; list.forEach((s, i) => { s.className = i === at ? 'on' : i < at ? 'past' : ''; }); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { draw(1); return () => {}; }
  draw(0);
  const pics = [...box.querySelectorAll('img')].map((i) => i.decode().catch(() => {})).concat((EXTRA[id] || []).map((src) => { const i = new Image(); i.src = src; return i.decode().catch(() => {}); }));
  Promise.race([Promise.all(pics), new Promise((r) => setTimeout(r, 6000))]).then(() => {
    let t0 = 0; const step = (now) => { if (!on) return; t0 ||= now + 350; const q = cl((now - t0) / (LONG[id] || LENGTH)); draw(q); if (q < 1) raf = requestAnimationFrame(step); }; if (on) raf = requestAnimationFrame(step);
  });
  return () => { on = false; cancelAnimationFrame(raf); };
}
