/* Concept 05 · Two Halves. The layout is pure CSS sticky; this only adds the signature touches on desktop:
   the thin key line on the seam fills as each chapter is read, and the still words ease away as the chapter leaves. */
Z.ready(function (gsap, ScrollTrigger) {
  var mm = gsap.matchMedia();
  mm.add('(min-width: 960px)', function () {
    Array.prototype.forEach.call(document.querySelectorAll('.c05 .ch'), function (ch) {
      var fill = ch.querySelector('.ch__bar i'), words = ch.querySelector('.ch__words');
      if (fill) gsap.fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: ch, start: 'top top', end: 'bottom bottom', scrub: true } });
      if (words) gsap.fromTo(words, { y: 0, opacity: 1 }, { y: -48, opacity: .2, ease: 'none', immediateRender: false, scrollTrigger: { trigger: ch, start: 'bottom bottom', end: 'bottom 35%', scrub: true } });
    });
  });
});
