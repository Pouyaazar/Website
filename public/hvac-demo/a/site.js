(() => {
  const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)], root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  /* header */
  const top = $('.top'), hero = $('.hero'), menu = $('.menu'); let last = scrollY;
  const bar = () => { const y = scrollY, over = hero && y < hero.offsetHeight - 80; top.classList.toggle('on-photo', !!over); top.classList.toggle('solid', !over && y > 20); top.classList.toggle('up', y > last && y > 500 && !top.contains(document.activeElement)); last = y; };
  menu.onclick = () => { const o = top.classList.toggle('open'); menu.setAttribute('aria-expanded', o); menu.textContent = o ? 'Close' : 'Menu'; document.body.style.overflow = o ? 'hidden' : ''; };
  addEventListener('keydown', e => e.key === 'Escape' && top.classList.contains('open') && (menu.click(), menu.focus()));

  /* January and July */
  const jobs = [];
  if (hero) {
    const r = $('#season'), out = $('#outside'), cv = $('canvas', hero), c = cv.getContext('2d'); let s = 0, raf = 0;
    const set = v => { s = v; hero.style.setProperty('--s', v); root.classList.toggle('july', v > .5); const t = Math.round(-8 + 42 * v); out.textContent = (t < 0 ? '−' + -t : t) + ' °C'; r.value = Math.round(v * 100); r.setAttribute('aria-valuetext', `${t} degrees outside, 21 degrees inside`); };
    const go = to => { cancelAnimationFrame(raf); if (calm) return set(to); const a = s, t0 = performance.now(), d = 1300; (function f(t) { const k = clamp((t - t0) / d), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; set(a + (to - a) * e); if (k < 1) raf = requestAnimationFrame(f); })(t0); };
    r.oninput = () => { cancelAnimationFrame(raf); set(r.value / 100); }; $$('[data-go]').forEach(b => b.onclick = () => go(+b.dataset.go)); set(0);
    let W, H, fl = []; const size = () => { const d = Math.min(devicePixelRatio || 1, 1.5); W = hero.clientWidth; H = hero.clientHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); fl = Array.from({ length: Math.min(170, W / 9) }, () => { const z = Math.random() ** 2.2; return { x: Math.random() * W, y: Math.random() * H, z, r: .8 + z * 3.4, v: 22 + z * 58, p: Math.random() * 7 }; }); };
    size(); addEventListener('resize', size);
    if (!calm) { let t0 = 0; jobs.push(t => { const dt = Math.min(.05, (t - t0) / 1000); t0 = t; if (scrollY > H || s > .995) { if (s > .995) c.clearRect(0, 0, W, H); return; } c.clearRect(0, 0, W, H); const edge = (1 - s) * W; c.fillStyle = '#fff'; for (const f of fl) { f.y += f.v * dt; f.x += Math.sin(t / 1400 + f.p) * 9 * dt + 5 * dt; if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; } if (f.x > edge) continue; c.globalAlpha = .28 + .5 * (1 - f.z); c.beginPath(); c.arc(f.x, f.y, f.r, 0, 7); c.fill(); } c.globalAlpha = 1; }); }
  }

  /* the heat pump opens as you scroll */
  const ins = $('.inside');
  if (ins) {
    const N = 42, cv = $('canvas', ins), c = cv.getContext('2d'), im = Array(6), steps = $$('.step', ins), bars = $$('li i', ins), stop = [0, 9, 21, 31, 41]; let cur = -1, shown = -1;
    // 42 pictures in 6 files of 7, one under the other
    const draw = () => { let i = Math.round(cur), k = -1; for (let d = 0; d < N && k < 0; d++) for (const j of [i - d, i + d]) if (im[Math.floor(j / 7)] && j >= 0) { k = j; break; } if (k < 0 || k === shown) return; shown = k; const a = im[Math.floor(k / 7)], aw = a.width, ah = a.height / 7, W = cv.width, H = cv.height, m = W < H, z = m ? Math.max(W / aw, Math.min(W / aw * 1.5, H * .6 / ah)) : Math.max(W / aw, H / ah), w = aw * z, h = ah * z; if (m) ins.style.setProperty('--b', (60 * W / cv.clientWidth + h) / (W / cv.clientWidth) + 'px'); c.drawImage(a, 0, (k % 7) * ah, aw, ah, m ? clamp(W / 2 - w * .62, W - w, 0) : (W - w) / 2, m ? 60 * W / cv.clientWidth : (H - h) / 2, w, h); };
    const size = () => { const d = Math.min(devicePixelRatio || 1, 2); cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; shown = -1; draw(); };
    const load = () => { for (let i = 0; i < 6; i++) { const a = new Image; a.onload = async () => { try { await a.decode(); } catch {} im[i] = a; shown = -1; draw(); }; a.src = `${ins.dataset.src}open-${i}.webp`; } };
    new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); load(); } }, { rootMargin: '900px' }).observe(ins);
    size(); addEventListener('resize', size);
    const at = () => { const b = ins.getBoundingClientRect(), p = clamp(-b.top / (b.height - innerHeight)) * 4.999, i = Math.min(4, Math.floor(p)), f = p - i; const a = stop[i], n = stop[i + 1] ?? a, e = clamp((f - .5) / .5); steps.forEach((s, j) => s.classList.toggle('now', j === i && (f < .74 || i === 4))); bars.forEach((x, j) => x.style.setProperty('--f', j < i ? 1 : j === i ? f : 0)); return a + (n - a) * (e * e * (3 - 2 * e)); };
    jobs.push(() => { const b = ins.getBoundingClientRect(); if (b.top > innerHeight || b.bottom < 0) return; const t = at(); cur = cur < 0 || calm ? t : cur + (t - cur) * .22; draw(); });
  }

  /* pictures: uncover once, then drift a little */
  const ph = $$('.ph'); const see = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { $('.rv', e.target).classList.add('seen'); see.unobserve(e.target); } }), { threshold: .12 }); $$('.rv').forEach(e => see.observe(e.parentElement)); // the parent, because a hidden picture is never 'in view'
  const drift = () => { if (!calm) for (const e of ph) { const b = e.getBoundingClientRect(); if (b.bottom > -50 && b.top < innerHeight + 50) e.style.setProperty('--y', clamp((b.top + b.height / 2 - innerHeight / 2) / innerHeight, -1, 1).toFixed(3)); } };

  /* heat demand, rule of thumb in watts per square metre */
  const calc = $('#calc');
  if (calc) {
    const up = () => { const d = new FormData(calc), m = +d.get('area'), [a, b] = d.get('age').split('-').map(Number), ppl = +d.get('people') * .25, lo = Math.max(2, Math.round(m * a / 1000 + ppl)), hi = Math.max(lo + 1, Math.round(m * b / 1000 + ppl)); $('#m2').textContent = m + ' m²'; $('#ppl').textContent = d.get('people'); $('#kw').textContent = lo + '–' + hi; const r = $('.bar'); r.style.setProperty('--a', clamp(lo / 30)); r.style.setProperty('--b', clamp(hi / 30)); $('#size').textContent = hi <= 7 ? 'A small heat pump is usually enough for a home like this.' : hi <= 14 ? 'A mid-size heat pump, like the one shown above, is the usual choice here.' : 'This is a lot of heat. Better insulation first could mean a smaller, cheaper heat pump.'; $('#take').href = `${calc.dataset.quote}?area=${m}&kw=${lo}-${hi}`; };
    calc.oninput = up; up();
  }

  /* quote form */
  const form = $('#quote');
  if (form) {
    const q = new URLSearchParams(location.search); if (/^\d{2,3}$/.test(q.get('area') || '')) { form.area.value = q.get('area'); if (/^\d+-\d+$/.test(q.get('kw') || '')) $('#from').textContent = `From your estimate: about ${q.get('kw').replace('-', '–')} kW.`; }
    const sv = q.get('service'); if (sv) $$('[name=service]').forEach(r => r.checked = r.value === sv);
    const bad = (f, m) => { const e = $('#e-' + f.name); e.textContent = m; f.setAttribute('aria-invalid', !!m); return !!m; };
    form.onsubmit = e => { const a = bad(form.person, form.person.value.trim() ? '' : 'Enter your name so we know who to ask for.'), b = bad(form.mail, /^\S+@\S+\.\S+$/.test(form.mail.value) ? '' : 'Enter an email address like name@example.com.'); if (a || b) { e.preventDefault(); return (a ? form.person : form.mail).focus(); } if (!form.dataset.demo) return; e.preventDefault(); const d = $('#done'); d.hidden = false; form.hidden = true; d.focus(); d.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); };
  }
  addEventListener('scroll', () => { bar(); drift(); }, { passive: true }); bar(); drift();
  (function loop(t) { for (const j of jobs) j(t); requestAnimationFrame(loop); })(0);
})();
