/* ==========================================================================
   ZION FILMS · WEBSITE · motion
   GSAP 3.13 (ScrollTrigger, SplitText) + Lenis smooth scroll.
   Rules: transforms, opacity and clip-path only; everything respects
   prefers-reduced-motion; the page reads fully without this file.
   ========================================================================== */
(function () {
  var d = document, root = d.documentElement;
  if (!window.gsap || !window.ScrollTrigger) { root.classList.remove('motion'); root.classList.add('loaded'); return; }
  gsap.registerPlugin(ScrollTrigger, SplitText);

  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var EXPO = 'expo.out', FILM = 'power3.inOut';

  /* ---------- Smooth scroll ---------- */
  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, touchMultiplier: 1.4 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  function scrollToTarget(target) {
    if (lenis) lenis.scrollTo(target, { duration: 1.6, easing: function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; } });
    else if (target === 0) scrollTo(0, 0); else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href'); var t = id === '#top' ? 0 : $(id);
      if (t === null) return;
      e.preventDefault(); closeMenu(); scrollToTarget(t);
    });
  });

  /* ---------- Nav: theme follows the section under it; hides on the way down ---------- */
  var nav = $('.nav'), menuOpen = false, heroDark = false;
  function setNavTheme(t) { if (!menuOpen) nav.dataset.theme = t; }
  $$('[data-nav]').forEach(function (sec) {
    ScrollTrigger.create({ trigger: sec, start: 'top ' + 38, end: 'bottom ' + 38,
      onToggle: function (s) { if (s.isActive) setNavTheme(sec.classList.contains('hero') && heroDark ? 'dark' : sec.dataset.nav); } });
  });
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (s) {
    var y = s.scroll();
    nav.classList.toggle('is-scrolled', y > 40 && !nav.classList.contains('on-film'));
    nav.classList.toggle('is-hidden', s.direction === 1 && y > 420 && !menuOpen);
  } });
  // active link
  $$('.nav__links a').forEach(function (a) {
    var sec = $(a.getAttribute('href')); if (!sec) return;
    ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', onToggle: function (s) { a.classList.toggle('is-active', s.isActive); } });
  });

  /* ---------- Mobile menu ---------- */
  var menu = $('.menu'), burger = $('.burger');
  var menuTl = gsap.timeline({ paused: true })
    .set(menu, { visibility: 'visible' })
    .fromTo(menu, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .9, ease: FILM })
    .from('.menu__links a', { yPercent: 60, opacity: 0, duration: .9, ease: EXPO, stagger: .05 }, .35)
    .from('.menu__foot', { opacity: 0, duration: .6 }, .6);
  function openMenu() { menuOpen = true; root.classList.add('menu-open'); burger.setAttribute('aria-expanded', 'true'); menu.setAttribute('aria-hidden', 'false'); nav.dataset.theme = 'dark'; nav.classList.remove('is-hidden'); lenis && lenis.stop(); menuTl.timeScale(1).play(); }
  function closeMenu() { if (!menuOpen) return; menuOpen = false; root.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-hidden', 'true'); lenis && lenis.start(); menuTl.timeScale(1.6).reverse(); ScrollTrigger.refresh(); }
  burger.addEventListener('click', function () { menuOpen ? closeMenu() : openMenu(); });

  /* ---------- Language ---------- */
  $('.lang').addEventListener('click', function () {
    root.classList.toggle('is-ta'); root.lang = root.classList.contains('is-ta') ? 'ta' : 'en';
    ScrollTrigger.refresh();
  });

  /* ---------- Trailer modal ---------- */
  var modal = $('.modal'), frame = $('.modal__frame'), lastFocus = null;
  function openTrailer(id) {
    lastFocus = d.activeElement;
    frame.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&modestbranding=1" title="With Love trailer" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    modal.hidden = false; lenis && lenis.stop();
    gsap.fromTo(modal, { clipPath: 'inset(50% 0% 50% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: reduce ? 0 : .9, ease: FILM });
    gsap.fromTo(frame, { scale: .92, opacity: 0 }, { scale: 1, opacity: 1, duration: reduce ? 0 : 1, ease: EXPO, delay: reduce ? 0 : .35 });
    $('.modal__close').focus();
  }
  function closeTrailer() {
    gsap.to(modal, { clipPath: 'inset(50% 0% 50% 0%)', duration: reduce ? 0 : .7, ease: FILM, onComplete: function () { modal.hidden = true; frame.innerHTML = ''; lenis && lenis.start(); lastFocus && lastFocus.focus(); } });
  }
  d.addEventListener('click', function (e) {
    var t = e.target.closest('[data-trailer]');
    if (t) { e.preventDefault(); e.stopPropagation(); openTrailer(t.dataset.trailer); }
  });
  $('.modal__close').addEventListener('click', closeTrailer);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeTrailer(); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (!modal.hidden) closeTrailer(); else closeMenu(); } });

  /* ---------- Cursor + magnetic buttons (mouse only) ---------- */
  if (fine && !reduce) {
    root.classList.add('has-cursor');
    var cur = $('.cursor'), label = $('.cursor__label');
    var cx = gsap.quickTo(cur, 'x', { duration: .45, ease: 'power3' }), cy = gsap.quickTo(cur, 'y', { duration: .45, ease: 'power3' });
    addEventListener('pointermove', function (e) { cx(e.clientX); cy(e.clientY); }, { passive: true });
    d.addEventListener('pointerover', function (e) {
      var l = e.target.closest('[data-cursor]'), a = e.target.closest('a,button');
      if (l) { label.textContent = l.dataset.cursor; cur.classList.add('is-label'); cur.classList.remove('is-link'); }
      else { cur.classList.remove('is-label'); cur.classList.toggle('is-link', !!a); }
    });
    d.addEventListener('pointerleave', function () { cur.classList.add('is-hidden'); });
    d.addEventListener('pointerenter', function () { cur.classList.remove('is-hidden'); });

    $$('[data-magnetic]').forEach(function (el) {
      var mx = gsap.quickTo(el, 'x', { duration: .6, ease: 'power3' }), my = gsap.quickTo(el, 'y', { duration: .6, ease: 'power3' });
      el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * .28); my((e.clientY - r.top - r.height / 2) * .38); });
      el.addEventListener('pointerleave', function () { gsap.to(el, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1,.4)' }); });
    });
  }

  /* ---------- Road: data + interaction (works with or without motion) ---------- */
  var FILMS = [
    { live: 6, now: 'Streaming', next: 'Out now. Watch it on Netflix.' },
    { live: 1, now: 'Final stages', next: 'Next stop: the first look.' }
  ];
  var stops = $$('.stop'), fill = $('.road__line i'), tabs = $$('.tabs [role=tab]'), pill = $('.tabs__pill');
  var roadShown = reduce;
  function placePill(btn) { pill.style.left = btn.offsetLeft + 'px'; pill.style.width = btn.offsetWidth + 'px'; }
  function setFilm(i, animate) {
    var f = FILMS[i];
    tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
    placePill(tabs[i]);
    $('.road__now').textContent = f.now; $('.road__next').textContent = f.next;
    stops.forEach(function (s, k) { s.classList.toggle('is-done', k < f.live); s.classList.toggle('is-now', k === f.live); s.classList.toggle('is-next', k === f.live + 1); });
    var p = f.live / (stops.length - 1);
    if (animate && !reduce) gsap.to(fill.parentNode, { '--p': p, duration: 1.4, ease: FILM });
    else fill.parentNode.style.setProperty('--p', p);
    if (animate && !reduce) gsap.fromTo(stops[f.live].querySelector('i'), { scale: .4 }, { scale: 1.15, duration: .9, ease: 'back.out(3)', delay: .9, clearProps: 'scale' });
  }
  tabs.forEach(function (t, k) { t.addEventListener('click', function () { setFilm(k, roadShown); }); });
  addEventListener('resize', function () { placePill($('.tabs [aria-selected=true]')); });
  setFilm(0, false);

  /* ---------- Everything below is motion only ---------- */
  if (reduce) { root.classList.remove('motion'); root.classList.add('loaded'); d.fonts.ready.then(function () { placePill(tabs[0]); }); return; }

  var heroIntro;
  d.fonts.ready.then(function () {
    placePill(tabs[0]);
    buildHero(); window.zionReady = true;
    buildReveals();
    buildSlate();
    buildRoad();
    buildStudio();
    buildFooter();
    runLoader();
    ScrollTrigger.refresh();
  });

  /* Curtain: the mark draws left to right like the road, then the curtain lifts */
  function runLoader() {
    var loader = $('.loader');
    var tl = gsap.timeline({ onComplete: function () { loader.remove(); root.classList.add('loaded'); lenis && lenis.start(); } });
    tl.fromTo('.loader__mark', { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: FILM })
      .fromTo('.loader__word', { clipPath: 'inset(0% 0% 100% 0%)', y: 16 }, { clipPath: 'inset(0% 0% 0% 0%)', y: 0, duration: .9, ease: EXPO }, .55)
      .to('.loader__bar i', { scaleX: 1, duration: 1.5, ease: FILM }, 0)
      .to('.loader__logo', { y: -30, opacity: 0, duration: .6, ease: 'power2.in' }, '+=.15')
      .to('.loader__bar', { opacity: 0, duration: .3 }, '<')
      .to(loader, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.05, ease: 'expo.inOut' }, '-=.2')
      .add(function () { heroIntro.play(); }, '-=.6');
  }

  /* 1 · Hero: the headline rises; on scroll the lights go down and the card becomes the screen.
     One picture (the key art, 1280 x 720) sits behind a clip window. Two things move, nothing else:
     the window (card -> screen) and the picture (start view -> end view). Both views are worked out
     from the measured boxes, so the leads are framed properly at every screen size:
       card   = the leads, head to hip, from the text-free part of the art (CLEAN)
       screen = the whole poster on landscape screens, the leads again on portrait ones. */
  // Safety net: if a headline line is wider than its column, scale the headline down to fit
  function fitHero() {
    var t = $('.hero__title'); if (!t) return;
    t.style.fontSize = '';
    var avail = t.parentNode.clientWidth, w = 0;
    $$('.ln > span', t).forEach(function (s) { w = Math.max(w, s.scrollWidth); });
    if (w > avail) t.style.fontSize = (parseFloat(getComputedStyle(t).fontSize) * avail / w * .98) + 'px';
  }

  function buildHero() {
    var hero = $('.hero'), slot = $('.hero__slot'), fr = $('.hero__frame');
    fitHero(); ScrollTrigger.addEventListener('refreshInit', fitHero);
    if (!fr) {                                             // type-only hero: no picture, just the lines
      heroIntro = gsap.timeline({ paused: true })
        .from('.hero__title .ln > span', { yPercent: 118, duration: 1.5, ease: EXPO, stagger: .16 })
        .from('.hero [data-intro]', { y: 26, opacity: 0, duration: 1.2, ease: EXPO, stagger: .09 }, .3)
        .from(nav, { opacity: 0, duration: 1.2, ease: 'power2.out' }, .3);
      return;
    }
    var img = $('img', fr), cap = $('.hero__cap'), stage = $('.hero__stage');
    var NW = 1280, NH = 720;
    var CLEAN = { x0: 135, x1: 684, y0: 6, y1: 400, fx: 462, fy: 198 };   // art without lettering; fx/fy = between the two faces
    var g = null, dirty = true, win = { t: 0, r: 0, b: 0, l: 0 };

    function view(a) {                                     // largest clean view with aspect a (w / h), centred on the faces
      var h = Math.min(CLEAN.y1 - CLEAN.y0, (CLEAN.x1 - CLEAN.x0) / a), w = h * a;
      return { x: Math.min(Math.max(CLEAN.fx - w / 2, CLEAN.x0), CLEAN.x1 - w), y: Math.min(Math.max(CLEAN.fy - h / 2, CLEAN.y0), CLEAN.y1 - h), w: w, h: h };
    }
    // The window is tweened as four numbers and written here: browsers shorten inset() strings, which breaks string tweens
    function paint() { fr.style.clipPath = 'inset(' + win.t.toFixed(2) + 'px ' + win.r.toFixed(2) + 'px ' + win.b.toFixed(2) + 'px ' + win.l.toFixed(2) + 'px)'; }
    function layout() {
      var hb = hero.getBoundingClientRect(), sb = slot.getBoundingClientRect(), W = hero.clientWidth, H = hero.clientHeight;
      var card = { x: sb.left - hb.left, y: sb.top - hb.top, w: sb.width, h: sb.height };
      var gut = parseFloat(getComputedStyle($('.hero__inner')).paddingLeft) || 16, navH = nav.offsetHeight, pad = Math.max(12, Math.min(32, H * .03)), gap = Math.max(16, Math.min(28, H * .028));
      var wide = W / H >= 1.2, a = wide ? NW / NH : 4 / 5;
      var w = Math.min(W - 2 * gut, 1440), h = 0, capH = 0;
      for (var i = 0; i < 3; i++) {                        // the caption is as wide as the screen, so its height depends on it
        cap.style.width = Math.round(w) + 'px'; capH = cap.offsetHeight;
        h = Math.min(w / a, H - navH - 2 * pad - gap - capH); w = h * a;
      }
      w = Math.round(w); h = Math.round(h); cap.style.width = w + 'px'; capH = cap.offsetHeight;
      var scr = { x: Math.round((W - w) / 2), y: Math.round(navH + (H - navH - (h + gap + capH)) / 2), w: w, h: h };
      cap.style.left = scr.x + 'px'; cap.style.top = (scr.y + h + gap) + 'px';
      hero.classList.toggle('is-wide', wide);

      var v0 = view(card.w / card.h), v1 = wide ? { x: 0, y: 0, w: NW, h: NH } : view(a);
      var k0 = card.w / v0.w, k1 = scr.w / v1.w, kb = Math.max(k0, k1);
      img.style.width = (NW * kb).toFixed(1) + 'px'; img.style.height = (NH * kb).toFixed(1) + 'px';
      g = { t0: card.y, r0: W - card.x - card.w, b0: H - card.y - card.h, l0: card.x,
            t1: scr.y, r1: W - scr.x - scr.w, b1: H - scr.y - scr.h, l1: scr.x,
            x0: card.x - v0.x * k0, y0: card.y - v0.y * k0, s0: k0 / kb,
            x1: scr.x - v1.x * k1, y1: scr.y - v1.y * k1, s1: k1 / kb };
    }
    function G(k) { return function () { if (dirty) { layout(); dirty = false; } return g[k]; }; }
    ScrollTrigger.addEventListener('refreshInit', function () { dirty = true; });

    heroIntro = gsap.timeline({ paused: true })
      .from('.hero__title .ln > span', { yPercent: 118, duration: 1.5, ease: EXPO, stagger: .11 })
      .from('.hero [data-intro]', { y: 26, opacity: 0, duration: 1.2, ease: EXPO, stagger: .09 }, .15)
      .from(fr, { y: 48, opacity: 0, duration: 1.5, ease: EXPO }, .3)
      .from(nav, { opacity: 0, duration: 1.2, ease: 'power2.out' }, .3);

    var MOVE = 'power2.inOut';
    var tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: paint, scrollTrigger: { trigger: hero, start: 'top top', end: '+=130%', pin: true, scrub: 1, invalidateOnRefresh: true, onRefresh: function () { requestAnimationFrame(paint); },
      onUpdate: function (s) {
        var dark = s.progress > .3; if (dark !== heroDark) { heroDark = dark; nav.classList.toggle('on-film', dark); if (s.isActive) setNavTheme(dark ? 'dark' : 'light'); }
      } } });
    tl.fromTo(win, { t: G('t0'), r: G('r0'), b: G('b0'), l: G('l0') }, { t: G('t1'), r: G('r1'), b: G('b1'), l: G('l1'), ease: MOVE, duration: .8 }, 0)
      .fromTo(img, { x: G('x0'), y: G('y0'), scale: G('s0') }, { x: G('x1'), y: G('y1'), scale: G('s1'), ease: MOVE, duration: .8 }, 0)
      .to('.hero__head', { y: -56, autoAlpha: 0, duration: .26 }, 0)
      .fromTo(stage, { opacity: 0 }, { opacity: 1, duration: .4 }, .1)
      .fromTo(cap.children, { y: 28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, ease: 'power2.out', duration: .2, stagger: .05 }, .7)
      .to({}, { duration: .05 });
    paint();
  }

  /* Line-by-line reveals for headings, soft rises for the rest */
  function buildReveals() {
    $$('[data-split]').forEach(function (el) {
      SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'line', autoSplit: true, onSplit: function (self) {
        return gsap.from(self.lines, { yPercent: 115, duration: 1.4, ease: EXPO, stagger: .1, scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
      } });
    });
    gsap.set('[data-fade]', { y: 30, opacity: 0 });
    ScrollTrigger.batch('[data-fade]', { start: 'top 90%', once: true, onEnter: function (b) { gsap.to(b, { y: 0, opacity: 1, duration: 1.2, ease: EXPO, stagger: .08, overwrite: true }); } });

    // Statement lines: each word lights up as you read
    $$('[data-words]').forEach(function (words) {
      SplitText.create(words, { type: 'words', wordsClass: 'word', autoSplit: true, onSplit: function (self) {
        return gsap.fromTo(self.words, { opacity: .14 }, { opacity: 1, ease: 'none', stagger: .1, scrollTrigger: { trigger: words, start: 'top 82%', end: 'bottom 55%', scrub: true } });
      } });
    });
  }

  /* 3 · Slate: a horizontal reel on desktop. Pictures never slide inside their frames
     (that is what cut faces off); they only settle from a slight zoom, anchored on the faces. */
  function buildSlate() {
    var mm = gsap.matchMedia();
    var reel = ($('.slate').getAttribute('data-layout') || 'reel') === 'reel';   // other layouts stay stacked at every size
    mm.add(reel ? '(min-width: 1100px) and (min-height: 640px)' : 'not all', function () {
      var slate = $('.slate'), track = $('.slate__track'), bar = $('.slate__bar i'), now = $('.slate__now');
      slate.classList.add('is-h');
      var dist = function () { return Math.max(0, track.scrollWidth - innerWidth); };
      var tween = gsap.to(track, { x: function () { return -dist(); }, ease: 'none',
        scrollTrigger: { trigger: slate, start: 'top top', end: function () { return '+=' + Math.max(1, dist() * 1.1); }, pin: true, scrub: 1, invalidateOnRefresh: true,
          onUpdate: function (s) { gsap.set(bar, { scaleX: s.progress }); now.textContent = '0' + Math.min(3, 1 + Math.floor(s.progress * 2.999)); } } });
      $$('.film__media img').forEach(function (img) {
        gsap.fromTo(img, { scale: 1.1 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: img.parentNode, containerAnimation: tween, start: 'left right', end: 'left 35%', scrub: true } });
      });
      $$('.film').forEach(function (f, i) {
        if (!i) return;
        gsap.from(f.querySelectorAll('.film__body > *, .next > span'), { x: 80, opacity: 0, ease: EXPO, duration: 1.2, stagger: .06,
          scrollTrigger: { trigger: f, containerAnimation: tween, start: 'left 78%', toggleActions: 'play none none reverse' } });
      });
      return function () { slate.classList.remove('is-h'); };
    });
    mm.add(reel ? '(max-width: 1099px), (max-height: 639px)' : 'all', function () {
      $$('.film').forEach(function (f) {
        gsap.from(f.children, { y: 50, opacity: 0, duration: 1.2, ease: EXPO, stagger: .1, scrollTrigger: { trigger: f, start: 'top 85%', once: true } });
      });
      $$('.film__media img').forEach(function (img) {
        gsap.fromTo(img, { scale: 1.1 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: img.parentNode, start: 'top bottom', end: 'top 30%', scrub: true } });
      });
    });
  }

  /* 4 · Road: the line draws to where the film is today */
  function buildRoad() {
    var line = fill.parentNode;
    line.style.setProperty('--p', 0);
    gsap.set(stops, { opacity: 0, y: 24 });
    ScrollTrigger.create({ trigger: '.road__track', start: 'top 80%', once: true, onEnter: function () {
      gsap.to(stops, { opacity: 1, y: 0, duration: 1, ease: EXPO, stagger: .07 });
      gsap.to(line, { '--p': FILMS[+$('.tabs [aria-selected=true]').dataset.film].live / (stops.length - 1), duration: 2, ease: FILM, delay: .3, onComplete: function () { roadShown = true; } });
    } });
  }

  /* 5 · Studio: hairlines draw in, the glow drifts, names glide (faster when you scroll) */
  function buildStudio() {
    $$('.belief').forEach(function (b) {
      gsap.from(b, { opacity: 0, y: 40, duration: 1.2, ease: EXPO, scrollTrigger: { trigger: b, start: 'top 85%', once: true } });
    });
    gsap.fromTo('.studio__glow', { yPercent: -10, xPercent: 10 }, { yPercent: 20, xPercent: -10, ease: 'none', scrollTrigger: { trigger: '.studio', start: 'top bottom', end: 'bottom top', scrub: true } });

    var inner = $('.marquee__inner');
    inner.innerHTML += inner.innerHTML; // two copies, loop at -50%
    var x = 0, dir = 1, visible = false;
    ScrollTrigger.create({ trigger: '.marquee', start: 'top bottom', end: 'bottom top', onToggle: function (s) { visible = s.isActive; } });
    gsap.ticker.add(function (t, dt) {
      if (!visible) return;
      var v = lenis ? lenis.velocity : 0; if (lenis && lenis.direction) dir = lenis.direction;
      x -= (0.012 + Math.min(Math.abs(v) * 0.0035, 0.12)) * dir * (dt / 16.7);
      if (x <= -50) x += 50; if (x > 0) x -= 50;
      inner.style.transform = 'translate3d(' + x + '%,0,0)';
    });

    // People: the portrait wipes in from the left and settles
    var photo = $('.founder__photo');
    if (photo) {
      var st = { trigger: photo, start: 'top 82%', once: true };
      gsap.fromTo(photo, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: FILM, scrollTrigger: st });
      gsap.fromTo(photo.querySelector('img'), { scale: 1.14 }, { scale: 1, duration: 2, ease: EXPO, scrollTrigger: st });
    }

    gsap.fromTo('.voices__mark', { yPercent: 10 }, { yPercent: -10, ease: 'none', scrollTrigger: { trigger: '.voices', start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  /* 7 · Footer: the wordmark rises out of the page */
  function buildFooter() {
    gsap.fromTo('.foot__word svg', { yPercent: 70 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.foot__word', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  }
})();
