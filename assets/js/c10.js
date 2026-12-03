/* Concept 10 · Legacy. Signature touch only: each hairline rule on the centre axis draws itself as it is reached. */
Z.ready(function (gsap, ScrollTrigger) {
  Array.prototype.forEach.call(document.querySelectorAll('.c10 .rule'), function (r) {
    var v = r.classList.contains('rule--v');
    gsap.fromTo(r, v ? { scaleY: 0 } : { scaleX: 0 }, { scaleX: 1, scaleY: 1, duration: 1.4, ease: 'power3.inOut', scrollTrigger: { trigger: r, start: 'top 90%', once: true } });
  });
});
