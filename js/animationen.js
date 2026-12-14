/*
 * Dezente Animationen beim Scrollen.
 * Idee: Elemente starten leicht versetzt und unsichtbar und gleiten an ihren Platz,
 * sobald sie ins Bild kommen. Ohne JavaScript oder bei "Bewegung reduzieren"
 * im Betriebssystem bleibt alles sofort sichtbar.
 */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;

  // Welche Elemente einfahren. Gruppen (Listen) bekommen eine kleine Verzögerung pro Eintrag.
  var einzeln = ['.section__head', '.flow__head > *', '.about__text', '.about__photo', '.camera__text',
                 '.camera__media', '.pipe-stage', '.price-example', '.price-compare', '.gallery-intro',
                 '.faq > div:first-child', '.contact__grid > *'];
  var gruppen = ['.cards > li', '.gallery li', '.steps > .step', '.price-cards > li', '.faq details'];

  var ziele = [];
  einzeln.forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el) { ziele.push(el); });
  });
  gruppen.forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el, i) {
      el.style.setProperty('--d', Math.min(i, 4) * 110 + 'ms');   // gestaffelt: 0, 110, 220 … max. 440 ms
      ziele.push(el);
    });
  });

  // Elemente, die beim Laden schon sichtbar sind, nicht erst ausblenden (kein Flackern)
  var io = new IntersectionObserver(function (eintraege) {
    eintraege.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('is-in');
        io.unobserve(e.target);                         // nur einmal animieren
      }
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0 });   // startet, sobald das Element sichtbar ins Bild kommt

  ziele.forEach(function (el) {
    var r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.92) { el.classList.add('is-in'); return; }
    el.classList.add('reveal');
    io.observe(el);
  });
})();
