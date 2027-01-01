// Before and after: a line of light sweeps across once, then the visitor drags it.
const CASES = [ // [picture, treatment, description]
  ['ortho', 'Braces', 'Crowded teeth before treatment and straight teeth at the end of it'],
  ['white', 'Cleaning and whitening', 'A stained front tooth, cleaned and then whitened'],
  ['fill', 'Filling', 'A decayed molar, rebuilt to its full shape']
];
const $ = (id) => document.getElementById(id), box = $('wipe'), calm = matchMedia('(prefers-reduced-motion: reduce)');
let now = 1, x = 0, raf = 0, seen = false, turn = 0;
const ease = (k) => k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
const set = (v) => { // x = how much of the picture, from the right, is already "after"
  x = Math.max(0, Math.min(100, v)); box.style.setProperty('--x', x + '%'); box.setAttribute('aria-valuenow', Math.round(x));
  const o = box.querySelector('.when.o'), n = box.querySelector('.when.n'); if (o) { o.style.opacity = x < 82 ? 1 : 0; n.style.opacity = x > 18 ? 1 : 0; }
};
const sweep = () => { // before -> after, a moment to look, then back to the middle
  cancelAnimationFrame(raf); if (calm.matches) return set(50); const t0 = performance.now() + 900;
  const step = (t) => { const s = (t - t0) / 1000; set(s < 0 ? 0 : s < 2.6 ? 100 * ease(s / 2.6) : s < 3.8 ? 100 : 100 - 50 * ease(Math.min(1, (s - 3.8) / 1.3))); if (s < 5.1) raf = requestAnimationFrame(step); };
  raf = requestAnimationFrame(step);
};
const load = (src, alt, cls) => { const i = new Image(); i.src = src; i.alt = alt; i.className = cls; i.draggable = false; return i.decode().then(() => i); };
const show = async (n) => {
  const me = ++turn; cancelAnimationFrame(raf); now = n; $('case-n').textContent = `${n} of ${CASES.length}`; const [file, kind, about] = CASES[n - 1]; $('case-t').textContent = kind; $('case-d').textContent = about;
  try {
    const both = await Promise.all([load(`/clinic-demo/case-${file}-after.webp`, `${kind}, after treatment (3D simulation)`, 'new'), load(`/clinic-demo/case-${file}-before.webp`, `${kind}, before treatment (3D simulation)`, 'old')]); if (me !== turn) return;
    box.innerHTML = '<i class="ray"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m9 7-5 5 5 5M15 7l5 5-5 5"/></svg></i><span class="when o">Before</span><span class="when n">After</span>'; box.prepend(...both); set(0); if (seen) sweep(); const next = CASES[n % CASES.length][0]; for (const s of ['before', 'after']) new Image().src = `/clinic-demo/case-${next}-${s}.webp`;
  } catch (err) { console.warn('case picture not loaded', err); }
};
const at = (e) => { const r = box.getBoundingClientRect(); set((r.right - e.clientX) / r.width * 100); };
let from = null; // on a phone, a finger that only wants to scroll must not move the line
box.addEventListener('pointerdown', (e) => { from = { x: e.clientX, on: e.pointerType === 'mouse' }; box.setPointerCapture(e.pointerId); if (from.on) { cancelAnimationFrame(raf); at(e); } });
box.addEventListener('pointermove', (e) => { if (!from) return; if (!from.on && Math.abs(e.clientX - from.x) > 5) { from.on = true; cancelAnimationFrame(raf); } if (from.on) at(e); });
box.addEventListener('pointerup', (e) => { if (from && !from.on) { cancelAnimationFrame(raf); at(e); } from = null; }); box.addEventListener('pointercancel', () => { from = null; });
box.addEventListener('keydown', (e) => { const d = { ArrowLeft: 5, ArrowRight: -5, Home: 100, End: -100 }[e.key]; if (d) { e.preventDefault(); cancelAnimationFrame(raf); set(x + d); } });
const go = (d) => { seen = true; show((now - 1 + d + CASES.length) % CASES.length + 1); }; $('case-next').onclick = () => go(1); $('case-prev').onclick = () => go(-1);
// Pictures load only as the section comes near; the sweep waits until it can be seen.
new IntersectionObserver((a, o) => { if (a[0].isIntersecting) { o.disconnect(); show(1); } }, { rootMargin: '900px' }).observe(box);
new IntersectionObserver((a, o) => { if (a[0].isIntersecting) { o.disconnect(); seen = true; if (box.querySelector('img')) sweep(); } }, { threshold: .6 }).observe(box);
