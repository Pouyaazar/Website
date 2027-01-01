// Services list, the panel that shows one treatment, menu and form.
{
  const $ = (id) => document.getElementById(id);
  const treatments = [
    { id: 'implant', steps: [[0, 'The post settles gently into the bone'], [0.54, 'Over a few months, the bone grips the post'], [0.69, 'The crown goes on top']], a: 'Dental', b: 'implant', text: 'The implant post takes the place of the missing root, and a crown sits on it.', alt: 'Titanium implant with a ceramic crown' },
    { id: 'veneers', steps: [[0, 'The tooth surface is lightly prepared'], [0.5, 'The veneer is bonded to the tooth']], a: 'Ceramic', b: 'veneers', text: 'Thin ceramic shells that improve the colour, shape and size of the front teeth.', alt: 'Ceramic veneer in front of a prepared tooth' },
    { id: 'crown', steps: [[0, 'The weak tooth is prepared'], [0.5, 'The crown is bonded in place']], a: 'Dental', b: 'crown', text: 'A crown covers a weak or broken tooth completely, like a strong cap.', alt: 'Ceramic crown above a prepared tooth' },
    { id: 'root', steps: [[0, 'The infection is inside the root'], [0.24, 'The canals are cleaned'], [0.56, 'The canals are filled and sealed']], a: 'Root canal', b: 'treatment', text: 'The infection inside the tooth is cleaned out, so you can keep your own tooth where possible.', alt: 'Molar with two roots' },
    { id: 'ortho', steps: [[0, 'The teeth are out of line'], [0.14, 'The wire moves them slowly'], [0.86, 'The teeth reach their place']], a: 'Braces and', b: 'alignment', text: 'Brackets and a wire guide the teeth into place with light, steady pressure.', alt: 'Teeth with metal brackets and a wire', wide: true },
    { id: 'white', steps: [[0, 'Tartar and stains sit on the tooth'], [0.1, 'The tartar comes off'], [0.66, 'If needed, the tooth is whitened']], a: 'Cleaning and', b: 'whitening', text: 'Tartar and stains are removed first. Then a dentist supervises the whitening.', alt: 'Front tooth before and after whitening' },
    { id: 'fixed', steps: [[0, 'Posts are placed in the bone'], [0.48, 'Over a few months, the bone grips the posts'], [0.66, 'The teeth are fitted on the posts']], a: 'Teeth on', b: 'implants', text: 'When several teeth are missing, a fixed or removable set of teeth rests on a few implants.', alt: 'Three joined crowns on two implants' },
    { id: 'fill', steps: [[0, 'Part of the tooth is decayed'], [0.2, 'The decay is removed'], [0.5, 'Filling material is added in layers'], [0.86, 'The tooth gets its full shape back']], a: 'Tooth', b: 'filling', text: 'The decayed or broken part of the tooth is removed and rebuilt with filling material.', alt: 'Molar with a decayed part being filled' },
    { id: 'composite', steps: [[0, 'The tooth surface is prepared'], [0.14, 'Tooth-coloured material is added in layers'], [0.67, 'Blue light hardens it'], [0.86, 'The surface is polished']], a: 'Composite', b: 'veneers', text: 'Tooth-coloured material is shaped on the tooth in layers to correct its colour, its form or a gap.', alt: 'Layers of composite on a front tooth' },
    { id: 'bridge', steps: [[0, 'One tooth is missing'], [0.28, 'The teeth on both sides are prepared'], [0.57, 'The bridge is bonded onto them']], a: 'Dental', b: 'bridge', text: 'Joined crowns fill the gap and rest on the teeth on both sides of it.', alt: 'Three-unit bridge on two teeth' },
    { id: 'denture', steps: [[0, 'The teeth are missing'], [0.13, 'The denture is made to fit your gums'], [0.4, 'It sits on the gums'], [0.73, 'You take it out yourself to clean it']], a: 'Removable', b: 'dentures', text: 'Missing teeth are replaced with a denture that you can take out and clean yourself.', alt: 'Full lower denture on the gums' },
    { id: 'extract', steps: [[0, 'The area around the tooth is numbed'], [0.24, 'The tooth is gently loosened'], [0.5, 'The tooth comes out'], [0.77, 'The space heals little by little']], a: 'Tooth', b: 'removal', text: 'When a tooth can’t be saved, it’s removed under local anaesthetic, and we explain how to look after the area.', alt: 'Tooth coming out of the gum and bone' }
  ];
  // The list of treatments: [name of its scene and picture, name, small second line]
  const services = [['implant', 'Dental implant'], ['fixed', 'Teeth on implants', 'Fixed or removable'], ['ortho', 'Braces and alignment'], ['fill', 'Filling'], ['composite', 'Composite veneers'], ['veneers', 'Ceramic veneers'], ['crown', 'Crown'], ['bridge', 'Bridge'], ['denture', 'Removable dentures'], ['root', 'Root canal treatment'], ['extract', 'Tooth removal'], ['white', 'Cleaning and whitening']];
  $('f-kind').innerHTML = ['Not sure yet', ...services.map((s) => s[1])].map((n) => `<option>${n}</option>`).join('');
  const img = (src, cls = '', alt = '') => `<img class="${cls}" src="/clinic-demo/${src}.webp" alt="${alt}" loading="lazy" decoding="async">`;
  const parts = {
    implant: (t) => img('implant-bone', 'fade', t.alt) + '<div class="spin"><i></i></div>' + img('implant-top', 'cap') + img('implant', 'full fade'),
    veneers: (t) => img('veneers-base', 'base', t.alt) + img('veneers-cap', 'cap') + img('veneers', 'full'),
    crown: (t) => img('crown-base', 'base', t.alt) + img('crown-cap', 'cap') + img('crown', 'full'),
    root: (t) => img('root', 'full', t.alt) + img('root-empty', 'inside') + '<div class="canal ill"><i></i></div><div class="canal fill"><i></i></div>',
    ortho: (t) => `<div class="strip" role="img" aria-label="${t.alt}" style="background-image:url(/clinic-demo/ortho.webp)"></div><div class="strip" aria-hidden="true" style="background-image:url(/clinic-demo/ortho.webp)"></div>`,
    white: (t) => img('white-stained', 'base', t.alt) + img('white', 'full') + img('white-x', 'glow') + '<div class="chips"></div>',
    fixed: (t) => img('fixed-bone', 'base', t.alt) + '<div class="spin"><i></i></div>'.repeat(2) + img('fixed-cap', 'cap'),
    fill: (t) => img('fill-clean', 'base', t.alt) + img('fill-rot', 'rot') + '<div class="chips"></div>' + img('fill-bad', 'bad') + img('fill-new', 'add') + img('root', 'full'),
    composite: (t) => img('white-stained', 'base', t.alt) + [1, 2, 3].map((n) => img('comp-' + n, 'layer')).join('') + '<div class="light"></div><div class="shine"><i></i></div>',
    bridge: (t) => img('bridge-bone', '', t.alt) + img('bridge-base', 'base') + img('bridge-teeth', 'teeth') + img('bridge-cap', 'cap'),
    denture: (t) => img('denture-ridge', '', t.alt) + '<div class="turn"></div>'.repeat(2),
    extract: (t) => img('extract-bone', '', t.alt) + img('extract-clot', 'clot') + img('extract-healed', 'healed') + '<div class="numb"></div>' + img('extract-tooth', 'tooth')
  };
  const scene = (id) => treatments.find((t) => t.id === id);
  const PLAY = '<svg class="play" viewBox="0 0 16 18" fill="currentColor" aria-hidden="true"><path d="M1 1.500v15a.8.8 0 0 0 1.200.7l12.600-7.500a.8.8 0 0 0 0-1.400L2.200.8A.8.8 0 0 0 1 1.500Z"/></svg>';
  $('list').innerHTML = services.map(([id, name, sub]) => `<button type="button" data-id="${id}" aria-haspopup="dialog"><img src="/clinic-demo/t-${id}.webp" alt="" width="88" height="88" loading="lazy"><span>${name}${sub ? `<i>${sub}</i>` : ''}</span>${PLAY}</button>`).join('');
  // One treatment at a time, in a panel over the page. Its pictures are fetched only when it is opened.
  const care = $('care'); let stop = () => {};
  const open = async (id) => {
    const t = scene(id); if (!t) return; stop(); $('f-kind').value = services.find((s) => s[0] === id)[1];
    $('care-h').innerHTML = `${t.a} <em>${t.b}</em>`; $('care-p').textContent = t.text;
    $('care-now').innerHTML = t.steps.map(([a, s]) => `<li data-at="${a}">${s}</li>`).join('');
    $('care-see').innerHTML = `<div class="obj${t.wide ? ' wide' : ''}"><div class="n">${parts[id](t).replaceAll('loading="lazy"', '')}</div></div>`;
    if (!care.open) care.showModal(); care.scrollTop = 0;
    let live = true, halt = () => { live = false; }; stop = () => halt();
    const { play } = await import('./acts.js'); if (!live) return;
    const again = () => { halt(); live = true; halt = play(id, $('care-see').querySelector('.obj'), $('care-now').children); }; again(); $('care-again').onclick = again;
  };
  $('list').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) open(b.dataset.id); });
  addEventListener('click', (e) => { const id = e.target.closest?.('a[href^="#"]')?.getAttribute('href').slice(1); if (id && scene(id)) { e.preventDefault(); open(id); } }); // links to a treatment from elsewhere, such as the tooth card
  care.addEventListener('click', (e) => { if (e.target === care || e.target.closest('.x')) care.close(); });
  care.addEventListener('close', () => { if (care.open) return; stop(); $('care-see').textContent = ''; });
  $('care-book').addEventListener('click', (e) => { e.preventDefault(); care.close(); $('form').scrollIntoView(); if (matchMedia('(hover: hover)').matches) $('f-name').focus({ preventScroll: true }); });
  const steps = [
    ['Check-up and a talk', 'You tell us what’s wrong, we check your teeth and gums, and we take an X-ray if one is needed.'],
    ['Your plan and its cost', 'We explain the steps, the time and the cost in plain words, all at once. The decision is yours.'],
    ['Care after treatment', 'You learn how to look after your teeth at home, and we agree on a date for the next check.']
  ];
  $('steps').innerHTML = steps.map(([h, p]) => `<details><summary>${h}<svg width="20" height="20" stroke="#85512a" stroke-width="1.6" aria-hidden="true"><path d="M10 1v18M1 10h18"/></svg></summary><p style="margin-top:8px;max-width:520px">${p}</p></details>`).join('');

  // Booking stays in reach: a slim header on computers, a bar at the bottom on phones (it steps aside while the form itself is on the screen).
  const top = document.querySelector('header'), quick = $('quick'); let atForm = false;
  const reach = () => { top.classList.toggle('solid', scrollY > 60); const on = scrollY > innerHeight * .3 && !atForm; quick.classList.toggle('on', on); quick.inert = !on; };
  new IntersectionObserver((a) => { atForm = a[a.length - 1].isIntersecting; reach(); }).observe($('form')); addEventListener('scroll', reach, { passive: true }); reach();

  $('burger').onclick = () => { const on = $('menu').classList.toggle('on'); $('burger').setAttribute('aria-expanded', on); };
  $('menu').onclick = () => { $('menu').classList.remove('on'); $('burger').setAttribute('aria-expanded', false); };
  const tell = (html) => { $('sent').innerHTML = html; $('sent').style.color = '#e5b483'; };
  // The scanner film: plays without sound while it is on screen, unless the visitor paused it.
  const film = $('film'), play = $('film-play'); let held = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const label = () => { play.setAttribute('aria-pressed', !film.paused); play.setAttribute('aria-label', film.paused ? 'Play film' : 'Pause film'); };
  for (const e of ['play', 'pause']) film.addEventListener(e, label); label();
  const start = () => film.play().catch(() => {}), flip = () => { held = !film.paused; held ? film.pause() : start(); };
  play.onclick = film.onclick = flip;
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) film.pause(); else if (!held) start(); }, { threshold: .4 }).observe(film);
  $('form').addEventListener('submit', (e) => { e.preventDefault(); e.target.reset(); tell('That’s how a request would work on a live site. This is a demo, so nothing was sent.'); });
}
