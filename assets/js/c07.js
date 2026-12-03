/* ZION FILMS · Concept 07 · Title Cards
   The snapping and the counter are pure CSS. This file adds three small things:
   1. the nav stays on screen and takes the tone (light / dark) of the card behind it;
   2. nav links glide to their card;
   3. each headline rises line by line as its card arrives. */
(function () {
  var d = document, nav = d.querySelector('.c07 .nav'), cards = [].slice.call(d.querySelectorAll('.c07 .card'));
  if (!nav || !cards.length) return;

  if ('IntersectionObserver' in window) {
    nav.classList.add('is-fixed');
    /* a thin band across the nav: whichever card crosses it sets the nav colour */
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) nav.setAttribute('data-on', e.target.getAttribute('data-tone') || 'light'); });
    }, { rootMargin: '-4% 0px -95% 0px' });
    cards.forEach(function (c) { io.observe(c); });
  }

  [].slice.call(d.querySelectorAll('.c07 a[href^="#"]')).forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href'), t = id.length > 1 && d.querySelector(id);
      if (!t) return;
      e.preventDefault();
      t.scrollIntoView({ behavior: window.Z && Z.reduce ? 'auto' : 'smooth', block: 'start' });
    });
  });
})();

Z.ready(function (gsap) {
  gsap.utils.toArray('.c07 .card').forEach(function (card) {
    var lines = card.querySelectorAll('.ln > span');
    if (lines.length) gsap.from(lines, { yPercent: 125, duration: 1.3, ease: 'expo.out', stagger: .09, scrollTrigger: { trigger: card, start: 'top 60%', once: true } });
  });
});
