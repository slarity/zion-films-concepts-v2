/* ==========================================================================
   ZION FILMS · CONCEPT 06 · THE ROAD
   Signature motion only: the road draws itself as you scroll (scaleY from the top),
   a marker rides its tip, each stop lights up as the line reaches it, and each
   film's own journey unfolds stop by stop. Transforms and opacity only.
   Without this file (or with reduced motion) the road is fully drawn and every stop is lit.
   ========================================================================== */
Z.ready(function (gsap, ScrollTrigger) {
  var d = document, road = d.querySelector('.c06 .road');
  if (!road) return;
  var $$ = function (s) { return Array.prototype.slice.call(road.querySelectorAll(s)); };
  var line = road.querySelector('.road__line'), ink = road.querySelector('.road__ink'),
      draw = road.querySelector('.road__draw'), tip = road.querySelector('.road__tip');
  var AT = '58%';                                 /* the height on screen where the tip of the line travels */

  d.body.classList.add('is-live');                /* stops now start hollow and wait for the line */

  /* the line and its marker follow the scroll */
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: line, start: 'top ' + AT, end: 'bottom ' + AT, scrub: true, invalidateOnRefresh: true } })
    .fromTo(draw, { scaleY: 0 }, { scaleY: 1 }, 0)
    .fromTo(tip, { y: 0 }, { y: function () { return line.offsetHeight; } }, 0);

  /* each stop lights up when the tip reaches its dot, and goes quiet again on the way back up */
  $$('.stop').forEach(function (stop) {
    var dot = stop.querySelector('.stop__dot');
    if (!dot) return;
    ScrollTrigger.create({
      trigger: dot, start: 'top ' + AT,
      onEnter: function () { stop.classList.add('is-on'); },
      onLeaveBack: function () { stop.classList.remove('is-on'); }
    });
  });

  /* on arrival the road draws in once from the top */
  gsap.from(ink, { scaleY: 0, duration: 1.6, ease: 'power3.out', delay: 0.2 });
  gsap.from(tip, { opacity: 0, duration: 0.5, ease: 'none', delay: 1.3 });

  /* each film's journey unfolds stop by stop */
  $$('.trip').forEach(function (trip) {
    gsap.from(trip.children, { opacity: 0, x: -12, duration: 0.9, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: trip, start: 'top 86%', once: true } });
  });
});
