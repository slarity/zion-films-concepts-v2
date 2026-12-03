/* CONCEPT 09 · NEW VOICES: the fanning card stack and the swipe-row arrows.
   Without this file the stack is simply shown fanned and the rows swipe natively. */
(function () {
  var d = document;

  /* arrows for the films row (plain scrolling, so it also works with reduced motion) */
  var rail = d.querySelector('.c09 .rail--films'), ctrl = d.querySelector('.c09 .sec__ctrl');
  if (rail && ctrl) {
    ctrl.hidden = false;
    ctrl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-rail]'); if (!b) return;
      var card = rail.querySelector('.film'), step = card ? card.getBoundingClientRect().width + 24 : rail.clientWidth * .8;
      rail.scrollBy({ left: step * parseFloat(b.getAttribute('data-rail')), behavior: Z.reduce ? 'auto' : 'smooth' });
    });
  }

  /* the stack opens on load, then fans a little wider as the hero scrolls away */
  Z.ready(function (gsap, ScrollTrigger) {
    var fan = d.querySelector('.c09 .fan'); if (!fan) return;
    gsap.fromTo(fan, { '--fan': .15 }, { '--fan': 1, duration: 1.8, ease: 'expo.out', delay: .15 });
    gsap.from(fan.querySelectorAll('.fan__card'), { opacity: 0, duration: .8, ease: 'power2.out', stagger: .08, delay: .1 });
    ScrollTrigger.matchMedia({
      '(min-width: 960px)': function () {
        gsap.fromTo(fan, { '--spread': 1 }, { '--spread': 1.38, ease: 'none', scrollTrigger: { trigger: '.c09 .hero', start: 'top top', end: 'bottom top', scrub: true } });
      }
    });
  });
})();
