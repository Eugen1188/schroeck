// Header-Verhalten und Kamerablick im Hero.
// Bewusst ohne Framework, damit die Seite schnell lädt und leicht zu pflegen ist.

/* ---------------------------------------------------------
   1) Navigation: Linie beim Scrollen, mobiles Menü
   --------------------------------------------------------- */
(function () {
  const nav = document.querySelector('.nav');
  const toggle = document.querySelector('.nav__toggle');
  const menu = document.getElementById('hauptmenue');
  const toggleLabel = toggle.querySelector('.visually-hidden');

  function updateScrolled() {
    nav.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', updateScrolled, { passive: true });
  updateScrolled();

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggleLabel.textContent = open ? 'Menü schließen' : 'Menü öffnen';
    menu.classList.toggle('is-open', open);
  }
  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });
  menu.addEventListener('click', function (event) {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && menu.classList.contains('is-open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  window.matchMedia('(min-width: 901px)').addEventListener('change', function (e) {
    if (e.matches) setMenu(false);
  });
})();

/* ---------------------------------------------------------
   4) Anruf-Leiste unten (nur Handy, per CSS): erscheint, sobald
   der Startbereich aus dem Bild ist, und verschwindet beim Kontakt-Abschnitt.
   --------------------------------------------------------- */
(function () {
  const bar = document.querySelector('.callbar');
  const hero = document.querySelector('.hero');
  const contact = document.getElementById('kontakt');
  if (!bar || !('IntersectionObserver' in window)) return;

  let heroVisible = true, contactVisible = false;
  function update() { bar.classList.toggle('is-visible', !heroVisible && !contactVisible); }

  new IntersectionObserver(function (e) { heroVisible = e[0].isIntersecting; update(); }).observe(hero);
  new IntersectionObserver(function (e) { contactVisible = e[0].isIntersecting; update(); }).observe(contact);
})();
