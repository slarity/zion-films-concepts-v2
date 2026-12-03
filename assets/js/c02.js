/* ZION FILMS · Concept 02 · Gallery
   Signature: the hero picture tile starts at 86% and grows to the full width of the page
   as you scroll into it; the picture inside settles at the same time.
   Without JavaScript (or with reduced motion) the tile simply sits at full width. */
Z.ready(function (gsap) {
  var stage = document.querySelector('.c02 .hero__stage'), tile = stage && stage.querySelector('.hero__tile');
  if (!tile) return;
  var img = tile.querySelector('img');
  /* the growth ends when the bottom edge of the tile reaches the bottom of the screen */
  function end() { return Math.max(160, Math.round(stage.getBoundingClientRect().bottom + window.pageYOffset - window.innerHeight)); }
  var tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { start: 0, end: end, scrub: true } });
  tl.fromTo(tile, { scale: .86 }, { scale: 1 }, 0);
  if (img) tl.fromTo(img, { scale: 1.08 }, { scale: 1 }, 0);
});
