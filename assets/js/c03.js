/* ==========================================================================
   ZION FILMS · Concept 03 · "Feature" · signature motion
   1. the ink rule that opens each block draws across the page
   2. the chapter numerals roll in, digit by digit
   Everything else uses the shared data-* attributes. Transforms only.
   Without this file (or with reduced motion) the page is already in its final state.
   ========================================================================== */
Z.ready(function (gsap, ScrollTrigger) {
  var each = function (sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); };

  each('body.c03 .rule', function (el) {
    gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, duration: 1.6, ease: 'power3.inOut', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
  });

  each('body.c03 .ch__num', function (el) {
    var digits = el.textContent.trim().split('');
    el.textContent = '';
    digits.forEach(function (c) {
      var mask = document.createElement('span'), inner = document.createElement('span');
      mask.className = 'd'; inner.textContent = c; mask.appendChild(inner); el.appendChild(mask);
    });
    el.classList.add('is-split');
    gsap.fromTo(el.querySelectorAll('.d > span'), { yPercent: 104 }, { yPercent: 0, duration: 1.5, ease: 'expo.out', stagger: .12,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
});
