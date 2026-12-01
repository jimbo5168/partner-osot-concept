/* Keyline · speed-to-lead program cockpit · independent concept by Jim Chao · synthetic data.
   Libraries (CDN with self-hosted fallback): GSAP 3.13 (ScrollTrigger, SplitText, Flip), anime.js 3.2.2, Motion 11, Lenis.
   Hand-ported patterns: React Bits CountUp / DecryptedText / SplitText word rise; Aceternity card spotlight, pointer
   border glow and Animated Beam (goal tree, scope links, dependency pulses); Uiverse pill radio, conic-border button;
   Motion spring magnetic buttons; anime.js opening entrance and four-line hand-over wipe; GSAP Flip for the scope fold. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  document.documentElement.classList.add('js');
  gsap.registerPlugin(ScrollTrigger, SplitText, Flip);
  gsap.defaults({ ease: 'power3.out', duration: 0.7 });
  const C = { ink: '#0b2027', night: '#0b2027', fog: '#e8eeee', sun: '#ffc53d', red: '#d6293e', muted: '#4a636c',
    teal: '#0f766e', tang: '#d9480f', plum: '#862e9c', harb: '#0369a1', ops: '#3d5560', ext: '#7d9299',
    tealL: '#14b8a6', tangL: '#ff8a3d', plumL: '#c77dde', harbL: '#4dabf7' };
  const TEAM = {
    intake: { name: 'Lead Intake', c: C.teal, l: C.tealL }, msg: { name: 'Messaging', c: C.tang, l: C.tangL },
    app: { name: 'Mobile App', c: C.plum, l: C.plumL }, sup: { name: 'Support Ops', c: C.harb, l: C.harbL },
    ops: { name: 'Operations', c: C.ops, l: '#9fb3ba' }, ext: { name: 'External', c: C.ext, l: C.ext }
  };
  const svg = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  /* ---------------- seeded random, seen-once observer ---------------- */
  let seed = 30;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const seenIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; seenIO.unobserve(e.target); const fns = e.target.__onSeen || []; e.target.__onSeen = null; fns.forEach(fn => fn());
  }), { threshold: 0, rootMargin: '0px 0px -8% 0px' }) : null;
  function onSeen(node, fn) { if (!node) return; if (!seenIO) return fn(); (node.__onSeen = node.__onSeen || []).push(fn); seenIO.observe(node); }
  const inView = n => { const r = n.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 && r.width > 0; };

  /* ---------------- React Bits: CountUp ---------------- */
  function fmtNum(n, v) {
    const dec = +(n.dataset.dec || 0), pre = n.dataset.prefix || '', suf = n.dataset.suffix || '';
    let s = v.toFixed(dec); if (!dec) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return pre + s + suf;
  }
  function countUp(n, dur = 1.5, from = 0) {
    const to = parseFloat(n.dataset.count);
    if (RM) { n.textContent = fmtNum(n, to); return; }
    const o = { v: from };
    gsap.to(o, { v: to, duration: dur, ease: 'expo.out', onUpdate: () => (n.textContent = fmtNum(n, o.v)) });
  }
  $$('[data-count]').forEach(n => { if (!n.closest('.hero') && !n.closest('.flip__back')) onSeen(n, () => countUp(n)); });

  /* ---------------- React Bits: DecryptedText ---------------- */
  const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789-:';
  function decrypt(n, final, dur = 900) {
    if (RM) { n.textContent = final; return; }
    const t0 = performance.now();
    (function f(now) {
      const p = Math.min(1, (now - t0) / dur), k = Math.floor(final.length * p);
      n.textContent = final.slice(0, k) + final.slice(k).replace(/[^\s.,≤]/g, () => GLYPHS[(Math.random() * GLYPHS.length) | 0]);
      if (p < 1) requestAnimationFrame(f); else n.textContent = final;
    })(t0);
  }

  /* ---------------- rounded polyline helpers (transit lines) ---------------- */
  function roundPath(pts, r) {
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
      const l1 = Math.hypot(x1 - x0, y1 - y0), l2 = Math.hypot(x2 - x1, y2 - y1), rr = Math.min(r, l1 / 2, l2 / 2);
      const ax = x1 - ((x1 - x0) / l1) * rr, ay = y1 - ((y1 - y0) / l1) * rr, bx = x1 + ((x2 - x1) / l2) * rr, by = y1 + ((y2 - y1) / l2) * rr;
      d += ` L${ax},${ay} Q${x1},${y1} ${bx},${by}`;
    }
    const L = pts[pts.length - 1]; return d + ` L${L[0]},${L[1]}`;
  }

  /* ================= OPENING: the night map ================= */
  const intro = $('#intro'), map = $('#introMap');
  const LINES = [TEAM.intake, TEAM.msg, TEAM.app, TEAM.sup];
  let M = null;            // built map: { paths, ghosts, lbls, stn, time, halo, jn, S }
  function buildMap() {
    const w = innerWidth, h = innerHeight, mob = w < 760;
    map.setAttribute('viewBox', `0 0 ${w} ${h}`); map.innerHTML = '';
    const Sx = mob ? w * 0.7 : Math.min(w * 0.76, w - 220), Sy = mob ? h * 0.36 : h * 0.4, R = mob ? 46 : 60;
    const trunk = mob ? w * 0.2 : w * 0.11, gap = mob ? 8 : 11;
    const ys = mob ? [Sy - 92, Sy - 40, Sy + 40, Sy + 92] : [h * 0.17, h * 0.29, h * 0.55, h * 0.67];
    const g = svg('g', {}, map), gd = svg('g', {}, map), gl = svg('g', {}, map), gt = svg('g', {}, map);
    const paths = [], ghosts = [], lbls = [];
    ys.forEach((y, i) => {
      const o = (i - 1.5) * gap, jx = Sx - R - trunk, xb = jx - Math.abs(y - (Sy + o));
      const pts = [[-40, y], [xb, y], [jx, Sy + o], [Sx - R * 0.55, Sy + o]];
      const d = roundPath(pts, 26);
      ghosts.push(svg('path', { d, class: 'ln-ghost' }, g));
      const p = svg('path', { d, class: 'ln', stroke: LINES[i].l }, g);
      const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p.__L = L; paths.push(p);
      if (!mob) {
        const lg = svg('g', { class: 'ln-lbl', opacity: 0 }, gl), tw = LINES[i].name.length * 7.6 + 24;
        const lx = xb + (jx - xb) * 0.66, ly = y + (Sy + o - y) * 0.66;
        svg('rect', { x: lx - tw / 2, y: ly - 14, width: tw, height: 28, rx: 14, stroke: LINES[i].l }, lg);
        svg('text', { x: lx, y: ly + 4.5, 'text-anchor': 'middle' }, lg).textContent = LINES[i].name;
        lbls.push(lg);
      }
    });
    const jx = Sx - R - trunk;
    const jn = svg('g', { opacity: 0 }, gl);
    svg('rect', { x: jx - 9, y: Sy - gap * 2.6, width: 18, height: gap * 5.2, rx: 9, class: 'jn' }, jn);
    const jl = svg('text', { x: mob ? jx : jx + 14, y: Sy + gap * 2.6 + 24, 'text-anchor': mob ? 'middle' : 'start', class: 'jn-lbl' }, jn); jl.textContent = 'KL-03 · routing';
    const halo = svg('circle', { cx: Sx, cy: Sy, r: R + 14, class: 'stn-halo', opacity: 0 }, gt);
    const stn = svg('g', { opacity: 0 }, gt);
    svg('circle', { cx: Sx, cy: Sy, r: R, class: 'stn-ring' }, stn);
    const time = svg('text', { x: Sx, y: Sy - (mob ? 3 : 6), class: 'stn-time', 'font-size': mob ? 13 : 30 }, stn); time.textContent = '≤ 5:00';
    const sl = svg('text', { x: Sx, y: Sy + (mob ? 17 : 26), class: 'stn-lbl', 'font-size': mob ? 6.5 : 11 }, stn); sl.textContent = 'first reply';
    M = { paths, ghosts, lbls, stn, time, sl, halo, jn, S: [Sx, Sy], R, gd, mob };
  }
  buildMap();

  // leads riding the lines
  let leads = [], leadMode = 'off', leadRAF = 0, leadLast = 0, leadSpawn = 0;
  function leadFrame(now) {
    const dt = Math.min(0.05, (now - leadLast) / 1000 || 0); leadLast = now;
    if (leadMode !== 'off') {
      leadSpawn -= dt;
      if (leadSpawn <= 0 && leads.length < 26) {
        leadSpawn = leadMode === 'fast' ? 0.16 : 0.32;
        const li = (Math.random() * 4) | 0, p = M.paths[li];
        const c = svg('circle', { r: M.mob ? 4 : 6, class: 'lead', fill: '#e9f3f2' }, M.gd);
        leads.push({ c, p, s: 0, L: p.__L, v: leadMode === 'fast' ? p.__L / 1.6 : p.__L / (5 + Math.random() * 4), age: 0 });
      }
    }
    leads = leads.filter(ld => {
      ld.s += ld.v * dt; ld.age += dt;
      if (ld.s >= ld.L) {
        ld.c.remove();
        if (leadMode === 'fast') gsap.fromTo(M.halo, { attr: { r: M.R + 4 }, opacity: 0.9 }, { attr: { r: M.R + 26 }, opacity: 0, duration: 0.8 });
        return false;
      }
      const pt = ld.p.getPointAtLength(ld.s); ld.c.setAttribute('cx', pt.x); ld.c.setAttribute('cy', pt.y);
      if (leadMode === 'slow' && ld.s / ld.L > 0.45) ld.c.setAttribute('fill', C.red);
      if (leadMode === 'fast') ld.c.setAttribute('fill', ld.s / ld.L > 0.5 ? C.sun : '#e9f3f2');
      return true;
    });
    if (!exited) leadRAF = requestAnimationFrame(leadFrame);
  }
  function leadsOn(mode) { leadMode = mode; if (!leadRAF && !RM) { leadLast = performance.now(); leadRAF = requestAnimationFrame(leadFrame); } }
  function speedUpLeads() { leads.forEach(ld => { ld.v = Math.max(ld.v, ld.L / 1.6); }); }

  const showStation = () => gsap.to(M.stn, { opacity: 1, duration: 0.8, ease: 'back.out(1.6)' });
  function drawLine(i, d = 0) {
    const p = M.paths[i]; if (!p) return;
    gsap.to(p, { strokeDashoffset: 0, duration: RM ? 0 : 1.1, delay: d, ease: 'power2.inOut' });
    if (M.lbls[i]) gsap.to(M.lbls[i], { opacity: 1, duration: 0.5, delay: d + 0.5 });
  }
  function setMapFinal() { showStation(); M.paths.forEach((p, i) => drawLine(i)); gsap.set(M.jn, { opacity: 1 }); M.time.textContent = '4:30'; M.sl.textContent = 'median reply'; gsap.set(M.halo, { opacity: 0.5 }); }

  // title entrance
  if (!RM) {
    $$('.intro__line[data-scramble]').forEach((n, i) => setTimeout(() => decrypt(n, n.dataset.scramble, 800), 450 + i * 360));
    anime({ targets: '.intro__line--soft, .intro__kicker', opacity: [0, 1], translateY: [24, 0], duration: 1100, delay: anime.stagger(240, { start: 900 }), easing: 'easeOutExpo' });
    anime({ targets: '.btn-enter, .intro__hint, .intro__skip', opacity: [0, 1], translateY: [16, 0], duration: 900, delay: anime.stagger(120, { start: 1500 }), easing: 'easeOutExpo' });
    // idle: ghost lines breathe, station waits
    gsap.fromTo(M.ghosts, { opacity: 0 }, { opacity: 1, duration: 1.4, stagger: 0.15, delay: 0.3 });
    gsap.to(M.stn, { opacity: 0.35, duration: 1.2, delay: 1.2 });
  }

  /* ---- Opening story (34.95 s, timed to assets/audio/story.mp3, built phrase by phrase with 0.55 s gaps).
     t = when the phrase starts, e = when it ends (seconds from clip start), measured from the generated clip.
     While the clip plays the page follows the clip's own clock (audio.currentTime). ---- */
  const STORY = [
    { t: 0.0, e: 7.67, txt: 'Monday, 9 a.m. One goal lands on the program desk: every new lead gets a first reply within five minutes.' },
    { t: 8.22, e: 13.07, txt: 'Today the median is 41 minutes, and four teams each own a piece of the path.' },
    { t: 13.62, e: 17.04, txt: 'Lead Intake, Messaging, Mobile App and Support Ops.' },
    { t: 17.59, e: 23.16, txt: 'The riskiest link is KL-03: routing each lead to an agent who is actually free.' },
    { t: 23.71, e: 30.07, txt: 'So the program gets one dependency map, a re-plan ready before the slip, and one live status view.' },
    { t: 30.62, e: 34.91, txt: 'And leadership gets one page: a recommendation, the risk, and a date.', hl: true }
  ];
  const STORY_END = 35.5;
  // Visual cues in seconds of the same clip (team lines land on each spoken team name).
  const CUE = { goal: 0.9, card0: 3.2, median: 8.6, card1: 9.2, l0: 13.65, card2: 13.9, l1: 14.5, l2: 15.45, l3: 16.2, risk: 18.6, id: 19.2, plan: 24.0, card4: 24.4, rec: 31.0 };
  const storyEl = $('#story'), storyText = $('#storyText');
  const words = [], phraseEls = [];
  STORY.forEach(seg => {
    const ph = el('span', 'sp'); ph.style.display = RM ? 'inline' : 'none'; storyText.appendChild(ph); phraseEls.push(ph);
    const ws = seg.txt.split(' '), span = (seg.e - seg.t) * 0.9;
    ws.forEach((w, i) => {
      const n = el('span', 'w' + (seg.hl ? ' hl' : ''), null); n.textContent = w;
      ph.appendChild(n); ph.appendChild(document.createTextNode(' '));
      words.push({ el: n, at: seg.t + (span * i) / ws.length });
    });
  });
  const caret = el('span', 'caret'); caret.setAttribute('aria-hidden', 'true'); storyText.appendChild(caret);
  const ocEls = $$('.oc');
  let deckTop = -1;
  function deal(k) {   // stacked notification deck: the new card lands on top, older cards step back
    deckTop = k;
    ocEls.forEach((n, i) => {
      if (i > k) return;
      const depth = k - i;
      if (i === k) gsap.fromTo(n, { opacity: 0, y: 40, scale: 0.9, rotate: -2 }, { opacity: 1, y: 0, scale: 1, rotate: 0, duration: 0.7, ease: 'back.out(1.5)' });
      else gsap.to(n, { opacity: depth > 2 ? 0 : 1 - depth * 0.3, y: -depth * 14, scale: 1 - depth * 0.05, duration: 0.5, zIndex: 10 - depth });
      n.style.zIndex = 10 - depth;
    });
  }

  let entered = false, storyDone = false, storyRAF = 0;
  function enter(withSound) {
    if (entered) return; entered = true;
    let audio = null;
    if (withSound && window.Sound) { Sound.startAll(); audio = Sound.say('story'); }
    const center = $('#introCenter');
    const show = () => { center.style.display = 'none'; storyEl.hidden = false; $('#storySkip').focus({ preventScroll: true }); };
    if (RM) show();
    else anime({ targets: center, opacity: [1, 0], translateY: [0, -18], duration: 500, easing: 'easeInQuad', complete: show });
    const fired = {}, once = (k, fn) => { if (!fired[k]) { fired[k] = 1; fn(); } };
    let t0 = performance.now() + (RM ? 0 : 500), lastPh = -1;
    function tick(now) {
      let t;
      if (audio && !audio.paused && audio.currentTime > 0) { t = audio.currentTime; t0 = now - t * 1000; }
      else t = Math.max(0, (now - t0) / 1000);
      words.forEach(x => { if (t >= x.at) x.el.classList.add('on'); });
      let ph = -1; STORY.forEach((s, i) => { if (t >= s.t) ph = i; });
      if (ph !== lastPh) {
        lastPh = ph;
        phraseEls.forEach((p, i) => {
          if (i === ph) { p.style.display = 'inline'; p.style.opacity = 1; }
          if (i < ph - 1 && p.style.display !== 'none') gsap.to(p, { opacity: 0, duration: 0.3, onComplete: () => (p.style.display = 'none') });
          else if (i === ph - 1) gsap.to(p, { opacity: 0.38, duration: 0.4 });
        });
      }
      if (t >= CUE.goal) once('goal', () => { showStation(); gsap.fromTo(M.halo, { opacity: 0, attr: { r: M.R } }, { opacity: 0.6, attr: { r: M.R + 14 }, duration: 1.2 }); });
      if (t >= CUE.card0) once('card0', () => deal(0));
      if (t >= CUE.median) once('median', () => {
        M.time.style.fill = '#ff8f9c'; decrypt(M.time, '41 min', 700); M.sl.textContent = 'median today';
        leadsOn('slow');
      });
      if (t >= CUE.card1) once('card1', () => { deal(1); const o = { v: 0 }; gsap.to(o, { v: 41, duration: 2, ease: 'power2.out', onUpdate: () => ($('#ocMed').textContent = Math.round(o.v)) }); });
      ['l0', 'l1', 'l2', 'l3'].forEach((k, i) => { if (t >= CUE[k]) once(k, () => drawLine(i)); });
      if (t >= CUE.card2) once('card2', () => deal(2));
      if (t >= CUE.risk) once('risk', () => {
        gsap.to(M.jn, { opacity: 1, duration: 0.4 });
        const r = M.jn.querySelector('rect'); r.style.stroke = C.red;
        gsap.fromTo(r, { scale: 1.6, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.7, ease: 'elastic.out(1,0.4)' });
        deal(3);
      });
      if (t >= CUE.id) once('id', () => { $('#storyId').classList.add('on'); decrypt($('#storyGoal'), '≤ 5 min', 700); decrypt($('#storyRisk'), 'KL-03', 800); });
      if (t >= CUE.plan) once('plan', () => {
        leadsOn('fast'); speedUpLeads();
        M.jn.querySelector('rect').style.stroke = C.sun;
        const o = { v: 41 }; M.time.style.fill = C.sun; M.sl.textContent = 'median reply';
        gsap.to(o, { v: 4.5, duration: 3, ease: 'power3.inOut', onUpdate: () => { const m = Math.floor(o.v), s = Math.round((o.v - m) * 60); M.time.textContent = o.v > 9.95 ? Math.round(o.v) + ' min' : m + ':' + String(s).padStart(2, '0'); } });
      });
      if (t >= CUE.card4) once('card4', () => deal(4));
      if (t >= CUE.rec) once('rec', () => deal(5));
      if (t >= STORY_END) once('end', () => { caret.remove(); setTimeout(() => exitIntro(withSound), 1300); });
      if (!storyDone) storyRAF = requestAnimationFrame(tick);
    }
    if (RM) {
      words.forEach(x => x.el.classList.add('on')); $('#storyId').classList.add('on'); $('#storySkip').textContent = 'Continue';
      setMapFinal(); gsap.set(ocEls[5], { opacity: 1 });
      if (audio) audio.addEventListener('ended', () => exitIntro(withSound), { once: true });
      return;
    }
    storyRAF = requestAnimationFrame(tick);
  }
  $('#storySkip').addEventListener('click', () => { if (window.Sound) Sound.stopClip(); exitIntro(window.Sound && Sound.voiceOn); });

  let exited = false;
  function exitIntro(withSound) {
    if (exited) return; exited = true; storyDone = true; cancelAnimationFrame(storyRAF);
    const finish = () => {
      cancelAnimationFrame(leadRAF); leads = [];
      intro.style.display = 'none';
      document.body.classList.remove('is-intro'); document.body.classList.add('is-in');
      ScrollTrigger.refresh(); heroIn(); $('#main').focus({ preventScroll: true }); layoutSegs(); drawAll();
      if (withSound && window.Sound) setTimeout(() => Sound.say('intro'), 400);
    };
    if (RM) return finish();
    // four team-coloured panels sweep up over the night map, then the fog panel takes over
    const tl = anime.timeline({ easing: 'easeInOutExpo', complete: finish });
    tl.add({ targets: [...ocEls, '#story'], opacity: 0, translateY: -20, duration: 520 })
      .add({ targets: '#introWipe i', translateY: ['101%', '0%'], duration: 700, delay: anime.stagger(80) }, 250)
      .add({ targets: '#introWipe i', backgroundColor: C.fog, duration: 350, delay: anime.stagger(50) }, 950)
      .add({ targets: intro, opacity: [1, 0], duration: 450 }, 1350);
  }
  $('#enterBtn').addEventListener('click', () => enter(true));
  $('#skipBtn').addEventListener('click', () => enter(false));
  $('#main').setAttribute('tabindex', '-1');
  $('#musicBtn').addEventListener('click', () => Sound.toggleMusic());
  $('#voiceBtn').addEventListener('click', () => { Sound.toggleVoice(); if (Sound.voiceOn) { Sound.resetSpoken(); const cur = currentSection(); if (cur && cur.dataset.narrate) Sound.say(cur.dataset.narrate); } });
  $('#replayIntro').addEventListener('click', () => location.reload());
  addEventListener('resize', () => { if (!entered) { buildMap(); gsap.set(M.ghosts, { opacity: 1 }); gsap.set(M.stn, { opacity: 0.35 }); } });

  /* ================= LENIS + SCROLL ================= */
  let lenis = null;
  if (!RM && window.Lenis) {
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id === '#main') return;
    const t = $(id); if (!t) return; e.preventDefault();
    lenis ? lenis.scrollTo(t, { offset: -60 }) : t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  }));
  gsap.to('#navProgress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
  const sections = $$('main section[id]');
  function currentSection() { const y = innerHeight * 0.4; return sections.find(s => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom > y; }); }
  sections.forEach(s => ScrollTrigger.create({
    trigger: s, start: 'top 45%', end: 'bottom 45%',
    onToggle: self => {
      const a = $(`[data-rail="${s.id}"]`); if (a) a.classList.toggle('is-on', self.isActive);
      if (self.isActive && s.dataset.narrate && window.Sound && document.body.classList.contains('is-in')) Sound.say(s.dataset.narrate);
    }
  }));

  /* ================= CARD FX: tilt + spotlight + border glow + magnetic + cursor dot ================= */
  function armCard(n) {
    if (!FINE || RM || n.__armed) return; n.__armed = true;
    const noTilt = n.hasAttribute('data-notilt');
    const rx = gsap.quickTo(n, '--rx', { duration: 0.5, ease: 'power3.out' });
    const ry = gsap.quickTo(n, '--ry', { duration: 0.5, ease: 'power3.out' });
    n.addEventListener('pointermove', e => {
      const r = n.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      n.style.setProperty('--mx', x * 100 + '%'); n.style.setProperty('--my', y * 100 + '%');
      const big = noTilt ? 1.4 : r.width > 560 ? 3 : 7;
      rx((0.5 - y) * big); ry((x - 0.5) * big);
    });
    n.addEventListener('pointerenter', () => n.classList.add('is-hot'));
    n.addEventListener('pointerleave', () => { n.classList.remove('is-hot'); rx(0); ry(0); });
  }
  $$('.card-fx').forEach(armCard);
  function armMagnet(b) {
    const { animate } = window.Motion || {};
    if (!animate || !FINE || RM) return;
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); animate(b, { x: (e.clientX - r.left - r.width / 2) * 0.2, y: (e.clientY - r.top - r.height / 2) * 0.28 }, { type: 'spring', stiffness: 260, damping: 18 }); });
    b.addEventListener('pointerleave', () => animate(b, { x: 0, y: 0 }, { type: 'spring', stiffness: 200, damping: 14 }));
  }
  $$('.btn-enter, .btn-ink, .btn-line, .dock__btn').forEach(armMagnet);
  if (FINE && !RM) {
    const dot = $('#cursorDot'), gx = gsap.quickTo(dot, 'x', { duration: 0.35 }), gy = gsap.quickTo(dot, 'y', { duration: 0.35 });
    addEventListener('pointermove', e => { gx(e.clientX); gy(e.clientY); });
    document.addEventListener('pointerover', e => dot.classList.toggle('is-big', !!e.target.closest('button, a, .tn--ws, .rlist li')));
  }
  const idleGlow = n => { if (FINE || RM) return; n.classList.add('idle-glow'); setTimeout(() => n.classList.remove('idle-glow'), 1400); };

  /* ================= REVEALS (visible the moment they enter view) ================= */
  const titleEls = [];
  const revealEls = $$('main .sec .card-fx, main .sec .sec__num, main .sec .sec__jd, main .sec .why__role, main .sec .why__gap');
  function reveal(n) {
    if (n.__shown) return; n.__shown = true;
    const sib = n.parentElement ? [...n.parentElement.children].indexOf(n) : 0;
    const d = Math.min(0.3, Math.max(0, sib) * 0.06);
    if (n.classList.contains('card-fx')) gsap.to(n, { opacity: 1, '--ty': '0px', duration: 0.65, delay: d, ease: 'power3.out', onComplete: () => idleGlow(n) });
    else gsap.to(n, { opacity: 1, y: 0, duration: 0.6, delay: d });
  }
  if (!RM) {
    revealEls.forEach(n => { if (n.classList.contains('card-fx')) gsap.set(n, { opacity: 0, '--ty': '28px' }); else gsap.set(n, { opacity: 0, y: 18 }); onSeen(n, () => reveal(n)); });
    setInterval(() => {   // safety net: anything on screen that is still hidden gets shown at once
      if (!document.body.classList.contains('is-in')) return;
      revealEls.forEach(n => { if (!n.__shown && inView(n)) reveal(n); });
      titleEls.forEach(h => { if (!h.__shown && inView(h)) h.__go(); });
    }, 250);
    $$('.sec__title').forEach(h => {
      const split = new SplitText(h, { type: 'words' });
      split.words.forEach(wd => { const ln = el('span', 'ln'); ln.style.display = 'inline-block'; wd.parentNode.insertBefore(ln, wd); ln.appendChild(wd); });
      gsap.set(split.words, { yPercent: 110 });
      const go = () => { if (h.__shown) return; h.__shown = true; gsap.to(split.words, { yPercent: 0, duration: 0.8, stagger: 0.035, ease: 'expo.out' }); };
      h.__go = go; titleEls.push(h); onSeen(h, go);
    });
  }

  /* ================= SEGMENTED CONTROLS ================= */
  const segs = [];
  function radio(seg, cb) {
    const btns = $$('button', seg), thumb = $('.seg__thumb', seg);
    const place = (b, anim) => { const p = { x: b.offsetLeft, width: b.offsetWidth, height: b.offsetHeight, y: b.offsetTop - 4 }; anim && !RM ? gsap.to(thumb, { ...p, duration: 0.45, ease: 'expo.out' }) : gsap.set(thumb, p); };
    const set = (v, user) => { const b = btns.find(x => x.dataset.v === v); if (!b) return; btns.forEach(x => x.setAttribute('aria-checked', x === b)); place(b, true); cb(v, user); };
    btns.forEach(b => b.addEventListener('click', () => set(b.dataset.v, true)));
    seg.addEventListener('keydown', e => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      const i = btns.findIndex(b => b.getAttribute('aria-checked') === 'true'), j = (i + (e.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length;
      btns[j].focus(); set(btns[j].dataset.v, true);
    });
    const api = { set, layout: () => place(btns.find(b => b.getAttribute('aria-checked') === 'true') || btns[0], false) };
    segs.push(api); api.layout(); return api;
  }
  function layoutSegs() { segs.forEach(s => s.layout()); }
  const drawers = [];
  function drawAll() { drawers.forEach(f => f()); }
  let rzT = 0;
  addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => { layoutSegs(); drawAll(); sizeLines(); }, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { layoutSegs(); drawAll(); });

  const demos = {};
  function stopDemo(k) { if (demos[k]) { demos[k].forEach(clearTimeout); demos[k] = null; } }
  function runDemo(k, steps) { stopDemo(k); demos[k] = steps.map(([ms, fn]) => setTimeout(fn, RM ? 0 : ms)); }

  /* ================= HERO ================= */
  function heroIn() {
    if (lenis) lenis.start();
    linesStart();
    if (RM) { $$('.hero [data-count]').forEach(n => countUp(n)); return; }
    $$('.hero [data-count]').forEach((n, i) => setTimeout(() => countUp(n, 1.8), 500 + i * 90));
    const split = new SplitText('#heroTitle', { type: 'words' });
    gsap.from(split.words, { yPercent: 80, opacity: 0, filter: 'blur(8px)', stagger: 0.045, duration: 1, ease: 'expo.out', onComplete: () => split.revert() });
    gsap.from(['.label-pill', '.hero__lede', '.hero__cta'], { y: 24, opacity: 0, stagger: 0.08, delay: 0.3, duration: 0.9, clearProps: 'transform' });
    gsap.from('.hero__viz', { opacity: 0, '--ty': '40px', duration: 1, delay: 0.25 });
    gsap.from('.hero__stats .stat', { opacity: 0, '--ty': '30px', stagger: 0.08, delay: 0.45, duration: 0.8 });
  }

  /* ---- live lead lines canvas: leads ride four team lines into the five-minute station; a few stall at KL-03 and go late ---- */
  const cv = $('#lines'), cx = cv.getContext('2d');
  let CW = 0, CH = 0, linesOn = false, linesRAF = 0, linesLast = 0, HL = null;
  const hero = { leads: [], spawn: 0, inN: 0, ok: 0, late: 0, times: [], pulses: [], clock: 0 };
  function sizeLines() {
    const d = Math.min(2, devicePixelRatio || 1); CW = cv.clientWidth; CH = cv.clientHeight; if (!CW) return;
    cv.width = CW * d; cv.height = CH * d; cx.setTransform(d, 0, 0, d, 0, 0);
    const Sx = CW * 0.8, Sy = CH * 0.5, R = Math.min(46, CH * 0.13), jx = CW * 0.56, gap = Math.max(7, CH * 0.026);
    const ys = [CH * 0.12, CH * 0.33, CH * 0.67, CH * 0.88];
    HL = { Sx, Sy, R, jx, gap, lines: ys.map((y, i) => {
      const o = (i - 1.5) * gap, xb = jx - Math.abs(y - (Sy + o)) * 0.9;
      const pts = [[-10, y], [Math.max(CW * 0.05, xb), y], [jx, Sy + o], [Sx - R * 0.7, Sy + o]];
      // sample the rounded polyline into points for movement
      const P = new Path2D(roundPath(pts, 18)), samp = [], segs = [];
      let L = 0; for (let k = 1; k < pts.length; k++) { const l = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); segs.push([pts[k - 1], pts[k], L, l]); L += l; }
      return { P, segs, L, jAt: segs[0][3] + segs[1][3], color: LINES[i].l };
    }) };
  }
  function ptAt(line, s) {
    for (const [a, b, s0, l] of line.segs) if (s <= s0 + l) { const k = (s - s0) / l; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
    const z = line.segs[line.segs.length - 1][1]; return [z[0], z[1]];
  }
  function linesStep(dt) {
    hero.clock += dt; hero.spawn -= dt;
    if (hero.spawn <= 0) {
      hero.spawn = 0.26 + Math.random() * 0.3;
      const li = (Math.random() * 4) | 0, line = HL.lines[li];
      hero.leads.push({ li, s: 0, v: line.L / (2.6 + Math.random() * 1.4), age: 0, stall: Math.random() < 0.12 ? 1.6 + Math.random() * 1.6 : 0 });
      hero.inN++;
    }
    hero.leads = hero.leads.filter(ld => {
      const line = HL.lines[ld.li]; ld.age += dt;
      if (ld.stall > 0 && ld.s >= line.jAt) ld.stall -= dt; else ld.s += ld.v * dt;
      if (ld.s >= line.L) {
        const mins = ld.age * 1.25;           // 1 s on screen ≈ 1.25 min of lead time
        hero.times.push(mins); if (hero.times.length > 60) hero.times.shift();
        if (mins <= 5) hero.ok++; else hero.late++;
        hero.pulses.push({ t: 0, late: mins > 5 });
        return false;
      }
      return true;
    });
    hero.pulses = hero.pulses.filter(p => (p.t += dt) < 0.9);
  }
  function linesDraw() {
    const { Sx, Sy, R, jx, gap } = HL;
    cx.clearRect(0, 0, CW, CH);
    cx.fillStyle = 'rgba(233,243,242,.10)';
    for (let x = 12; x < CW; x += 22) for (let y = 12; y < CH; y += 22) { cx.beginPath(); cx.arc(x, y, 1, 0, 6.283); cx.fill(); }
    HL.lines.forEach(line => { cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.strokeStyle = 'rgba(11,32,39,1)'; cx.lineWidth = 9; cx.stroke(line.P); cx.strokeStyle = line.color; cx.lineWidth = 5; cx.stroke(line.P); });
    // KL-03 interchange
    cx.fillStyle = C.night; cx.strokeStyle = '#e9f3f2'; cx.lineWidth = 3;
    const jh = gap * 5.2; cx.beginPath(); cx.roundRect ? cx.roundRect(jx - 8, Sy - jh / 2, 16, jh, 8) : cx.rect(jx - 8, Sy - jh / 2, 16, jh); cx.fill(); cx.stroke();
    cx.fillStyle = '#e9f3f2'; cx.font = '600 11px "Fira Code", monospace'; cx.textAlign = 'center'; cx.fillText('KL-03', jx, Sy + jh / 2 + 16);
    // leads
    hero.leads.forEach(ld => {
      const line = HL.lines[ld.li], [x, y] = ptAt(line, ld.s), late = ld.age * 1.25 > 5;
      cx.beginPath(); cx.arc(x, y, 5, 0, 6.283); cx.fillStyle = late ? C.red : ld.stall > 0 && ld.s >= line.jAt ? '#ffb3bd' : '#e9f3f2'; cx.fill();
      cx.lineWidth = 2; cx.strokeStyle = C.night; cx.stroke();
    });
    // station
    hero.pulses.forEach(p => { cx.beginPath(); cx.arc(Sx, Sy, R + 4 + p.t * 30, 0, 6.283); cx.strokeStyle = p.late ? `rgba(214,41,62,${0.8 - p.t})` : `rgba(255,197,61,${0.9 - p.t})`; cx.lineWidth = 2; cx.stroke(); });
    cx.beginPath(); cx.arc(Sx, Sy, R, 0, 6.283); cx.fillStyle = C.night; cx.fill(); cx.lineWidth = 5; cx.strokeStyle = '#e9f3f2'; cx.stroke();
    cx.fillStyle = C.sun; cx.font = `700 ${Math.round(R * 0.46)}px "Fira Code", monospace`; cx.textBaseline = 'middle'; cx.fillText('≤5:00', Sx, Sy - 4);
    cx.fillStyle = 'rgba(233,243,242,.7)'; cx.font = '500 9px "Fira Code", monospace'; cx.fillText('FIRST REPLY', Sx, Sy + R * 0.42); cx.textBaseline = 'alphabetic';
  }
  let footT = 0;
  function linesFoot() {
    $('#lnIn').textContent = hero.inN; $('#lnOk').textContent = hero.ok; $('#lnLate').textContent = hero.late;
    if (hero.times.length) { const s = [...hero.times].sort((a, b) => a - b), m = s[Math.floor(s.length / 2)]; $('#lnMed').textContent = Math.floor(m) + ':' + String(Math.round((m % 1) * 60) % 60).padStart(2, '0'); }
  }
  function linesFrame(now) {
    const dt = Math.min(0.05, (now - linesLast) / 1000 || 0); linesLast = now;
    if (HL) { linesStep(dt); linesDraw(); footT += dt; if (footT > 0.2) { footT = 0; linesFoot(); } }
    if (linesOn) linesRAF = requestAnimationFrame(linesFrame);
  }
  function linesStart() {
    sizeLines();
    if (RM) { // one still frame with a settled state
      hero.inN = 48; hero.ok = 43; hero.late = 5; hero.times = [3.6]; if (HL) { for (let i = 0; i < 10; i++) hero.leads.push({ li: i % 4, s: HL.lines[i % 4].L * (0.1 + i * 0.08), v: 0, age: i % 5 === 4 ? 4.5 : 1, stall: 0 }); linesDraw(); } linesFoot(); return;
    }
    const vis = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting && !linesOn) { linesOn = true; linesLast = performance.now(); linesRAF = requestAnimationFrame(linesFrame); }
      else if (!e.isIntersecting) { linesOn = false; cancelAnimationFrame(linesRAF); }
    }));
    vis.observe(cv);
  }

  /* ================= S1 GOAL TREE ================= */
  const WS = [
    { id: 'KL-01', name: 'Lead capture and dedupe', team: 'intake', out: ['O1', 'O2'], ms: 'M1', dep: 'none', done: 'One lead record within 2 s of arrival; duplicates under 0.1%.' },
    { id: 'KL-02', name: 'Instant acknowledgement', team: 'msg', out: ['O1'], ms: 'M2', dep: 'KL-01', done: 'Agent-branded text or email sent within 60 s for 99% of leads.' },
    { id: 'KL-03', name: 'Availability-aware routing', team: 'intake', team2: 'app', out: ['O1', 'O2'], ms: 'M2', dep: 'KL-01; live availability from Mobile App', done: 'p95 route time under 20 s, only to agents marked available.' },
    { id: 'KL-04', name: 'Push alert and one-tap reply', team: 'app', out: ['O2'], ms: 'M3', dep: 'KL-03', done: 'Alert to reply in two taps; crash-free sessions at least 99.5%.' },
    { id: 'KL-05', name: 'Missed-lead fallback', team: 'sup', out: ['O2', 'O3'], ms: 'M3', dep: 'KL-03', done: 'Unanswered after 3 min goes to a backup agent; playbook live on every shift.' },
    { id: 'KL-06', name: 'Speed-to-lead view and SLOs', team: 'ops', out: ['O1', 'O2', 'O3'], ms: 'M1', dep: 'events from KL-01 to KL-05', done: 'One view refreshed every 5 min and used in the weekly review.' }
  ];
  const MSW = { M1: 'week 2', M2: 'week 7', M3: 'week 10', M4: 'week 12' };
  const wsCol = $('[data-c="ws"]', $('#treeCols'));
  WS.forEach(w => {
    const n = el('button', 'tn tn--ws'); n.type = 'button'; n.dataset.id = w.id; n.style.setProperty('--c', TEAM[w.team].c);
    n.innerHTML = `<small>${w.id} · ${TEAM[w.team].name}${w.team2 ? ' + ' + TEAM[w.team2].name : ''}</small><b>${w.name}</b>`;
    n.setAttribute('aria-label', `${w.id} ${w.name}`);
    n.addEventListener('click', () => { stopDemo('s1'); selectWS(w.id, true); });
    wsCol.appendChild(n);
  });
  const treeSvg = $('#treeSvg'), treeCols = $('#treeCols');
  const tnode = id => $(`.tn[data-id="${id}"]`, treeCols);
  const EDGES = [];
  ['O1', 'O2', 'O3'].forEach(o => EDGES.push(['OBJ', o]));
  WS.forEach(w => { w.out.forEach(o => EDGES.push([o, w.id])); EDGES.push([w.id, w.ms]); });
  EDGES.push(['M3', 'M4']); EDGES.push(['M2', 'M3']);
  let curWS = 'KL-01', treePulses = [];
  function drawTree() {
    if (getComputedStyle(treeSvg).display === 'none') return;
    treePulses.forEach(t => t.kill()); treePulses = []; treeSvg.innerHTML = '';
    const box = treeSvg.getBoundingClientRect(); if (!box.width) return;
    const w = WS.find(x => x.id === curWS), on = new Set([['OBJ', ...w.out].join(), ...w.out.map(o => 'OBJ>' + o), ...w.out.map(o => o + '>' + w.id), w.id + '>' + w.ms]);
    const pt = (n, side) => { const r = n.getBoundingClientRect(); return [side === 'r' ? r.right - box.left : r.left - box.left, r.top - box.top + r.height / 2]; };
    EDGES.forEach(([a, b]) => {
      const A = tnode(a), B = tnode(b); if (!A || !B) return;
      let d;
      if (a[0] === 'M' && b[0] === 'M') { const r1 = A.getBoundingClientRect(), r2 = B.getBoundingClientRect(); const x = r1.right - box.left + 8; d = `M${x - 8},${r1.top - box.top + r1.height / 2} h8 V${r2.top - box.top + r2.height / 2} h-8`; }
      else { const [x1, y1] = pt(A, 'r'), [x2, y2] = pt(B, 'l'), mx = (x1 + x2) / 2; d = `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`; }
      const isOn = on.has(a + '>' + b);
      svg('path', { d, class: 'tl' + (isOn ? ' on' : '') }, treeSvg);
      if (isOn && !RM) {
        const p = svg('path', { d, class: 'tp' }, treeSvg), L = p.getTotalLength();
        p.style.strokeDasharray = `22 ${L}`;
        treePulses.push(gsap.fromTo(p, { strokeDashoffset: 22 }, { strokeDashoffset: -L, duration: 1.3, ease: 'none', repeat: -1, delay: a === 'OBJ' ? 0 : a[0] === 'O' ? 0.4 : 0.8, repeatDelay: 0.9 }));
      }
    });
  }
  drawers.push(drawTree);
  function selectWS(id, user) {
    curWS = id; const w = WS.find(x => x.id === id);
    $$('.tn', treeCols).forEach(n => n.classList.toggle('is-on', n.dataset.id === id || n.dataset.id === 'OBJ' || w.out.includes(n.dataset.id) || n.dataset.id === w.ms));
    const p = $('#wsPanel'); p.style.setProperty('--c', TEAM[w.team].c);
    decrypt($('#wspId'), id, 500);
    $('#wspName').textContent = w.name;
    $('#wspOwner').textContent = TEAM[w.team].name + (w.team2 ? ' with ' + TEAM[w.team2].name : '');
    $('#wspOut').textContent = w.out.join(', ');
    $('#wspMs').textContent = w.ms + ' · ' + MSW[w.ms];
    $('#wspDep').textContent = w.dep;
    $('#wspDone').textContent = w.done;
    $('#treeState').textContent = 'tracing ' + id;
    if (!RM) gsap.fromTo(['#wspName', '#wsPanel .wsp__dl', '#wsPanel .wsp__done'], { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.05 });
    drawTree();
    if (user) tnode(id).focus({ preventScroll: true });
  }
  selectWS('KL-01');
  onSeen($('.tree'), () => {
    if (!RM) gsap.from($$('.tn', treeCols), { opacity: 0, x: -14, duration: 0.5, stagger: 0.04, onComplete: drawTree });
    runDemo('s1', WS.slice(1).map((w, i) => [1800 + i * 2300, () => selectWS(w.id)]).concat([[1800 + 5 * 2300, () => selectWS('KL-03')]]));
  });

  /* ================= S2 COMPETING ASKS → ONE SCOPE (GSAP Flip) ================= */
  const clarStage = $('#clarStage'), clarSvg = $('#clarSvg');
  const SRC_C = { P: C.teal, A: C.tang, S: C.harb, O: C.ops };
  let clarMode = 'asks';
  function drawClar() {
    clarSvg.innerHTML = '';
    if (clarMode !== 'scope' || getComputedStyle(clarSvg).display === 'none') return;
    const box = clarStage.getBoundingClientRect();
    $$('#clarReqs li').forEach((li, k) => {
      const r2 = li.getBoundingClientRect();
      li.dataset.from.split(' ').forEach((s, j) => {
        const q = $(`.qa[data-src="${s}"]`, clarStage); if (!q) return;
        const r1 = q.getBoundingClientRect();
        const x1 = r1.right - box.left, y1 = r1.top - box.top + r1.height / 2, x2 = r2.left - box.left, y2 = r2.top - box.top + r2.height / 2, mx = (x1 + x2) / 2;
        const p = svg('path', { d: `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`, stroke: SRC_C[s], 'stroke-dasharray': li.classList.contains('is-out') ? '4 4' : '' }, clarSvg);
        if (!RM && !li.classList.contains('is-out')) { const L = p.getTotalLength(); p.style.strokeDasharray = L; gsap.fromTo(p, { strokeDashoffset: L }, { strokeDashoffset: 0, duration: 0.7, delay: 0.25 + k * 0.08 + j * 0.05, ease: 'power2.out' }); }
      });
    });
  }
  drawers.push(drawClar);
  function setClar(mode) {
    if (mode === clarMode) return;
    const state = Flip.getState($$('.qa', clarStage));
    clarMode = mode; clarStage.classList.toggle('is-scope', mode === 'scope');
    clarSvg.innerHTML = '';
    if (RM) { drawClar(); return; }
    Flip.from(state, { duration: 0.8, ease: 'expo.inOut', onComplete: drawClar });
    if (mode === 'scope') gsap.from('#clarReqs li', { opacity: 0, x: 24, duration: 0.5, stagger: 0.07, delay: 0.45 });
  }
  const clarSeg = radio($('#clarSeg'), (v, user) => { if (user) stopDemo('s2'); setClar(v); });
  $$('.trade__row').forEach(r => {
    const bars = el('div', 'tbars'); r.dataset.s.split(',').forEach(v => { const b = el('span', 'tbar', '<i></i>'); b.firstChild.dataset.v = v; bars.appendChild(b); }); r.appendChild(bars);
  });
  onSeen($('.trade'), () => $$('.tbar i').forEach((b, i) => gsap.to(b, { scaleX: +b.dataset.v / 5, duration: RM ? 0 : 1, delay: RM ? 0 : 0.2 + i * 0.04, ease: 'expo.out' })));
  onSeen(clarStage, () => runDemo('s2', [[2400, () => clarSeg.set('scope')]]));

  /* ================= S3 ARCHITECTURE (dependency map with beams) ================= */
  const NODES = {
    src: { t: 'Lead sources', s: 'external', team: 'ext', x: 10, y: 40 },
    intake: { t: 'Lead Intake API', s: 'Lead Intake', team: 'intake', x: 205, y: 40 },
    avail: { t: 'Availability', s: 'Mobile App · new', team: 'app', x: 430, y: 40, isNew: true },
    app: { t: 'Mobile app', s: 'Mobile App', team: 'app', x: 820, y: 40 },
    dedupe: { t: 'Dedupe', s: 'Lead Intake', team: 'intake', x: 205, y: 200 },
    router: { t: 'Router · KL-03', s: 'Lead Intake', team: 'intake', x: 430, y: 200 },
    msg: { t: 'Messaging gateway', s: 'Messaging', team: 'msg', x: 625, y: 200 },
    push: { t: 'Push service', s: 'Mobile App', team: 'app', x: 820, y: 200 },
    fallback: { t: 'Fallback queue', s: 'Support Ops', team: 'sup', x: 320, y: 330 },
    console: { t: 'Support console', s: 'Support Ops', team: 'sup', x: 525, y: 330 },
    metrics: { t: 'Metrics pipeline', s: 'Operations', team: 'ops', x: 727, y: 330 },
    bus: { t: 'lead.events stream', s: 'shared · versioned schema', team: 'ops', x: 10, y: 470, w: 980, h: 50, bus: true }
  };
  const NW = 170, NH = 60;
  const ARCH = {
    p2p: [['src', 'intake'], ['intake', 'dedupe'], ['dedupe', 'router'], ['router', 'avail'], ['router', 'msg'], ['router', 'push'], ['push', 'app'], ['app', 'avail'], ['router', 'fallback'], ['fallback', 'console'], ['msg', 'metrics'], ['router', 'metrics'], ['push', 'metrics'], ['fallback', 'metrics'], ['intake', 'msg']],
    bus: [['src', 'intake'], ['intake', 'dedupe'], ['dedupe', 'bus'], ['router', 'bus'], ['router', 'avail'], ['msg', 'bus'], ['push', 'bus'], ['push', 'app'], ['app', 'avail'], ['fallback', 'bus'], ['fallback', 'console'], ['metrics', 'bus']]
  };
  const ARCH_META = {
    p2p: { teams: 4, nw: 3, rec: '<b>Point to point works for a pilot, not for the program.</b> The router calls four other teams directly, so every routing change is a four-team release, and adding a consumer (say, an AI draft service) means changing three services.' },
    bus: { teams: 1, nw: 1, rec: '<b>Recommended: a shared lead-event stream.</b> Each team publishes and subscribes on its own cadence. The router keeps one synchronous call, to availability, with a 2-second timeout and a schedule-based fallback. Cost: one versioned schema to own (R-5).' }
  };
  const archSvg = $('#archSvg');
  const gE = svg('g', {}, archSvg), gP = svg('g', {}, archSvg), gN = svg('g', {}, archSvg);
  const nodeEls = {};
  Object.entries(NODES).forEach(([k, n]) => {
    const g = svg('g', { class: 'an' + (n.bus ? ' is-bus' : '') + (n.isNew ? ' is-new' : ''), 'data-k': k }, gN), w = n.w || NW, h = n.h || NH;
    svg('rect', { class: 'box', x: n.x, y: n.y, width: w, height: h, rx: 12 }, g);
    if (!n.bus) svg('rect', { class: 'bar', x: n.x, y: n.y + 10, width: 5, height: h - 20, rx: 2, fill: TEAM[n.team].c }, g);
    svg('text', { x: n.bus ? n.x + w / 2 : n.x + 16, y: n.y + (n.bus ? 22 : 26), 'text-anchor': n.bus ? 'middle' : 'start' }, g).textContent = n.t;
    svg('text', { class: 'sub', x: n.bus ? n.x + w / 2 : n.x + 16, y: n.y + (n.bus ? 40 : 45), 'text-anchor': n.bus ? 'middle' : 'start' }, g).textContent = n.s;
    nodeEls[k] = g;
  });
  const anchor = (k, toward) => {
    const n = NODES[k], w = n.w || NW, h = n.h || NH;
    if (n.bus) return [toward[0], n.y];
    const cxn = n.x + w / 2, cyn = n.y + h / 2, dx = toward[0] - cxn, dy = toward[1] - cyn;
    if (Math.abs(dy) * w > Math.abs(dx) * h) return [cxn, dy > 0 ? n.y + h : n.y];
    return [dx > 0 ? n.x + w : n.x, cyn];
  };
  const center = k => { const n = NODES[k]; return [n.x + (n.w || NW) / 2, n.y + (n.h || NH) / 2]; };
  let archMode = null, archPulses = [];
  function setArch(mode) {
    if (mode === archMode) return; archMode = mode;
    archPulses.forEach(t => t.kill()); archPulses = []; gE.innerHTML = ''; gP.innerHTML = '';
    const bus = mode === 'bus';
    gsap.to(nodeEls.bus, { opacity: bus ? 1 : 0, duration: RM ? 0 : 0.5 });
    ARCH[mode].forEach(([a, b], i) => {
      const cb = center(b), ca = center(a);
      const A = anchor(a, b === 'bus' ? [ca[0], 999] : cb), B = b === 'bus' ? [A[0], NODES.bus.y] : anchor(b, ca);
      let d;
      if (b === 'bus' || A[0] === B[0] || A[1] === B[1]) d = `M${A[0]},${A[1]} L${B[0]},${B[1]}`;
      else { const bend = bus ? 0 : (i % 2 ? 60 : -60); const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2 + bend; d = `M${A[0]},${A[1]} Q${mx},${my} ${B[0]},${B[1]}`; }
      const col = b === 'bus' ? C.ink : TEAM[NODES[a].team].c;
      const p = svg('path', { d, class: 'ae', stroke: col }, gE), L = p.getTotalLength();
      if (!RM) { p.style.strokeDasharray = L; gsap.fromTo(p, { strokeDashoffset: L }, { strokeDashoffset: 0, duration: 0.7, delay: i * 0.05, ease: 'power2.out' }); }
      if (!RM) {
        const q = svg('path', { d, class: 'ap', stroke: b === 'bus' ? C.sun : col }, gP);
        q.style.strokeDasharray = `14 ${L + 14}`;
        archPulses.push(gsap.fromTo(q, { strokeDashoffset: 14 }, { strokeDashoffset: -L, duration: 1.4, ease: 'none', repeat: -1, delay: 0.6 + (i % 5) * 0.3, repeatDelay: 0.8 + (i % 3) * 0.4 }));
      }
    });
    const cross = ARCH[mode].filter(([a, b]) => b !== 'bus' && NODES[a].team !== 'ext' && NODES[a].team !== NODES[b].team).length;
    const setN = (id, v) => { const n = $(id); n.dataset.count = v; countUp(n, 0.8, parseFloat(n.textContent) || 0); };
    setN('#aEdges', cross); setN('#aTeams', ARCH_META[mode].teams); setN('#aNew', ARCH_META[mode].nw);
    const rec = $('#archRec'); rec.innerHTML = ARCH_META[mode].rec; rec.classList.toggle('is-warn', !bus);
    $$('#riskList li[data-node="bus"]').forEach(li => li.style.opacity = bus ? 1 : 0.55);
  }
  const archSeg = radio($('#archSeg'), (v, user) => { if (user) stopDemo('s3'); setArch(v); });
  setArch('p2p');
  let ringEl = null;
  function hlRisk(li, on) {
    $$('#riskList li').forEach(x => x.classList.toggle('is-on', on && x === li));
    Object.values(nodeEls).forEach(g => g.classList.remove('is-hl'));
    if (ringEl) { ringEl.remove(); ringEl = null; }
    if (!on || !li) return;
    let k = li.dataset.node; if (k === 'bus' && archMode !== 'bus') k = 'router';
    nodeEls[k].classList.add('is-hl');
    const n = NODES[k], w = n.w || NW, h = n.h || NH;
    ringEl = svg('rect', { class: 'ring', x: n.x - 8, y: n.y - 8, width: w + 16, height: h + 16, rx: 18 }, gN);
    if (!RM) gsap.fromTo(ringEl, { opacity: 0.9, scale: 1.08, transformOrigin: `${n.x + w / 2}px ${n.y + h / 2}px` }, { opacity: 0.25, scale: 1, duration: 0.9, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  }
  $$('#riskList li').forEach(li => {
    li.tabIndex = 0;
    li.addEventListener('pointerenter', () => { stopDemo('s3r'); hlRisk(li, true); });
    li.addEventListener('pointerleave', () => hlRisk(li, false));
    li.addEventListener('focus', () => hlRisk(li, true));
    li.addEventListener('blur', () => hlRisk(li, false));
    li.addEventListener('click', () => { stopDemo('s3r'); hlRisk(li, !li.classList.contains('is-on')); });
  });
  onSeen($('.arch__map'), () => runDemo('s3', [[2600, () => archSeg.set('bus')]]));
  onSeen($('.risks'), () => { const L = $$('#riskList li'); runDemo('s3r', L.map((li, i) => [3600 + i * 1500, () => hlRisk(li, true)]).concat([[3600 + L.length * 1500, () => hlRisk(null, false)]])); });

  /* ================= S4 EXECUTION (plan / slip / re-plan) ================= */
  const GROWS = [
    { id: 'KL-01', name: 'Capture and dedupe', team: 'intake' }, { id: 'KL-02', name: 'Acknowledgement', team: 'msg' },
    { id: 'KL-03', name: 'Routing', team: 'intake' }, { id: 'KL-04', name: 'Push and one-tap reply', team: 'app' },
    { id: 'KL-05', name: 'Missed-lead fallback', team: 'sup' }, { id: 'KL-06', name: 'Speed-to-lead view', team: 'ops' }
  ];
  // [start week, end week, class, label] for bar a and bar b; milestones: week number at the end of that week
  const PLANS = {
    plan: { bars: { 'KL-01': [[1, 4, '', '4 wk']], 'KL-02': [[2, 6, '', '5 wk']], 'KL-03': [[2, 7, '', 'routing + availability']], 'KL-04': [[4, 9, '', '6 wk']], 'KL-05': [[5, 10, '', '6 wk']], 'KL-06': [[1, 5, '', '5 wk']] },
      ms: { M1: 2, M2: 7, M3: 10, M4: 12 }, moved: [], k: 'Scenario · plan', h: 'Pilot week 7, GA week 12.',
      p: 'Six workstreams, four milestones, and two weeks of buffer held by the program instead of spread across teams. Each milestone has an exit test the teams agreed to.', n: ['wk 7', 'wk 12', '2 wk'], cls: ['', '', ''], btn: 'Simulate the slip' },
    slip: { bars: { 'KL-01': [[1, 4, '', '4 wk']], 'KL-02': [[2, 6, '', '5 wk']], 'KL-03': [[2, 7, '', 'routing'], [8, 9, 'is-late', '+2 wk']], 'KL-04': [[6, 11, 'is-crit', 'pushed 2 wk']], 'KL-05': [[7, 12, '', 'pushed 2 wk']], 'KL-06': [[1, 5, '', '5 wk']] },
      ms: { M1: 2, M2: 9, M3: 12, M4: 14 }, moved: ['M2', 'M3', 'M4'], k: 'Scenario · slip', h: 'Availability lands two weeks late.',
      p: 'Routing cannot finish without live availability, so the mobile alert and the fallback slide behind it. The pilot moves to week 9 and GA to week 14: the critical path runs KL-03, KL-04, GA.', n: ['wk 9', 'wk 14', '0 wk'], cls: ['is-bad', 'is-bad', 'is-bad'], btn: 'Show the re-plan' },
    replan: { bars: { 'KL-01': [[1, 4, '', '4 wk']], 'KL-02': [[2, 6, '', '5 wk']], 'KL-03': [[2, 7, '', 'schedule mode, flag'], [8, 9, 'is-flag', 'live']], 'KL-04': [[4, 9, '', '6 wk']], 'KL-05': [[5, 10, '', '6 wk']], 'KL-06': [[1, 5, '', '5 wk']] },
      ms: { M1: 2, M2: 7, M3: 11, M4: 12 }, moved: ['M3'], k: 'Scenario · re-plan (prepared in week 1)', h: 'Pilot keeps week 7. GA holds week 12.',
      p: 'The pilot runs on schedule-based routing behind a feature flag; live availability joins before the ramp, which moves one week. GA holds week 12, buffer drops to one week, and leadership hears it the same day.', n: ['wk 7', 'wk 12', '1 wk'], cls: ['is-ok', 'is-ok', ''], btn: 'Back to the plan' }
  };
  const gWeeks = $('#ganttWeeks'), gRows = $('#ganttRows'), gMs = $('#ganttMs');
  gWeeks.appendChild(el('span', '', ''));
  for (let i = 1; i <= 14; i++) gWeeks.appendChild(el('span', '', String(i)));
  const barEls = {};
  GROWS.forEach(r => {
    const row = el('div', 'grow'); row.style.setProperty('--c', TEAM[r.team].c);
    row.innerHTML = `<div class="grow__lab"><b>${r.id}</b>${r.name}</div><div class="grow__track"><span class="gbar"></span><span class="gbar gbar--b"></span></div>`;
    gRows.appendChild(row); barEls[r.id] = $$('.gbar', row);
  });
  const msEls = {};
  ['M1', 'M2', 'M3', 'M4'].forEach(m => { const n = el('i', 'gms gms--' + m, `<span></span><em>${m}</em>`); gMs.appendChild(n); msEls[m] = n; });
  let planMode = null;
  const order = ['plan', 'slip', 'replan'];
  function setPlan(mode, anim = true) {
    planMode = mode; const P = PLANS[mode], dur = anim && !RM ? 0.8 : 0;
    GROWS.forEach((r, ri) => {
      const [a, b] = barEls[r.id], segsP = P.bars[r.id];
      [a, b].forEach((bar, k) => {
        const s = segsP[k];
        if (!s) { gsap.to(bar, { opacity: 0, duration: dur * 0.5 }); return; }
        bar.className = 'gbar' + (k ? ' gbar--b' : '') + (s[2] ? ' ' + s[2] : ''); bar.textContent = s[3];
        gsap.to(bar, { left: ((s[0] - 1) / 14) * 100 + '%', width: ((s[1] - s[0] + 1) / 14) * 100 + '%', opacity: 1, duration: dur, delay: dur ? ri * 0.05 : 0, ease: 'expo.inOut' });
      });
    });
    Object.entries(P.ms).forEach(([m, wk]) => { msEls[m].classList.toggle('is-moved', P.moved.includes(m)); gsap.to(msEls[m], { left: (wk / 14) * 100 + '%', duration: dur, ease: 'expo.inOut' }); });
    $('#planK').textContent = P.k; $('#planH').textContent = P.h; $('#planP').textContent = P.p;
    ['#pnPilot', '#pnGa', '#pnBuf'].forEach((id, i) => { const n = $(id); n.className = 'mono ' + P.cls[i]; decrypt(n, P.n[i], 500); });
    $('#slipBtn').textContent = P.btn;
    if (anim && !RM) gsap.fromTo(['#planH', '#planP'], { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.06 });
  }
  const planSeg = radio($('#planSeg'), (v, user) => { if (user) stopDemo('s4'); setPlan(v); });
  setPlan('plan', false);
  $('#slipBtn').addEventListener('click', () => { stopDemo('s4'); planSeg.set(order[(order.indexOf(planMode) + 1) % 3]); });
  onSeen($('.gantt'), () => runDemo('s4', [[2600, () => planSeg.set('slip')], [7600, () => planSeg.set('replan')]]));

  /* ================= S5 RELIABILITY: live status, quality gates, coordination cost ================= */
  const SROWS = [
    ['KL-01', 'Capture and dedupe', 'intake', 'M1 · done', 'done'],
    ['KL-02', 'Instant acknowledgement', 'msg', 'M2 · wk 7', 'ok'],
    ['KL-03', 'Routing, schedule mode', 'intake', 'M2 · wk 7', 'ok'],
    ['KL-03b', 'Live availability', 'app', 'M3 · wk 11', 'risk'],
    ['KL-04', 'Push and one-tap reply', 'app', 'M3 · wk 11', 'risk'],
    ['KL-05', 'Missed-lead fallback', 'sup', 'M3 · wk 11', 'ok'],
    ['KL-06', 'Speed-to-lead view', 'ops', 'M1 · done', 'done']
  ];
  const STL = { ok: 'on track', risk: 'at risk', done: 'done', bad: 'blocked' };
  const sRows = $('#statusRows');
  sRows.appendChild(el('div', 'srow srow--h', '<span>ID</span><span>Workstream · owner</span><span class="ms">Next</span><span>Status</span>'));
  const sRowEls = SROWS.map(r => {
    const n = el('div', 'srow'); n.style.setProperty('--c', TEAM[r[2]].c);
    n.innerHTML = `<b>${r[0]}</b><span>${r[1]}<small>${TEAM[r[2]].name}</small></span><span class="ms">${r[3]}</span><span class="st st--${r[4]}">${STL[r[4]]}</span>`;
    sRows.appendChild(n); return n;
  });
  let age = 0;
  onSeen($('.status'), () => {
    if (!RM) gsap.from(sRowEls, { opacity: 0, x: -12, stagger: 0.05, duration: 0.45 });
    if (RM) return;
    setInterval(() => {
      if (!inView($('.status'))) return;
      age += 1; if (age >= 6) { age = 0; const n = sRowEls[(Math.random() * sRowEls.length) | 0]; n.classList.remove('is-flash'); void n.offsetWidth; n.classList.add('is-flash'); }
      $('#statusAge').textContent = age ? `refreshed ${age * 5} s ago` : 'refreshed just now';
    }, 1000);
  });
  const GATES = [
    ['G1', 'Route time, p95', 'under 20 s', '14 s', true],
    ['G2', 'Acknowledgement sent in 60 s', 'at least 99%', '99.4%', true],
    ['G3', 'Duplicate notifications', 'under 0.1%', '0.04%', true],
    ['G4', 'Crash-free app sessions', 'at least 99.5%', '99.2%', false],
    ['G5', 'Leads sent to fallback', 'under 8%', '6.1%', true]
  ];
  const gList = $('#gateList');
  const gEls = GATES.map(g => { const li = el('li', '', `<i>${g[0].slice(1)}</i><span>${g[1]}<small>gate: ${g[2]}</small></span><b class="gv">…</b>`); gList.appendChild(li); return li; });
  let gateTimers = [];
  function runGates() {
    gateTimers.forEach(clearTimeout); gateTimers = [];
    gEls.forEach(li => { li.className = ''; li.querySelector('.gv').textContent = '…'; li.querySelector('i').textContent = li.querySelector('i').textContent.replace(/[✓!]/, '') || ''; });
    gEls.forEach((li, i) => li.querySelector('i').textContent = String(i + 1));
    const v = $('#gateVerdict'); v.className = 'pill mono'; v.textContent = 'checking'; $('#gateNote').innerHTML = 'The ramp to 50% of teams waits until every gate passes.';
    GATES.forEach((g, i) => gateTimers.push(setTimeout(() => {
      const li = gEls[i]; li.classList.add(g[4] ? 'is-pass' : 'is-hold'); li.querySelector('i').textContent = g[4] ? '✓' : '!';
      decrypt(li.querySelector('.gv'), g[3], 450);
    }, RM ? 0 : 400 + i * 650)));
    gateTimers.push(setTimeout(() => {
      v.className = 'pill mono is-bad'; v.textContent = 'hold · 4 of 5';
      $('#gateNote').innerHTML = '<b>Ramp holds:</b> crash-free sessions are 99.2% against a 99.5% gate. Owner Mobile App, fix in build 4.12; the pilot itself continues.';
    }, RM ? 0 : 400 + GATES.length * 650 + 300));
  }
  $('#gateBtn').addEventListener('click', runGates);
  onSeen($('.gates'), runGates);
  const CB = [
    ['Status meetings across leads, per week', 6, 1.5, 6, v => v + ' h'],
    ['Time to answer "where are we?"', 100, 3, 100, v => (v > 50 ? '2 days' : '5 min')],
    ['Surprise escalations, per month', 5, 1, 5, v => String(v)],
    ['Handoffs with no named owner', 9, 0.15, 9, v => (v < 1 ? '0' : String(v))]
  ];
  const cbars = $('#cbars');
  const cbEls = CB.map(c => { const n = el('div', 'cbar', `<div class="cbar__t"><span>${c[0]}</span><b></b></div><div class="cbar__track"><i></i></div>`); cbars.appendChild(n); return n; });
  function setCoord(mode) {
    $('.coord').classList.toggle('is-after', mode === 'after');
    CB.forEach((c, i) => { const v = mode === 'after' ? c[2] : c[1]; cbEls[i].querySelector('i').style.transform = `scaleX(${v / c[3]})`; cbEls[i].querySelector('b').textContent = c[4](v); });
  }
  const coordSeg = radio($('#coordSeg'), (v, user) => { if (user) stopDemo('s5'); setCoord(v); });
  cbEls.forEach((n, i) => n.querySelector('b').textContent = CB[i][4](CB[i][1]));
  onSeen($('.coord'), () => { setTimeout(() => setCoord('before'), RM ? 0 : 200); runDemo('s5', [[2600, () => coordSeg.set('after')]]); });

  /* ================= S6 AI: drafted status with a human check, and an agent draft concept ================= */
  const DOC = [
    ['h', 'Keyline · week 6 status (AI draft)\n'],
    ['', 'Overall: on track for the pilot in week 7.\n'],
    ['', '• KL-03 routing: schedule mode done; live availability in test.\n'],
    ['', '• KL-04 mobile alert: '], ['flag', 'on track.'], ['', '\n'],
    ['', '• Ramp gate: 4 of 5 gates passing.\n'],
    ['', '• Top risk: stale availability (R-1), owner Mobile App, mitigation in test.\n'],
    ['', 'Decision needed: approve the flag-gated pilot by Thursday.']
  ];
  const CLAIMS = [
    [true, 'Pilot in week 7: matches the milestone plan.'],
    [true, '4 of 5 gates passing: matches the gate results.'],
    [true, 'Top risk R-1 and owner: match the risk register.'],
    [false, 'KL-04 "on track": gate G4 shows crash-free 99.2% against 99.5%. Should read at risk.']
  ];
  const aiDoc = $('#aiDoc'), aiClaims = $('#aiClaims');
  CLAIMS.forEach(c => aiClaims.appendChild(el('li', c[0] ? '' : 'no', `<i>${c[0] ? '✓' : '✗'}</i><span>${c[1]}</span>`)));
  let aiStage = 0, aiTyping = 0;
  function renderDoc(nChars, fixed) {
    let left = nChars == null ? Infinity : nChars, html = '';
    for (const [k, t] of DOC) {
      if (left <= 0) break;
      const part = t.slice(0, left); left -= part.length;
      const esc = part.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      if (k === 'h') html += `<span class="h">${esc}</span>`;
      else if (k === 'flag') html += fixed ? `<del>${esc}</del> <ins>at risk: crash-free 99.2% vs the 99.5% gate; fix in build 4.12 (Mobile App).</ins>` : `<span class="${aiStage >= 2 ? 'flag' : ''}">${esc}</span>`;
      else html += esc;
    }
    aiDoc.innerHTML = html + (nChars != null && left <= 0 && !fixed ? '<span class="cur"></span>' : '');
  }
  const total = DOC.reduce((a, [, t]) => a + t.length, 0);
  function aiType(done) {
    if (RM) { renderDoc(null); done && done(); return; }
    let i = 0; clearInterval(aiTyping);
    aiTyping = setInterval(() => { i += 3; renderDoc(i); if (i >= total) { clearInterval(aiTyping); renderDoc(null); done && done(); } }, 16);
  }
  function aiCheck() {
    aiStage = 2; $('#aiState').textContent = 'human check'; $('#aiCheck').classList.add('on');
    $$('li', aiClaims).forEach((li, i) => setTimeout(() => li.classList.add('on'), RM ? 0 : i * 450));
    setTimeout(() => { renderDoc(null); $('#aiFix').disabled = false; $('#aiState').className = 'pill mono is-bad'; $('#aiState').textContent = '1 claim wrong'; }, RM ? 0 : CLAIMS.length * 450);
  }
  function aiFixIt() {
    if (aiStage < 2) return; aiStage = 3; renderDoc(null, true);
    $('#aiFix').disabled = true; $('#aiApprove').disabled = false;
    $('#aiState').className = 'pill mono is-sun'; $('#aiState').textContent = 'edited by the TPM';
    if (!RM) gsap.from('#aiDoc ins', { backgroundColor: 'rgba(255,197,61,.9)', duration: 1.2 });
  }
  function aiApproveIt() {
    if (aiStage < 3) return; aiStage = 4; $('#aiApprove').disabled = true;
    $('#aiSent').classList.add('on'); $('#aiState').className = 'pill mono is-ok'; $('#aiState').textContent = 'approved';
  }
  $('#aiFix').disabled = true; $('#aiApprove').disabled = true;
  $('#aiFix').addEventListener('click', () => { stopDemo('s6'); aiFixIt(); });
  $('#aiApprove').addEventListener('click', () => { stopDemo('s6'); aiApproveIt(); });
  renderDoc(0);
  onSeen($('.aist'), () => aiType(() => runDemo('s6', [[700, aiCheck], [700 + CLAIMS.length * 450 + 1500, aiFixIt], [700 + CLAIMS.length * 450 + 3600, aiApproveIt]])));
  // agent-facing concept
  const DRAFT = 'Hi! Thanks for reaching out. Yes, it is still available. I can show it Saturday at 10:00 or 11:30. Which works better for you?';
  let agentSec = 42, agentTimer = 0, agentTyping = 0, agentEditing = false;
  const draftEl = $('#draftTxt'), editBtn = $('#agentEdit'), sendBtn = $('#agentSend');
  function agentTick() { agentSec++; $('#agentTimer').textContent = Math.floor(agentSec / 60) + ':' + String(agentSec % 60).padStart(2, '0'); }
  function finishTyping() { clearInterval(agentTyping); agentTyping = 0; if (!draftEl.textContent || draftEl.textContent.length < DRAFT.length && !agentEditing) draftEl.textContent = DRAFT; }
  function caretToEnd(n) { const r = document.createRange(); r.selectNodeContents(n); r.collapse(false); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); }
  function setEditing(on) {
    agentEditing = on; const b = $('#bubDraft');
    draftEl.contentEditable = on ? 'true' : 'false';
    b.classList.toggle('is-editing', on);
    b.querySelector('i').textContent = on ? 'Editing · type your own words' : 'Suggested reply · draft (edited)';
    editBtn.textContent = on ? 'Done' : 'Edit';
    editBtn.setAttribute('aria-pressed', on);
    if (on) { draftEl.focus({ preventScroll: true }); caretToEnd(draftEl); }
  }
  function agentSend() {
    finishTyping(); if (agentEditing) setEditing(false);
    clearInterval(agentTimer); const b = $('#bubDraft'); b.classList.add('is-sent'); b.querySelector('i').textContent = 'Sent by the agent';
    $('#agentSent').textContent = `Sent by the agent · ${$('#agentTimer').textContent} after the lead arrived`; $('#agentSent').classList.add('on');
    sendBtn.disabled = true; editBtn.textContent = 'Try again'; editBtn.dataset.mode = 'reset';
  }
  function agentReset() {
    const b = $('#bubDraft'); b.classList.remove('is-sent', 'is-editing'); b.querySelector('i').textContent = 'Suggested reply · draft';
    draftEl.textContent = DRAFT; $('#agentSent').classList.remove('on');
    sendBtn.disabled = false; editBtn.textContent = 'Edit'; delete editBtn.dataset.mode;
    agentSec = 42; $('#agentTimer').textContent = '0:42'; clearInterval(agentTimer); agentTimer = setInterval(agentTick, 1000);
  }
  sendBtn.addEventListener('click', () => { stopDemo('s6a'); agentSend(); });
  editBtn.addEventListener('click', () => {
    stopDemo('s6a');
    if (editBtn.dataset.mode === 'reset') { agentReset(); return; }
    finishTyping(); setEditing(!agentEditing);
  });
  draftEl.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); setEditing(false); } });
  ['wheel', 'touchmove'].forEach(ev => draftEl.addEventListener(ev, e => e.stopPropagation(), { passive: true }));
  onSeen($('.agent'), () => {
    if (RM) { draftEl.textContent = DRAFT; return; }
    agentTimer = setInterval(agentTick, 1000);
    gsap.from('#bubIn', { opacity: 0, y: 14, scale: 0.96, duration: 0.6 });
    let i = 0; agentTyping = setInterval(() => { i += 2; draftEl.textContent = DRAFT.slice(0, i); if (i >= DRAFT.length) { clearInterval(agentTyping); agentTyping = 0; editBtn.classList.add('nudge'); } }, 28);
  });

  /* ================= S7 LEADERSHIP REVIEW ================= */
  const flip = $('#flip'), front = $('.flip__front'), back = $('.flip__back');
  function setFlip(toBack, user) {
    flip.classList.toggle('is-back', toBack);
    $('#flipBtn').setAttribute('aria-pressed', toBack);
    front.setAttribute('aria-hidden', toBack); back.setAttribute('aria-hidden', !toBack);
    if (toBack && !back.__counted) { back.__counted = true; $$('[data-count]', back).forEach((n, i) => setTimeout(() => countUp(n, 1.4), RM ? 0 : 300 + i * 70)); }
    if (user) (toBack ? $('#flipBack') : $('#flipBtn')).focus({ preventScroll: true });
  }
  $('#flipBtn').addEventListener('click', () => { stopDemo('s7'); setFlip(true, true); });
  $('#flipBack').addEventListener('click', () => { stopDemo('s7'); setFlip(false, true); });
  function stampIt() {
    const s = $('#stamp'); s.classList.add('on');
    if (!RM) gsap.fromTo(s, { scale: 2.6, rotate: -22, opacity: 0 }, { scale: 1, rotate: -8, opacity: 0.95, duration: 0.5, ease: 'expo.in', onComplete: () => gsap.fromTo(front, { x: -3 }, { x: 0, duration: 0.4, ease: 'elastic.out(1,0.3)' }) });
  }
  onSeen(front, () => {
    $('#outlook').classList.add('on');
    runDemo('s7', [[1300, stampIt], [5200, () => { const r = flip.getBoundingClientRect(); if (r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.3) { setFlip(true); demos.s7 && demos.s7.push(setTimeout(() => setFlip(false), 4200)); } }]]);
    if (RM) stampIt();
  });
})();
