/* ==========================================================================
   ZION FILMS · CONCEPT 01 · PREMIERE
   Signature motion only: (1) the strip of stills pins and slides sideways as you
   scroll down on wide screens; (2) the hero still drifts slowly as it leaves.
   Phones, reduced motion and no-script keep the CSS default: a native sideways
   scroll with snap. Transforms only.
   ========================================================================== */
Z.ready(function (gsap, ScrollTrigger) {
  var d = document, mm = gsap.matchMedia();

  /* 1. The strip */
  var reel = d.querySelector('.c01 .reel');
  if (reel) {
    var stage = reel.querySelector('.reel__stage'), rail = reel.querySelector('.reel__rail'),
        view = reel.querySelector('.reel__view'), bar = reel.querySelector('.reel__bar i');
    mm.add('(min-width: 900px) and (min-height: 560px)', function () {
      view.scrollLeft = 0;
      reel.classList.add('is-pinned');
      var dist = function () { return Math.max(0, rail.offsetWidth - stage.clientWidth); };
      var tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: reel, pin: stage, start: 'top top', end: function () { return '+=' + dist(); },
          scrub: true, anticipatePin: 1, invalidateOnRefresh: true,
          refreshPriority: 1          /* measured before the reveals further down, so they wait for the pin */
        }
      });
      tl.to(rail, { x: function () { return -dist(); } }, 0);
      if (bar) tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1 }, 0);
      return function () { reel.classList.remove('is-pinned'); };
    });
  }

  /* 2. The hero still: a slow drift on the way out (only while it is full-bleed) */
  var hero = d.querySelector('.c01 .hero'), media = hero && hero.querySelector('.hero__media');
  if (media) {
    mm.add('(min-aspect-ratio: 401/300)', function () {
      gsap.to(media, { yPercent: 12, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    });
  }
});
