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
    size(); addEventListener('resize', () => { if (hero.clientWidth !== W || Math.abs(hero.clientHeight - H) > 1) size(); });
    if (!calm) { let t0 = 0; jobs.push(t => { const dt = Math.min(.05, (t - t0) / 1000); t0 = t; if (scrollY > H || s > .995) { if (s > .995) c.clearRect(0, 0, W, H); return; } c.clearRect(0, 0, W, H); const edge = (1 - s) * W; c.fillStyle = '#fff'; for (const f of fl) { f.y += f.v * dt; f.x += Math.sin(t / 1400 + f.p) * 9 * dt + 5 * dt; if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; } if (f.x > edge) continue; c.globalAlpha = .28 + .5 * (1 - f.z); c.beginPath(); c.arc(f.x, f.y, f.r, 0, 7); c.fill(); } c.globalAlpha = 1; }); }
  }

  /* the heat pump opens as you scroll */
  const ins = $('.inside');
  if (ins) {
    const cv = $('canvas', ins), c = cv.getContext('2d', { alpha: false }), steps = $$('.step', ins), bars = $$('li i', ins);
    const FX = .2867, FW = .6666; // the part of the picture that the phone file holds
    let N = 0, STOPS = [0, 0, 0, 0, 0], blobs = [], ready = new Map, busy = new Set, kind = '', near = false, pos = 0, drawn = '', step = -1, W = 0, H = 0, box = [0, 0, 0, 0];
    // unpack the pictures in a worker, so that scrolling never waits for them
    let wk = null, wid = 0; const wait = new Map;
    try { wk = new Worker(URL.createObjectURL(new Blob(['onmessage=async e=>{const[i,b]=e.data;try{const m=await createImageBitmap(b);postMessage([i,m],[m])}catch(x){postMessage([i,null])}}'], { type: 'text/javascript' }))); wk.onmessage = e => { const [i, m] = e.data, w = wait.get(i); wait.delete(i); m ? w[0](m) : here(w[2]).then(w[0], w[1]); }; wk.onerror = () => { wk = null; for (const w of wait.values()) here(w[2]).then(w[0], w[1]); wait.clear(); }; } catch { wk = null; }
    const unpack = b => wk ? new Promise((y, n) => { wait.set(++wid, [y, n, b]); wk.postMessage([wid, b]); }) : here(b);
    const here = b => self.createImageBitmap ? createImageBitmap(b) : new Promise((y, n) => { const a = new Image; a.onload = () => y(a); a.onerror = n; a.src = URL.createObjectURL(b); });
    // keep every sixth picture, and the ones around the current place; unpack the nearest first
    const fill = () => {
      if (!N) return; const at = Math.round(pos * (N - 1)), R = Math.min(20, Math.round(N / 6) + 4), keep = i => i % 10 === 0 || i === N - 1 || Math.abs(i - at) <= R;
      for (const [i, b] of ready) if (!keep(i)) { b.close?.(); ready.delete(i); }
      const want = []; for (let i = 0; i < N; i++) if (keep(i) && blobs[i] && !ready.has(i) && !busy.has(i)) want.push(i);
      want.sort((a, b) => Math.abs(a - at) - Math.abs(b - at));
      for (const i of want.slice(0, 4 - busy.size)) { const k = kind; busy.add(i); unpack(blobs[i]).then(b => { busy.delete(i); if (k === kind) ready.set(i, b); else b.close?.(); drawn = ''; fill(); }, () => { busy.delete(i); blobs[i] = null; }); }
    };
    const load = async k => {
      const r = await fetch(`${ins.dataset.src}${k}.bin`), rd = r.body?.getReader(); let buf = new Uint8Array(3e6), n = 0, idx = null, off = 0, done = 0;
      const add = v => { if (n + v.length > buf.length) { const b = new Uint8Array((n + v.length) * 1.5 | 0); b.set(buf.subarray(0, n)); buf = b; } buf.set(v, n); n += v.length; };
      const cut = () => { if (!idx && n > 4) { const l = new DataView(buf.buffer).getUint32(0, true); if (n >= 4 + l) { const j = JSON.parse(new TextDecoder().decode(buf.subarray(4, 4 + l))); idx = j.sizes; STOPS = j.stops.map(x => x / (idx.length - 1)); off = 4 + l; N = idx.length; blobs = Array(N); } } if (idx) { while (done < N && n >= off + idx[done]) { blobs[done] = new Blob([buf.slice(off, off + idx[done])], { type: 'image/webp' }); off += idx[done++]; } fill(); } };
      if (rd) for (;;) { const { value, done: end } = await rd.read(); if (k !== kind) return rd.cancel(); if (end) break; add(value); cut(); } else { add(new Uint8Array(await r.arrayBuffer())); cut(); }
    };
    const size = () => {
      const st = $('.stick', ins), w = st.clientWidth, h = st.clientHeight; if (w === W && h === H) return; W = w; H = h; // phones fire resize whenever the address bar moves
      const d = Math.min(devicePixelRatio || 1, 2), up = w < h, k = up && w <= 600 && w * .9375 <= h * .6 ? 'phone' : 'wide'; const z = up ? Math.max(w, Math.min(w * 1.5, h * .6 * 1.6)) : Math.max(w, h * 1.6), ih = z / 1.6, x = up ? clamp(w / 2 - z * .62, w - z, 0) : (w - z) / 2, y = up ? 60 : (h - ih) / 2;
      const ch = up ? Math.ceil(y + ih) : h; cv.style.height = ch + 'px'; cv.width = w * d; cv.height = ch * d; c.setTransform(d, 0, 0, d, 0, 0); c.imageSmoothingQuality = 'high'; // only the part with the picture
      box = k === 'phone' ? [x + z * FX, y, z * FW, ih] : [x, y, z, ih]; if (up) ins.style.setProperty('--b', y + ih + 'px');
      if (k !== kind) { kind = k; N = 0; ready.forEach(b => b.close?.()); ready.clear(); busy.clear(); if (near) load(k); } drawn = '';
    };
    const nearest = i => { for (let d = 0; d < N; d++) for (const j of [i - d, i + d]) if (ready.has(j)) return j; return -1; };
    const draw = () => {
      if (!N || !ready.size) return; const f = pos * (N - 1); let a = Math.floor(f + .001), t = f - a; if (t < .04) t = 0; if (t > .96) { a++; t = 0; }
      if (!ready.has(a) || (t && !ready.has(a + 1))) { a = nearest(Math.round(f)); t = 0; } const key = a + ':' + t.toFixed(2); if (key === drawn || a < 0) return; drawn = key;
      if (box[1] > 0) { c.fillStyle = '#adb3b4'; c.fillRect(0, 0, W, box[1] + 1); } c.drawImage(ready.get(a), ...box); if (t) { c.globalAlpha = t; c.drawImage(ready.get(a + 1), ...box); c.globalAlpha = 1; }
    };
    new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); near = true; load(kind); } }, { rootMargin: '1200px' }).observe(ins);
    size(); addEventListener('resize', size);
    let t0 = 0, last = -1;
    jobs.push(t => {
      const dt = Math.min(.05, (t - t0) / 1000); t0 = t; const b = ins.getBoundingClientRect(); if (b.top > innerHeight || b.bottom < 0) return;
      const p = clamp(-b.top / (b.height - H)) * 4.999, i = Math.min(4, Math.floor(p)), f = p - i, e = clamp((f - .2) / .72), to = STOPS[i] + ((STOPS[i + 1] ?? 1) - STOPS[i]) * e * e * (3 - 2 * e);
      const now = i === 4 || f < .55 ? i : f > .9 ? i + 1 : -1; if (now !== step) { step = now; steps.forEach((s, j) => s.classList.toggle('now', j === now)); }
      if (Math.abs(p - last) > .002) { last = p; bars.forEach((x, j) => x.style.transform = `scaleX(${clamp(p - j)})`); }
      const d = to - pos; pos = calm || Math.abs(d) < .0004 ? to : pos + d * (1 - Math.exp(-dt * 13)); if (d) fill(); draw();
    });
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
