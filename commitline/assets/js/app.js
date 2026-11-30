/* Commitline · ask-to-commitment console · independent concept by Jim Chao · synthetic data.
   Libraries (CDN with self-hosted fallback): GSAP 3.13 (ScrollTrigger, SplitText, Flip), anime.js 3.2.2, Motion 11, Lenis.
   Hand-ported patterns: React Bits CountUp / DecryptedText / SplitText word rise / ShinyText; Aceternity card spotlight,
   pointer border glow and Animated Beam (trace chain); Uiverse segmented radio, conic-border button, range;
   Motion spring magnetic buttons; anime.js opening and hand-over timelines; GSAP Flip for merge and reprioritize. */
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
  const C = { ink: '#121317', paper: '#f1ede4', verm: '#e5482d', cobalt: '#2b4bea', a: '#2b4bea', b: '#13795b', c: '#b7791f', muted: '#5b5a54' };
  const CUST = { A: 'Atlas', B: 'Beacon', C: 'Cirrus' };
  const svg = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  /* ---------------- seeded random, seen-once observer ---------------- */
  let seed = 29;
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
  const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789-#/';
  function decrypt(n, final, dur = 900) {
    if (RM) { n.textContent = final; return; }
    const t0 = performance.now();
    (function f(now) {
      const p = Math.min(1, (now - t0) / dur), k = Math.floor(final.length * p);
      n.textContent = final.slice(0, k) + final.slice(k).replace(/[^\s.,]/g, () => GLYPHS[(Math.random() * GLYPHS.length) | 0]);
      if (p < 1) requestAnimationFrame(f); else n.textContent = final;
    })(t0);
  }

  /* ================= OPENING ================= */
  const intro = $('#intro');
  // 14 asks per customer, in submission order (A-01 ... A-14). Rank is separate from the id.
  const ASK_TXT = {
    A: ['Faster first token', 'Long-context limits', 'West serving headroom', 'Regional data residency', 'Usage export', 'Quota view per team', 'Rate-limit headers', 'Make it more reliable', 'Overnight batch window', 'Model warm pool', 'Failover drill evidence', 'Canary for runtimes', 'Priority lanes', 'Error budget report'],
    B: ['Tenant isolation proof', 'Quota API for tenants', 'Bigger upload limits', 'Pin versions 90 days', 'Private endpoints', 'Scale-to-zero', 'Launch capacity, West', 'Eval traffic lane', 'Faster cold start', 'Launch capacity, East', 'Autoscale signals', 'Cost report per model', 'Batch API', 'Deploy rollback'],
    C: ['Token usage per repo', 'West capacity, suggestions', 'Cache hit metrics', 'Model A/B lane', 'Streaming p95 < 300 ms', 'Weekly runtime upgrades', 'Everything faster', 'Peak-hour reserve', 'Alerts before throttling', 'Prompt size limits', 'Edge routing', 'New region, South', 'Retry guidance', 'Load-test lane']
  };
  const BOUNCED = new Set(['A-08', 'A-09', 'A-13', 'B-10', 'B-12', 'C-07', 'C-12', 'C-13', 'C-14']);
  const HOT = ['A-03', 'B-07', 'C-02'];
  const stripWrap = $('#introStrips');
  const strips = [];
  ['A', 'B', 'C'].forEach(c => ASK_TXT[c].forEach((t, i) => {
    const id = c + '-' + String(i + 1).padStart(2, '0');
    const s = el('div', 'strip', id + ' · ' + t); s.style.setProperty('--c', C[c.toLowerCase()]);
    s.__id = id; stripWrap.appendChild(s); strips.push(s);
  }));
  const byId = id => strips.find(s => s.__id === id);
  function placeStrips() {
    const w = innerWidth, h = innerHeight, mob = w < 760;
    // keep the title column clear on wide screens; spread strips so they rarely overlap each other
    const cx0 = w * 0.17, cx1 = w * 0.83, cy0 = h * (mob ? 0.17 : 0.11), cy1 = h * (mob ? 0.86 : 0.89);
    seed = 29; const placed = [];
    strips.forEach(s => {
      let x, y, tries = 0, ok;
      do {
        x = rnd() * (w - 140); y = rnd() * (h - 30); tries++;
        const inCenter = (mob || (x + 132 > cx0 && x < cx1)) && y + 26 > cy0 && y < cy1;
        ok = !inCenter && placed.every(([px, py]) => Math.abs(px - x) > (mob ? 60 : 140) || Math.abs(py - y) > (mob ? 22 : 34));
      } while (!ok && tries < 200);
      placed.push([x, y]);
      s.__x = x; s.__y = y; s.__r = (rnd() - 0.5) * 8;
      gsap.set(s, { x, y, rotate: s.__r });
    });
  }
  placeStrips();
  const BASE_OP = innerWidth < 760 ? 0.14 : 0.36;
  if (RM) gsap.set(strips, { opacity: BASE_OP });
  else {
    gsap.to(strips, { opacity: BASE_OP, duration: 0.9, stagger: { each: 0.025, from: 'random' }, delay: 0.3 });
    strips.forEach((s, i) => { s.__drift = gsap.to(s, { x: s.__x + (i % 2 ? 10 : -10), y: s.__y + (i % 3 ? -8 : 8), duration: 4 + (i % 5) * 0.6, yoyo: true, repeat: -1, ease: 'sine.inOut' }); });
    $$('.intro__line[data-scramble]').forEach((n, i) => setTimeout(() => decrypt(n, n.dataset.scramble, 800), 500 + i * 360));
    anime({ targets: '.intro__line--serif, .intro__kicker', opacity: [0, 1], translateY: [24, 0], duration: 1100, delay: anime.stagger(240, { start: 900 }), easing: 'easeOutExpo' });
    anime({ targets: '.btn-enter, .intro__hint, .intro__skip', opacity: [0, 1], translateY: [16, 0], duration: 900, delay: anime.stagger(120, { start: 1500 }), easing: 'easeOutExpo' });
  }

  /* ---- Opening story (~37 s, timed to assets/audio/story.mp3). Words type in sync with narration clip "story".
     RETIME HERE once story.mp3 exists: t = when the phrase starts, e = when it ends (seconds from clip start).
     While the clip plays the page follows the clip's own clock (audio.currentTime), so only these marks need editing. ---- */
  const STORY = [
    { t: 0.3, e: 6.8, txt: 'Monday, 9 a.m. Three internal customers, Atlas, Beacon and Cirrus, send 42 asks.' },
    { t: 7.35, e: 12.46, txt: 'Nine bounce at the intake bar: no business case, or no acceptance criteria.' },
    { t: 13.01, e: 21.2, txt: "Ask B-07, Beacon's seventh, wants more capacity in Region West. Atlas and Cirrus asked for the same thing in other words." },
    { t: 21.75, e: 28.16, txt: 'They merge into one shared requirement, PR-04, with a latency target engineering can plan against.' },
    { t: 28.71, e: 31.56, txt: 'Against 60 engineering weeks, six commit now.', hl: true },
    { t: 32.11, e: 36.4, txt: 'And the executive review gets one recommendation, not a list of options.', hl: true }
  ];
  const STORY_END = 37.2;
  // Visual cues, in seconds of the same clip. Move them with the phrases above.
  const CUE = { card0: 1.2, bounce: 8.05, card1: 13.7, merge: 22.25, commit: 29.1, id: 30.1, rec: 32.6 };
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

  let entered = false, storyDone = false, storyRAF = 0;
  function enter(withSound) {
    if (entered) return; entered = true;
    let audio = null;
    if (withSound && window.Sound) { Sound.startAll(); audio = Sound.say('story'); }
    const center = $('#introCenter');
    const show = () => { center.style.display = 'none'; storyEl.hidden = false; $('#storySkip').focus({ preventScroll: true }); };
    if (RM) show();
    else anime({ targets: center, opacity: [1, 0], translateY: [0, -18], duration: 500, easing: 'easeInQuad', complete: show });
    strips.forEach(s => s.__drift && s.__drift.pause());
    const fired = {}, once = (k, fn) => { if (!fired[k]) { fired[k] = 1; fn(); } };
    const w = innerWidth, h = innerHeight, mob = w < 1100;
    const spots = mob ? [[0.03, 0.02], [0.5, 0.02], [0.03, 0.02], [0.5, 0.02]] : [[0.03, 0.12], [0.775, 0.12], [0.775, 0.62], [0.03, 0.62]];
    const pop = (n, i, d = 0) => { gsap.set(n, { x: w * spots[i][0], y: h * spots[i][1] }); gsap.fromTo(n, { opacity: 0, scale: 0.84, rotate: i % 2 ? 4 : -4 }, { opacity: 1, scale: 1, rotate: i % 2 ? 1.2 : -1.2, duration: 0.8, delay: d, ease: 'back.out(1.6)' }); };
    const hide = n => gsap.to(n, { opacity: 0, scale: 0.9, duration: 0.4 });
    let t0 = performance.now() + (RM ? 0 : 500), lastPh = -1;
    function tick(now) {
      let t;
      if (audio && !audio.paused && audio.currentTime > 0) { t = audio.currentTime; t0 = now - t * 1000; }
      else t = Math.max(0, (now - t0) / 1000);
      words.forEach(x => { if (t >= x.at) x.el.classList.add('on'); });
      // keep the paragraph short: only the current phrase and the one before stay on screen
      let ph = -1; STORY.forEach((s, i) => { if (t >= s.t) ph = i; });
      if (ph !== lastPh) {
        lastPh = ph;
        phraseEls.forEach((p, i) => {
          if (i === ph) { p.style.display = 'inline'; p.style.opacity = 1; }
          if (i < ph - 1 && p.style.display !== 'none') gsap.to(p, { opacity: 0, duration: 0.3, onComplete: () => (p.style.display = 'none') });
          else if (i === ph - 1) gsap.to(p, { opacity: 0.38, duration: 0.4 });
        });
      }
      if (t >= CUE.card0) once('card0', () => { pop(ocEls[0], 0); const o = { v: 0 }; gsap.to(o, { v: 42, duration: 3.2, ease: 'power2.out', onUpdate: () => ($('#ocIn').textContent = Math.round(o.v)) }); gsap.to(strips, { opacity: Math.min(0.6, BASE_OP + 0.14), duration: 1, stagger: { each: 0.02, from: 'random' } }); });
      if (t >= CUE.bounce) once('bounce', () => {
        const bad = strips.filter(s => BOUNCED.has(s.__id));
        bad.forEach((s, i) => { s.classList.add('is-bad'); gsap.to(s, { opacity: 1, duration: 0.2, delay: i * 0.12 }); gsap.to(s, { y: '+=' + (160 + i * 12), rotate: (i % 2 ? 1 : -1) * 18, opacity: 0, duration: 1.4, delay: 1.1 + i * 0.12, ease: 'power2.in' }); });
        const o = { v: 0 }; gsap.to(o, { v: 9, duration: 1.6, delay: 0.3, onUpdate: () => ($('#ocOut').textContent = Math.round(o.v)) });
      });
      if (t >= CUE.card1) once('card1', () => {
        pop(ocEls[1], 1);
        HOT.forEach((id, i) => { const s = byId(id); s.classList.add('is-hot'); gsap.to(s, { opacity: 1, scale: 1.15, duration: 0.6, delay: i * 0.5, ease: 'back.out(2)' }); });
      });
      if (t >= CUE.merge) once('merge', () => {
        const tx = mob ? w * 0.5 - 66 : w * 0.82, ty = mob ? h * 0.86 : h * 0.5;
        HOT.forEach((id, i) => { const s = byId(id); gsap.to(s, { x: tx, y: ty + i * 4, rotate: 0, scale: 1, duration: 1.2, delay: i * 0.12, ease: 'expo.inOut' }); gsap.to(s, { opacity: 0, duration: 0.4, delay: 1.5 }); });
        if (mob) hide(ocEls[0]);
        pop(ocEls[2], 2, 1.0);
      });
      if (t >= CUE.commit) once('commit', () => {
        gsap.to(strips.filter(s => !BOUNCED.has(s.__id) && !HOT.includes(s.__id)), { opacity: 0.08, duration: 0.8 });
        if (mob) hide(ocEls[1]);
      });
      if (t >= CUE.id) once('id', () => { $('#storyId').classList.add('on'); decrypt($('#storyAsk'), 'B-07', 700); decrypt($('#storyReq'), 'PR-04', 800); decrypt($('#storyNow'), '6 of 10', 1000); });
      if (t >= CUE.rec) once('rec', () => {
        if (mob) hide(ocEls[2]);
        [0, 1, 2].forEach(i => !mob && gsap.to(ocEls[i], { opacity: 0.6, duration: 0.6 }));
        pop(ocEls[3], 3);
        const o = { v: 0 }; gsap.to(o, { v: 6, duration: 1.4, delay: 0.3, onUpdate: () => ($('#ocNow').textContent = Math.round(o.v)) });
      });
      if (t >= STORY_END) once('end', () => { caret.remove(); setTimeout(() => exitIntro(withSound), 1300); });
      if (!storyDone) storyRAF = requestAnimationFrame(tick);
    }
    if (RM) {
      words.forEach(x => x.el.classList.add('on')); $('#storyId').classList.add('on'); $('#storySkip').textContent = 'Continue';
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
      intro.style.display = 'none';
      document.body.classList.remove('is-intro'); document.body.classList.add('is-in');
      ScrollTrigger.refresh(); heroIn(); $('#main').focus({ preventScroll: true }); layoutSegs();
      if (withSound && window.Sound) setTimeout(() => Sound.say('intro'), 400);
    };
    if (RM) return finish();
    // paper sheet wipes up over the night desk, then the desk lifts away
    const tl = anime.timeline({ easing: 'easeInOutExpo', complete: finish });
    tl.add({ targets: [...ocEls, '#story'], opacity: 0, translateY: -20, duration: 520 })
      .add({ targets: strips, opacity: 0, duration: 500 }, 0)
      .add({ targets: '#introWipe', translateY: ['100%', '0%'], duration: 800 }, 300)
      .add({ targets: intro, opacity: [1, 0], duration: 500 }, 1150);
  }
  $('#enterBtn').addEventListener('click', () => enter(true));
  $('#skipBtn').addEventListener('click', () => enter(false));
  $('#main').setAttribute('tabindex', '-1');
  $('#musicBtn').addEventListener('click', () => Sound.toggleMusic());
  $('#voiceBtn').addEventListener('click', () => { Sound.toggleVoice(); if (Sound.voiceOn) { Sound.resetSpoken(); const cur = currentSection(); if (cur && cur.dataset.narrate) Sound.say(cur.dataset.narrate); } });
  $('#replayIntro').addEventListener('click', () => location.reload());
  addEventListener('resize', () => { if (!entered) placeStrips(); });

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
    document.addEventListener('pointerover', e => dot.classList.toggle('is-big', !!e.target.closest('button, a, input, .ask.is-bad, .ph')));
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
    const place = (b, anim) => { const p = { x: b.offsetLeft, y: b.offsetTop, width: b.offsetWidth, height: b.offsetHeight }; anim && !RM ? gsap.to(thumb, { ...p, top: 0, duration: 0.45, ease: 'expo.out' }) : gsap.set(thumb, { ...p, top: 0 }); };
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
  addEventListener('resize', () => { layoutSegs(); drawChain(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { layoutSegs(); drawChain(); });

  const demos = {};
  function stopDemo(k) { if (demos[k]) { demos[k].forEach(clearTimeout); demos[k] = null; } }
  function runDemo(k, steps) { demos[k] = steps.map(([ms, fn]) => setTimeout(fn, RM ? 0 : ms)); }

  /* ================= HERO ================= */
  function heroIn() {
    if (lenis) lenis.start();
    beltStart();
    if (RM) { $$('.hero [data-count]').forEach(n => countUp(n)); return; }
    $$('.hero [data-count]').forEach((n, i) => setTimeout(() => countUp(n, 1.8), 500 + i * 90));
    const split = new SplitText('#heroTitle', { type: 'words' });
    gsap.from(split.words, { yPercent: 80, opacity: 0, filter: 'blur(8px)', stagger: 0.045, duration: 1, ease: 'expo.out', onComplete: () => split.revert() });
    gsap.from(['.label-pill', '.hero__lede', '.hero__cta'], { y: 24, opacity: 0, stagger: 0.08, delay: 0.3, duration: 0.9, clearProps: 'transform' });
    gsap.from('.hero__viz', { opacity: 0, '--ty': '40px', duration: 1, delay: 0.25 });
    gsap.from('.hero__stats .stat', { opacity: 0, '--ty': '30px', stagger: 0.08, delay: 0.45, duration: 0.8 });
  }

  /* ---- intake belt canvas: 42 asks per cycle, 9 bounce at the bar, 23 merge away, 10 requirements stack, 6 under the line ---- */
  const belt = $('#belt'), bx = belt.getContext('2d');
  let BW = 0, BH = 0, beltOn = false, beltRAF = 0, beltLast = 0, cyc = null;
  function sizeBelt() { const d = Math.min(2, devicePixelRatio || 1); BW = belt.clientWidth; BH = belt.clientHeight; belt.width = BW * d; belt.height = BH * d; bx.setTransform(d, 0, 0, d, 0, 0); }
  function newCycle() {
    const order = []; ['A', 'B', 'C'].forEach(c => { for (let i = 1; i <= 14; i++) order.push(c + '-' + String(i).padStart(2, '0')); });
    seed = 7; order.sort(() => rnd() - 0.5);
    let pass = 0;
    const items = order.map((id, k) => {
      const bad = BOUNCED.has(id); const it = { id, c: id[0], lane: 'ABC'.indexOf(id[0]), bad, t0: k * 0.36, x: -40, y: 0, vy: 0, a: 1, state: 'wait', survive: false };
      if (!bad) { it.survive = (pass % 33) < 33 && [1, 4, 7, 10, 13, 17, 20, 24, 28, 31].includes(pass); pass++; }
      return it;
    });
    return { t: 0, items, inN: 0, out: 0, merged: 0, stack: [], done: 0 };
  }
  function beltStep(dt) {
    if (!cyc) cyc = newCycle();
    cyc.t += dt;
    const gateX = BW * 0.34, mergeX = BW * 0.6, stackX = BW * 0.83, mid = BH * 0.46, sp = Math.max(90, BW * 0.28);
    const laneY = l => BH * (0.2 + l * 0.26);
    cyc.items.forEach(it => {
      if (it.state === 'gone') return;
      if (it.state === 'wait') { if (cyc.t >= it.t0) { it.state = 'run'; it.y = laneY(it.lane); cyc.inN++; } else return; }
      if (it.state === 'run') {
        it.x += sp * dt;
        if (it.bad && it.x >= gateX - 30) { it.state = 'fall'; it.vy = -40; cyc.out++; }
        else if (it.x > gateX) { const p = Math.min(1, (it.x - gateX) / (mergeX - gateX)); it.y += (mid - it.y) * Math.min(1, p * dt * 6); }
        if (!it.bad && it.x >= mergeX && !it.survive && it.state === 'run') { it.state = 'merge'; cyc.merged++; }
        if (it.survive && it.x >= stackX) { it.state = 'gone'; cyc.stack.push(it); }
      } else if (it.state === 'fall') { it.vy += 520 * dt; it.y += it.vy * dt; it.x -= 30 * dt; it.a -= dt * 0.9; if (it.a <= 0) it.state = 'gone'; }
      else if (it.state === 'merge') { it.x += sp * dt * 0.6; it.y += (mid - it.y) * 0.2; it.a -= dt * 2.4; if (it.a <= 0) it.state = 'gone'; }
    });
    if (cyc.items.every(i => i.state === 'gone')) { cyc.done += dt; if (cyc.done > 2.6) cyc = newCycle(); }
    $('#beltIn').textContent = cyc.inN; $('#beltOut').textContent = cyc.out; $('#beltMerged').textContent = cyc.merged; $('#beltCommit').textContent = Math.min(6, cyc.stack.length);
  }
  function rr(x, y, w, h, r) { bx.beginPath(); bx.moveTo(x + r, y); bx.arcTo(x + w, y, x + w, y + h, r); bx.arcTo(x + w, y + h, x, y + h, r); bx.arcTo(x, y + h, x, y, r); bx.arcTo(x, y, x + w, y, r); bx.closePath(); }
  function beltDraw() {
    bx.clearRect(0, 0, BW, BH);
    const gateX = BW * 0.34, mergeX = BW * 0.6, stackX = BW * 0.83, mid = BH * 0.46;
    const laneY = l => BH * (0.2 + l * 0.26);
    bx.font = '500 9px "Martian Mono", monospace'; bx.textBaseline = 'middle';
    // lanes
    bx.setLineDash([3, 5]); bx.strokeStyle = 'rgba(241,237,228,.16)'; bx.lineWidth = 1;
    [0, 1, 2].forEach(l => { bx.beginPath(); bx.moveTo(0, laneY(l)); bx.lineTo(gateX, laneY(l)); bx.quadraticCurveTo((gateX + mergeX) / 2, laneY(l), mergeX, mid); bx.stroke(); });
    bx.beginPath(); bx.moveTo(mergeX, mid); bx.lineTo(stackX, mid); bx.stroke(); bx.setLineDash([]);
    // gate
    bx.fillStyle = C.verm; bx.fillRect(gateX - 2, BH * 0.08, 3, BH * 0.78);
    bx.fillStyle = 'rgba(241,237,228,.7)'; bx.fillText('INTAKE BAR', gateX + 8, BH * 0.08 + 4);
    bx.fillText('MERGE', mergeX - 18, BH * 0.08 + 4);
    // stack column with capacity line
    const sw = Math.min(70, BW * 0.13), sx = stackX + 6, slot = Math.min(16, (BH * 0.8) / 11), base = BH * 0.9;
    bx.fillText('COMMIT', sx, BH * 0.08 + 4);
    for (let i = 0; i < 10; i++) { bx.strokeStyle = 'rgba(241,237,228,.14)'; bx.strokeRect(sx, base - (i + 1) * slot, sw, slot - 3); }
    if (cyc) cyc.stack.forEach((it, i) => { bx.fillStyle = i < 6 ? C.paper : 'rgba(241,237,228,.28)'; bx.fillRect(sx, base - (i + 1) * slot, sw, slot - 3); bx.fillStyle = i < 6 ? C.ink : 'rgba(241,237,228,.6)'; bx.fillText('PR-' + String(i + 1).padStart(2, '0'), sx + 5, base - (i + 0.5) * slot - 1.5); });
    const cl = base - 6 * slot - 1.5; bx.strokeStyle = C.verm; bx.lineWidth = 2; bx.setLineDash([5, 3]); bx.beginPath(); bx.moveTo(sx - 8, cl); bx.lineTo(sx + sw + 4, cl); bx.stroke(); bx.setLineDash([]);
    bx.fillStyle = C.verm; bx.fillText('60 wk', sx - 2, cl - 8);
    // asks
    if (cyc) cyc.items.forEach(it => {
      if (it.state === 'wait' || it.state === 'gone') return;
      bx.globalAlpha = Math.max(0, it.a);
      const w = 40, h = 12;
      bx.fillStyle = it.state === 'fall' ? C.verm : C.paper; rr(it.x, it.y - h / 2, w, h, 2); bx.fill();
      bx.fillStyle = it.state === 'fall' ? '#fff' : C[it.c.toLowerCase()]; bx.fillRect(it.x, it.y - h / 2, 4, h);
      bx.fillStyle = it.state === 'fall' ? '#fff' : C.ink; bx.font = '500 7.5px "Martian Mono", monospace'; bx.fillText(it.id, it.x + 7, it.y + 0.5);
      bx.globalAlpha = 1; bx.font = '500 9px "Martian Mono", monospace';
    });
  }
  function beltFrame(now) { const dt = Math.min(0.05, (now - beltLast) / 1000 || 0); beltLast = now; beltStep(dt); beltDraw(); if (beltOn) beltRAF = requestAnimationFrame(beltFrame); }
  function beltStart() {
    sizeBelt();
    if (RM) { cyc = newCycle(); for (let i = 0; i < 900; i++) beltStep(0.02); beltDraw(); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !beltOn) { beltOn = true; beltLast = performance.now(); beltRAF = requestAnimationFrame(beltFrame); } else if (!e.isIntersecting) { beltOn = false; cancelAnimationFrame(beltRAF); } }));
    io.observe(belt);
  }
  addEventListener('resize', () => { if (document.body.classList.contains('is-in')) { sizeBelt(); if (RM) beltDraw(); } });

  /* ================= S1 INTAKE ================= */
  const GATES = ['J', 'R', 'C', 'A'];
  const ASKS = {
    A: [
      { id: 'A-01', t: 'Faster first token in chat replies', j: 'Users leave when the first word takes over 1.5 s.' },
      { id: 'A-03', t: 'Serving headroom in Region West', j: 'The Q3 launch doubles West traffic.' },
      { id: 'A-06', t: 'Quota usage view per team', j: 'Teams hit quota with no warning: 11 incidents last quarter.' },
      { id: 'A-08', t: 'Make it more reliable', j: 'Leadership is unhappy.', fail: 'C', why: 'No measurable outcome. Which service, which availability target, and what does done look like?', tpl: 'Template: Outcome · Metric now → target · Who is affected · Rank among your asks' },
      { id: 'A-09', t: 'Overnight batch window', j: 'Moves report jobs off the daytime peak.', fail: 'A', why: 'No acceptance criteria. How big a batch, finished by what time, and how will we know it worked?', tpl: 'Template: Given · When · Then, each with a number' },
      { id: 'A-11', t: 'Failover drill evidence, Region North', j: 'Audit needs yearly proof that failover works.' }
    ],
    B: [
      { id: 'B-02', t: 'Quota API for tenant dashboards', j: 'Tenants open tickets just to ask their own usage.' },
      { id: 'B-04', t: 'Pin model versions for 90 days', j: 'Enterprise tenants require change control.' },
      { id: 'B-07', t: 'Launch-week capacity, Region West', j: 'Launch week traffic is about 2x.' },
      { id: 'B-09', t: 'Faster cold start for new models', j: 'A new model takes 40 minutes per region to roll out.' },
      { id: 'B-10', t: 'Launch capacity, Region East', j: 'Same launch, later wave.', fail: 'R', rank: 3, why: 'Ranked 3, the same as B-07. Each ask needs its own rank so engineering knows which one wins.', tpl: 'Template: Re-rank so every position from 1 to 14 holds one ask' },
      { id: 'B-12', t: 'Cost report per model', j: '(no justification given)', fail: 'J', why: 'No business justification. Who uses the report, and what decision does it change?', tpl: 'Template: Why now · Who benefits · Cost of not doing it' }
    ],
    C: [
      { id: 'C-02', t: 'More West capacity for code suggestions', j: 'Suggestions time out at West peak hours.' },
      { id: 'C-05', t: 'Streaming latency p95 under 300 ms', j: 'Typing feels laggy above 300 ms.' },
      { id: 'C-06', t: 'Rolling weekly runtime upgrades', j: 'Security fixes and speedups ship every week.' },
      { id: 'C-07', t: 'Everything faster', j: 'Users want speed.', fail: 'C', why: 'Too broad to plan. Which path, which metric, which target?', tpl: 'Template: Outcome · Metric now → target · Who is affected' },
      { id: 'C-09', t: 'Quota alerts before throttling', j: 'Throttling surprises users mid-session.' },
      { id: 'C-12', t: 'New region, South', j: 'Expansion planned for next year.', fail: 'A', why: 'No acceptance criteria and no date. What capacity, by when, and how will we test it?', tpl: 'Template: Given · When · Then, with a date' }
    ]
  };
  const askList = $('#askList');
  let curCust = 'A', intakeTL = null;
  function renderAsks(c) {
    askList.innerHTML = '';
    ASKS[c].forEach((a, i) => {
      const li = el('li', 'ask');
      li.innerHTML = `<span class="ask__rk">${a.rank || i + 1}</span>
        <span class="ask__t"><small>${a.id}</small>${a.t}</span>
        <span class="ask__j">${a.j}</span>
        <span class="ask__checks" aria-hidden="true">${GATES.map(g => `<i data-g="${g}">${g}</i>`).join('')}</span>
        <span class="ask__ret">↩ Returned: ${a.fail === 'J' ? 'no business justification' : a.fail === 'R' ? 'duplicate rank' : a.fail === 'C' ? 'no clear outcome' : 'no acceptance criteria'}</span>`;
      li.__a = a; askList.appendChild(li);
      li.addEventListener('click', () => { if (li.classList.contains('is-bad')) { stopDemo('s1'); selectBounce(li); } });
      li.setAttribute('tabindex', '-1');
      li.addEventListener('keydown', e => { if (e.key === 'Enter' && li.classList.contains('is-bad')) selectBounce(li); });
    });
  }
  function runIntake(c, fast) {
    if (intakeTL) intakeTL.kill();
    renderAsks(c);
    const rows = $$('.ask', askList);
    if (RM || fast) {
      rows.forEach(li => finishRow(li)); return;
    }
    intakeTL = gsap.timeline();
    rows.forEach((li, i) => {
      intakeTL.from(li, { x: -24, opacity: 0, duration: 0.4 }, i * 0.08);
      const checks = $$('i', li), a = li.__a;
      checks.forEach((ch, k) => {
        const isFail = a.fail === ch.dataset.g;
        intakeTL.call(() => ch.classList.add(isFail ? 'no' : 'ok'), null, 0.5 + i * 0.32 + k * 0.07);
      });
      intakeTL.call(() => finishRow(li), null, 0.5 + i * 0.32 + 0.3);
    });
    intakeTL.call(() => { const first = rows.find(r => r.classList.contains('is-bad')); if (first) selectBounce(first); });
  }
  function finishRow(li) {
    const a = li.__a;
    $$('i', li).forEach(ch => ch.classList.add(a.fail === ch.dataset.g ? 'no' : 'ok'));
    if (a.fail && !li.__fixed) { li.classList.add('is-bad'); li.setAttribute('tabindex', '0'); if (!RM) gsap.fromTo(li, { x: 6 }, { x: 0, duration: 0.5, ease: 'elastic.out(1,0.4)' }); }
    else li.classList.add('is-pass');
  }
  let selRow = null;
  function selectBounce(li) {
    selRow = li; $$('.ask', askList).forEach(r => r.classList.toggle('is-sel', r === li));
    const a = li.__a, card = $('#bounceCard');
    card.classList.remove('is-fixed');
    $('#bounceTitle').textContent = `${a.id} · "${a.t}"`;
    $('#bounceWhy').textContent = 'Returned to ' + CUST[a.id[0]] + ': ' + a.why;
    $('#bounceTpl').textContent = a.tpl;
    $('#fixAsk').disabled = false; $('#fixAsk').textContent = 'Customer adds the missing piece';
    if (!RM) gsap.fromTo('#bounceBody', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4 });
  }
  $('#fixAsk').addEventListener('click', () => {
    stopDemo('s1');
    if (!selRow || selRow.__fixed) return;
    const li = selRow, a = li.__a; li.__fixed = true;
    li.classList.remove('is-bad', 'is-sel'); li.classList.add('is-pass');
    $$('i', li).forEach((ch, k) => setTimeout(() => { ch.classList.remove('no'); ch.classList.add('ok'); }, RM ? 0 : k * 90));
    $('#bounceCard').classList.add('is-fixed');
    $('#bounceWhy').textContent = `Resubmitted with the missing piece. ${a.id} now clears all four checks and joins ${CUST[a.id[0]]}'s ranked list for planning.`;
    $('#bounceTpl').textContent = 'Logged on the ask: returned once, fixed, accepted.';
    $('#fixAsk').disabled = true; $('#fixAsk').textContent = 'Accepted';
  });
  const custSeg = radio($('#custSeg'), (v, user) => { if (user) stopDemo('s1'); curCust = v; runIntake(v); });
  $('#runIntake').addEventListener('click', () => { stopDemo('s1'); runIntake(curCust); });
  renderAsks('A'); // rows exist before the section is seen, so nothing is ever blank
  // tally bars: accepted vs returned per customer (synthetic totals: 11/3, 12/2, 10/4)
  const TALLY = { A: [11, 3], B: [12, 2], C: [10, 4] };
  const tallyBars = $('#tallyBars');
  Object.entries(TALLY).forEach(([c, [ok, bad]]) => {
    const r = el('div', 'tb', `<span>${CUST[c]}</span><span class="tb__t"><s style="width:${ok / 14 * 100}%;background:${C[c.toLowerCase()]}"></s><s style="width:${bad / 14 * 100}%;background:${C.verm}"></s></span><span>${ok} · <b style="color:${C.verm}">${bad}</b></span>`);
    tallyBars.appendChild(r);
  });
  onSeen($('#s1 .intake'), () => {
    if (!RM) gsap.from('.tb__t s', { scaleX: 0, duration: 1, stagger: 0.08, delay: 0.3 });
    runIntake('A');
    if (!RM) runDemo('s1', [[4800, () => custSeg.set('B')], [9600, () => custSeg.set('C')]]);
  });

  /* ================= S2 SCENARIO → REQUIREMENT ================= */
  const phs = $$('#scenText .ph'), fields = $$('.req__dl > div');
  let typingDone = false, typeTimers = [];
  function lightF(f, on) {
    phs.forEach(p => p.classList.toggle('is-on', on && p.dataset.f === f));
    fields.forEach(d => d.classList.toggle('is-on', on && d.dataset.f === f));
  }
  function typeField(dd, text, ms, done) {
    if (RM) { dd.textContent = text; done && done(); return; }
    dd.textContent = ''; const cr = el('span', 'tcaret'); dd.appendChild(cr);
    let i = 0;
    const iv = setInterval(() => { i += 2; dd.textContent = text.slice(0, i); dd.appendChild(cr); if (i >= text.length) { clearInterval(iv); cr.remove(); dd.textContent = text; done && done(); } }, ms);
    typeTimers.push(iv);
  }
  function gauges(on) {
    $$('.slo__g').forEach(g => {
      const v = +g.dataset.v, mn = +g.dataset.min, mx = +g.dataset.max;
      let f = (v - mn) / (mx - mn); if (g.dataset.inv) f = 1 - f;
      const arc = $('.slo__arc', g);
      if (RM) arc.style.strokeDashoffset = on ? 158 * (1 - f) : 158;
      else gsap.to(arc, { strokeDashoffset: on ? 158 * (1 - f) : 158, duration: on ? 1.4 : 0.3, ease: 'expo.out' });
    });
  }
  function writeReq() {
    typeTimers.forEach(clearInterval); typeTimers = []; typingDone = false;
    $('#reqPill').textContent = 'drafting'; $('#reqPill').classList.remove('is-ok'); gauges(false);
    fields.forEach(d => ($('dd', d).textContent = ''));
    const order = phs.map(p => p.dataset.f);
    let k = 0;
    const next = () => {
      if (k >= order.length) { lightF(null, false); typingDone = true; $('#reqPill').textContent = 'ready for planning'; $('#reqPill').classList.add('is-ok'); gauges(true); return; }
      const f = order[k++], d = fields.find(x => x.dataset.f === f), dd = $('dd', d);
      lightF(f, true);
      typeField(dd, dd.dataset.type, 18, () => setTimeout(next, RM ? 0 : 260));
    };
    next();
  }
  [...phs, ...fields].forEach(n => {
    n.addEventListener('pointerenter', () => { if (!typingDone) return; lightF(n.dataset.f, true); });
    n.addEventListener('pointerleave', () => { if (typingDone) lightF(null, false); });
  });
  $('#retype').addEventListener('click', writeReq);
  onSeen($('#reqCard'), writeReq);

  /* ================= S3 DEDUP / MERGE (GSAP Flip) ================= */
  const CHIPS = [
    ['A-01', 'Faster first token', 'PR-02'], ['A-03', 'West serving headroom', 'PR-04'], ['A-06', 'Quota view per team', 'PR-06'], ['A-11', 'Failover drill evidence', 'PR-10'],
    ['B-02', 'Quota API for tenants', 'PR-06'], ['B-04', 'Pin versions 90 days', 'PR-09'], ['B-07', 'Launch capacity, West', 'PR-04'], ['B-09', 'Faster cold start', 'PR-07'],
    ['C-02', 'West capacity for suggestions', 'PR-04'], ['C-05', 'Streaming p95 under 300 ms', 'PR-02'], ['C-06', 'Weekly runtime upgrades', 'PR-09'], ['C-09', 'Alerts before throttling', 'PR-06']
  ];
  const CLUS = [
    ['PR-04', 'West serving headroom', 'duplicate'], ['PR-02', 'Streaming latency target', 'overlap'], ['PR-06', 'Quota visibility and alerts', 'overlap'],
    ['PR-09', 'Model version policy', 'conflict'], ['PR-07', 'Cold-start reduction', 'single'], ['PR-10', 'Failover drill evidence', 'single']
  ];
  const stage = $('#mergeStage');
  const chipEls = CHIPS.map(([id, t, pr]) => { const n = el('div', 'chip', `<b>${id}</b><span>${t}</span>`); n.dataset.c = id[0]; n.dataset.flipId = id; n.__pr = pr; $(`.mcol[data-col="${id[0]}"]`, stage).appendChild(n); return n; });
  const clusEls = CLUS.map(([id, name, kind]) => { const n = el('div', 'mclus' + (kind === 'conflict' ? ' is-conf' : ''), `<h4 class="mono"><span>${id}</span><em>${kind}</em></h4><p class="mname">${name}</p>`); n.__id = id; n.style.display = 'none'; stage.appendChild(n); return n; });
  let mergeMode = 'cust';
  function setMerge(mode) {
    if (mode === mergeMode) return; mergeMode = mode;
    const state = Flip.getState(chipEls);
    if (mode === 'req') {
      $$('.mcol', stage).forEach(c => (c.style.display = 'none'));
      clusEls.forEach(c => (c.style.display = ''));
      chipEls.forEach(n => clusEls.find(c => c.__id === n.__pr).appendChild(n));
      stage.classList.add('is-req');
    } else {
      clusEls.forEach(c => (c.style.display = 'none'));
      $$('.mcol', stage).forEach(c => (c.style.display = ''));
      chipEls.forEach(n => $(`.mcol[data-col="${n.dataset.c}"]`, stage).appendChild(n));
      stage.classList.remove('is-req');
    }
    if (RM) return;
    Flip.from(state, { duration: 0.9, ease: 'expo.inOut', stagger: 0.025, absolute: true, onComplete: () => ScrollTrigger.refresh() });
    const shells = mode === 'req' ? clusEls : $$('.mcol', stage);
    gsap.fromTo(shells, { opacity: 0 }, { opacity: 1, duration: 0.5, stagger: 0.05, delay: 0.3 });
  }
  const mergeSeg = radio($('#mergeSeg'), (v, user) => { if (user) stopDemo('s3'); setMerge(v); });
  onSeen(stage, () => runDemo('s3', [[1400, () => mergeSeg.set('req')]]));
  onSeen($('#tradeoffBar'), () => $('#tradeoffBar').classList.add('on'));

  /* ================= S4 PRIORITIZE (GSAP Flip) ================= */
  const REQS = [
    { id: 'PR-04', n: 'West serving headroom', who: 'A B C', imp: 10, rel: 7, eff: 5, str: 8, w: 12 },
    { id: 'PR-02', n: 'Streaming latency p95', who: 'A C', imp: 9, rel: 6, eff: 6, str: 9, w: 10 },
    { id: 'PR-06', n: 'Quota visibility and alerts', who: 'A B C', imp: 8, rel: 7, eff: 6, str: 7, w: 6 },
    { id: 'PR-09', n: 'Model version policy, split pools', who: 'B C', imp: 7, rel: 8, eff: 4, str: 7, w: 6 },
    { id: 'PR-01', n: 'Regional failover hardening', who: 'platform', imp: 6, rel: 10, eff: 5, str: 8, w: 9 },
    { id: 'PR-07', n: 'Cold-start reduction', who: 'B', imp: 7, rel: 5, eff: 8, str: 6, w: 8 },
    { id: 'PR-03', n: 'Utilization packing', who: 'platform', imp: 4, rel: 5, eff: 10, str: 7, w: 10 },
    { id: 'PR-10', n: 'Failover drill evidence', who: 'A', imp: 5, rel: 9, eff: 3, str: 5, w: 4 },
    { id: 'PR-05', n: 'Batch window scheduling', who: 'A', imp: 5, rel: 4, eff: 8, str: 5, w: 7 },
    { id: 'PR-08', n: 'Per-model cost report', who: 'B', imp: 4, rel: 3, eff: 7, str: 6, w: 5 }
  ];
  const LENS = {
    bal: { k: [0.4, 0.25, 0.15, 0.2], txt: 'Balanced: the three shared asks, failover hardening, the version-policy split and cold start commit. Utilization packing (PR-03) is first below the line.' },
    cust: { k: [0.7, 0.1, 0.1, 0.1], txt: 'Customer impact: every multi-customer ask commits, plus drill evidence for Atlas. Utilization packing drops to Next, so cost per request stays flat this half.' },
    rel: { k: [0.25, 0.55, 0.1, 0.1], txt: 'Reliability: failover hardening leads and drill evidence moves up. Every shared ask still commits; packing and the batch window wait.' },
    eff: { k: [0.25, 0.15, 0.5, 0.1], txt: 'Efficiency: packing, cold start and the batch window commit. Failover hardening and the version-policy split slip to Next. That is the risk to write down.' }
  };
  const prioList = $('#prioList');
  const rowEls = {}; REQS.forEach(r => {
    const li = el('li', 'prow', `<span class="prow__rk mono">1</span><span class="prow__t">${r.n}<small>${r.id} · ${r.who === 'platform' ? 'platform' : r.who.split(' ').map(x => CUST[x]).join(', ')}</small></span><span class="prow__bar"><s></s></span><span class="prow__w">${r.w} wk</span><span class="prow__tag">now</span>`);
    li.dataset.flipId = r.id; rowEls[r.id] = li; prioList.appendChild(li);
  });
  const capLine = el('li', 'capline', '<span>capacity line</span>'); capLine.dataset.flipId = 'cap'; capLine.setAttribute('aria-hidden', 'true');
  let lens = 'bal', cap = 60;
  function plan(l, capW) {
    const k = LENS[l].k;
    const scored = REQS.map(r => ({ ...r, s: Math.round((k[0] * r.imp + k[1] * r.rel + k[2] * r.eff + k[3] * r.str) * 100) / 100 }))
      .sort((a, b) => b.s - a.s || a.w - b.w);
    let sum = 0, cut = false, below = 0;
    scored.forEach(r => { if (!cut && sum + r.w <= capW) { sum += r.w; r.tier = 'now'; } else { cut = true; r.tier = below++ < 2 ? 'next' : 'later'; } });
    return { list: scored, used: sum };
  }
  function renderPrio(anim) {
    const state = anim && !RM ? Flip.getState([...Object.values(rowEls), capLine]) : null;
    const { list, used } = plan(lens, cap);
    const now = list.filter(r => r.tier === 'now');
    list.forEach((r, i) => {
      const li = rowEls[r.id]; prioList.appendChild(li);
      li.className = 'prow t-' + r.tier; $('.prow__rk', li).textContent = i + 1; $('.prow__tag', li).textContent = r.tier;
      $('.prow__bar s', li).style.transform = `scaleX(${r.s / 10})`;
      if (i === now.length - 1) prioList.appendChild(capLine);
    });
    if (!now.length) prioList.insertBefore(capLine, prioList.firstChild);
    ['now', 'next', 'later'].forEach(t => { const ul = $('#nnl' + t[0].toUpperCase() + t.slice(1)); ul.innerHTML = list.filter(r => r.tier === t).map(r => `<li>${r.id}</li>`).join(''); });
    // written tradeoff: the lens paragraph is written for 60 weeks; other capacities say what moved
    const base = plan(lens, 60).list.filter(r => r.tier === 'now').map(r => r.id), cur = now.map(r => r.id);
    const up = cur.filter(x => !base.includes(x)), down = base.filter(x => !cur.includes(x));
    const first = list.find(r => r.tier !== 'now');
    $('#tradeTxt').textContent = LENS[lens].txt;
    let dyn = `At <b>${cap} weeks</b>: ${now.length} commit now, using ${used} weeks, with ${cap - used} weeks of buffer for interrupts.`;
    if (first) dyn += ` First below the line: ${first.id} ${first.n.toLowerCase()} (${first.w} wk).`;
    if (cap !== 60 && (up.length || down.length)) dyn += ` Compared with 60 weeks: ${up.length ? up.join(', ') + ' moves up into Now' : ''}${up.length && down.length ? '; ' : ''}${down.length ? down.join(', ') + ' drops below the line' : ''}.`;
    $('#tradeDyn').innerHTML = dyn;
    if (state) Flip.from(state, { duration: 0.75, ease: 'expo.inOut', stagger: 0.015 });
    if (!RM && anim) gsap.fromTo('#tradeTxt', { opacity: 0.2 }, { opacity: 1, duration: 0.5 });
  }
  const capRange = $('#capRange');
  const setP = () => capRange.style.setProperty('--p', ((cap - 40) / 40) * 100 + '%');
  capRange.addEventListener('input', () => { stopDemo('s4'); cap = +capRange.value; $('#capVal').textContent = cap; setP(); renderPrio(true); });
  setP();
  const lensSeg = radio($('#lensSeg'), (v, user) => { if (user) stopDemo('s4'); lens = v; renderPrio(true); });
  renderPrio(false);
  onSeen(prioList, () => runDemo('s4', [[1800, () => lensSeg.set('cust')], [4400, () => lensSeg.set('rel')], [7000, () => lensSeg.set('eff')], [9800, () => lensSeg.set('bal')]]));

  /* ================= S5 TRACE CHAIN (Aceternity Animated Beam) ================= */
  const TRACE = {
    'PR-04': { asks: [['A-03', 'Atlas'], ['B-07', 'Beacon'], ['C-02', 'Cirrus']], req: 'West serving headroom',
      wi: [['WI-3107', 'Add West capacity block', 'Capacity Eng', 'wk 3', 'done'], ['WI-3112', 'Scheduler headroom alarms', 'Scheduler team', 'wk 4', 'prog'], ['WI-3120', 'Launch-size load test', 'Perf and SRE', 'wk 5', 'risk']],
      note: '<b>WI-3120 at risk:</b> the load-test environment needs a quota raise. Blocker escalated to the engineering PM; customer sign-off from Atlas, Beacon and Cirrus planned right after the week-5 test.' },
    'PR-02': { asks: [['A-01', 'Atlas'], ['C-05', 'Cirrus']], req: 'Streaming latency p95',
      wi: [['WI-3131', 'Token streaming path', 'Serving runtime', 'wk 7', 'prog'], ['WI-3135', 'p95 latency dashboard', 'Observability', 'wk 2', 'done']],
      note: 'On track. Atlas and Cirrus sign off together against one p95 target, measured on the dashboard the work item built.' },
    'PR-09': { asks: [['B-04', 'Beacon'], ['C-06', 'Cirrus']], req: 'Model version policy',
      wi: [['WI-3150', 'Pinned tier pool', 'Platform pools', 'wk 9', 'risk'], ['WI-3152', 'Rolling upgrade pipeline', 'Release eng', 'wk 8', 'prog'], ['WI-3158', 'Version policy one-pager', 'TPM', 'wk 1', 'done']],
      note: '<b>WI-3150 waits on the executive decision</b> in step 6. Both build items are sized so they start the day the decision lands.' }
  };
  const ST = { done: 'done', prog: 'in progress', risk: 'at risk' };
  const chainSvg = $('#chainSvg'), chainCols = $('#chainCols');
  let curTrace = 'PR-04', pulseTweens = [];
  function renderTrace(id, anim) {
    const T = TRACE[id], col = k => $(`[data-c="${k}"]`, chainCols);
    col('asks').innerHTML = T.asks.map(([a, c]) => `<div class="node"><b>${a}</b>${c}</div>`).join('');
    col('req').innerHTML = `<div class="node node--req"><b>${id}</b>${T.req}</div>`;
    col('wi').innerHTML = T.wi.map(w => `<div class="node"><b>${w[0]}</b>${w[1]}</div>`).join('');
    col('own').innerHTML = T.wi.map(w => `<div class="node"><b>owner</b>${w[2]}</div>`).join('');
    col('st').innerHTML = T.wi.map(w => `<div class="node"><b>${w[3]}</b><span class="st st--${w[4]}">${ST[w[4]]}</span></div>`).join('');
    $('#chainNote').innerHTML = T.note;
    if (anim && !RM) gsap.from($$('.node', chainCols), { opacity: 0, y: 10, duration: 0.45, stagger: 0.03 });
    requestAnimationFrame(drawChain);
  }
  function drawChain() {
    if (!chainSvg || getComputedStyle(chainSvg).display === 'none') return;
    pulseTweens.forEach(t => t.kill()); pulseTweens = [];
    chainSvg.innerHTML = '';
    const box = chainSvg.getBoundingClientRect(); if (!box.width) return;
    const nodes = k => $$(`[data-c="${k}"] .node`, chainCols);
    const pt = (n, side) => { const r = n.getBoundingClientRect(); return [side === 'r' ? r.right - box.left : r.left - box.left, r.top - box.top + r.height / 2]; };
    const link = (a, b, delay) => {
      const [x1, y1] = pt(a, 'r'), [x2, y2] = pt(b, 'l'), mx = (x1 + x2) / 2;
      const d = `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`;
      svg('path', { d, class: 'link-path' }, chainSvg);
      if (RM) return;
      const p = svg('path', { d, class: 'link-pulse' }, chainSvg), L = p.getTotalLength();
      p.style.strokeDasharray = `18 ${L}`; p.style.strokeDashoffset = 18;
      pulseTweens.push(gsap.fromTo(p, { strokeDashoffset: 18 }, { strokeDashoffset: -L, duration: 1.6, ease: 'none', repeat: -1, delay, repeatDelay: 1.2 }));
    };
    const A = nodes('asks'), R = nodes('req')[0], W = nodes('wi'), O = nodes('own'), S = nodes('st');
    A.forEach((a, i) => link(a, R, i * 0.15));
    W.forEach((w, i) => { link(R, w, 0.6 + i * 0.1); link(w, O[i], 1.1 + i * 0.1); link(O[i], S[i], 1.6 + i * 0.1); });
  }
  radio($('#traceSeg'), (v, user) => { curTrace = v; renderTrace(v, true); });
  renderTrace('PR-04', false);

  // saved query typed in (illustrative, ADO-style)
  const Q = [['k', '-- illustrative, ADO-style saved query'], ['', '\n'], ['k', 'SELECT'], ['', ' id, customer, rank\n'], ['k', 'FROM'], ['', ' asks\n'], ['k', 'WHERE'], ['', ' state = '], ['s', "'Submitted'"], ['', '\n  '], ['k', 'AND'], ['', ' ( acceptance_criteria '], ['k', 'IS EMPTY'], ['', '\n     '], ['k', 'OR'], ['', ' business_case '], ['k', 'IS EMPTY'], ['', '\n     '], ['k', 'OR'], ['', ' rank '], ['k', 'IN'], ['', ' duplicate_ranks )\n'], ['s', '→ return with note template']];
  function typeQuery() {
    const pre = $('#qText'); pre.innerHTML = '';
    const full = Q.map(([c, t]) => (c ? `<span class="${c}">${t}</span>` : t)).join('');
    if (RM) { pre.innerHTML = full; return; }
    let qi = 0, ci = 0;
    const spans = Q.map(([c]) => { const s = document.createElement('span'); if (c) s.className = c; pre.appendChild(s); return s; });
    const iv = setInterval(() => {
      if (qi >= Q.length) { clearInterval(iv); return; }
      const txt = Q[qi][1]; ci += 3; spans[qi].textContent = txt.slice(0, ci);
      if (ci >= txt.length) { qi++; ci = 0; }
    }, 22);
  }
  onSeen($('#qText'), typeQuery);
  // committed vs delivered bars (8 sprints)
  const COMMIT = [10, 9, 11, 10, 10, 9, 10, 10], SAY = [64, 68, 71, 76, 80, 84, 87, 89];
  const sd = $('#sdBars');
  COMMIT.forEach((c, i) => { const g = el('div', 'bp', `<s style="height:${c * 9}%"></s><s style="height:${c * 9 * SAY[i] / 100}%"></s>`); sd.appendChild(g); });
  onSeen(sd, () => { if (!RM) gsap.from($$('s', sd), { scaleY: 0, duration: 0.8, stagger: 0.04, ease: 'expo.out' }); });
  $$('#sugList .chip-btn').forEach(b => b.addEventListener('click', () => { b.classList.add('is-done'); b.textContent = b.classList.contains('chip-btn--no') ? 'Kept apart' : 'Merged'; }));
  // predictability chart: manual vs automation first
  const PRED = {
    before: { say: [64, 63, 66, 62, 65, 64, 61, 63], rw: [22, 23, 21, 24, 22, 23, 22, 24], h: '13 h' },
    after: { say: SAY, rw: [22, 19, 17, 14, 12, 10, 9, 8], h: '2 h' }
  };
  const pc = $('#predChart'), PX = i => 40 + i * 70, PY = v => 196 - v * 1.8;
  const pathOf = arr => arr.map((v, i) => (i ? 'L' : 'M') + PX(i) + ',' + PY(v)).join(' ');
  [0, 25, 50, 75, 100].forEach(v => { svg('line', { x1: 40, x2: 530, y1: PY(v), y2: PY(v), class: 'ax' }, pc); svg('text', { x: 4, y: PY(v) + 3, class: 'lbl' }, pc).textContent = v + '%'; });
  for (let i = 0; i < 8; i++) svg('text', { x: PX(i) - 8, y: 214, class: 'lbl' }, pc).textContent = 'S' + (i + 1);
  const area = svg('path', { class: 'area', d: pathOf(PRED.after.say) + ` L${PX(7)},${PY(0)} L${PX(0)},${PY(0)} Z` }, pc);
  const lnSay = svg('path', { class: 'ln-say', d: pathOf(PRED.after.say) }, pc);
  const lnRw = svg('path', { class: 'ln-rw', d: pathOf(PRED.after.rw) }, pc);
  const lab1 = svg('text', { x: PX(7) - 90, y: PY(89) - 10, class: 'lbl' }, pc); lab1.textContent = 'say/do';
  const lab2 = svg('text', { x: PX(7) - 70, y: PY(8) - 10, class: 'lbl' }, pc); lab2.textContent = 'rework';
  function setPred(m, anim) {
    const P = PRED[m];
    const dS = pathOf(P.say), dR = pathOf(P.rw), dA = dS + ` L${PX(7)},${PY(0)} L${PX(0)},${PY(0)} Z`;
    if (anim && !RM) { gsap.to(lnSay, { attr: { d: dS }, duration: 0.9, ease: 'expo.inOut' }); gsap.to(lnRw, { attr: { d: dR }, duration: 0.9, ease: 'expo.inOut' }); gsap.to(area, { attr: { d: dA }, duration: 0.9, ease: 'expo.inOut' }); gsap.to(lab1, { attr: { y: PY(P.say[7]) - 10 }, duration: 0.9 }); gsap.to(lab2, { attr: { y: PY(P.rw[7]) - 10 }, duration: 0.9 }); }
    else { lnSay.setAttribute('d', dS); lnRw.setAttribute('d', dR); area.setAttribute('d', dA); }
    $('#pSay').textContent = P.say[7] + '%'; $('#pRework').textContent = P.rw[7] + '%'; $('#pHours').textContent = P.h;
  }
  const autoSeg = radio($('#autoSeg'), (v, user) => { if (user) stopDemo('s5'); setPred(v, true); });
  onSeen(pc, () => {
    if (RM) return;
    [lnSay, lnRw].forEach(p => { const L = p.getTotalLength(); gsap.fromTo(p, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', onComplete: () => { p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; } }); });
    runDemo('s5', [[2600, () => autoSeg.set('before')], [5200, () => autoSeg.set('after')]]);
  });
  onSeen($('#chainCols'), () => drawChain());

  /* ================= S6 EXECUTIVE REVIEW ================= */
  const flip = $('#flip'), front = $('.flip__front'), back = $('.flip__back');
  function setFlip(toBack, user) {
    flip.classList.toggle('is-back', toBack);
    $('#flipBtn').setAttribute('aria-pressed', toBack);
    front.setAttribute('aria-hidden', toBack); back.setAttribute('aria-hidden', !toBack);
    if (toBack && !back.__counted) { back.__counted = true; $$('[data-count]', back).forEach((n, i) => setTimeout(() => countUp(n, 1.4), RM ? 0 : 300 + i * 70)); }
    if (user) (toBack ? $('#flipBack') : $('#flipBtn')).focus({ preventScroll: true });
  }
  $('#flipBtn').addEventListener('click', () => { stopDemo('s6'); setFlip(true, true); });
  $('#flipBack').addEventListener('click', () => { stopDemo('s6'); setFlip(false, true); });
  function stampIt() {
    const s = $('#stamp'); s.classList.add('on');
    if (!RM) gsap.fromTo(s, { scale: 2.6, rotate: -22, opacity: 0 }, { scale: 1, rotate: -9, opacity: 0.9, duration: 0.5, ease: 'expo.in', onComplete: () => gsap.fromTo(front, { x: -3 }, { x: 0, duration: 0.4, ease: 'elastic.out(1,0.3)' }) });
  }
  onSeen(front, () => {
    $('#outlook').classList.add('on');
    runDemo('s6', [[1300, stampIt], [5200, () => { const r = flip.getBoundingClientRect(); if (r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.3) { setFlip(true); demos.s6 && demos.s6.push(setTimeout(() => setFlip(false), 4200)); } }]]);
    if (RM) stampIt();
  });
})();
