// Header-Verhalten: Schatten beim Scrollen und mobiles Menü.
// Bewusst ohne Framework, damit die Seite schnell lädt und leicht zu pflegen ist.

(function () {
  const nav = document.querySelector('.nav');
  const toggle = document.querySelector('.nav__toggle');
  const menu = document.getElementById('hauptmenue');
  const toggleLabel = toggle.querySelector('.visually-hidden');

  // 1) Leiste wird beim Scrollen kompakter und bekommt eine Trennlinie.
  //    requestAnimationFrame verhindert, dass bei jedem Scroll-Pixel neu gerechnet wird.
  let ticking = false;
  function updateScrolled() {
    nav.classList.toggle('is-scrolled', window.scrollY > 40);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(updateScrolled);
      ticking = true;
    }
  }, { passive: true });
  updateScrolled();

  // 2) Mobiles Menü öffnen und schließen
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggleLabel.textContent = open ? 'Menü schließen' : 'Menü öffnen';
    menu.classList.toggle('is-open', open);
  }

  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });

  // Nach Klick auf einen Menüpunkt schließen
  menu.addEventListener('click', function (event) {
    if (event.target.closest('a')) setMenu(false);
  });

  // Escape schließt das Menü und gibt den Fokus zurück an den Button
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && menu.classList.contains('is-open')) {
      setMenu(false);
      toggle.focus();
    }
  });

  // Wird das Fenster breiter, Menüzustand zurücksetzen
  window.matchMedia('(min-width: 861px)').addEventListener('change', function (e) {
    if (e.matches) setMenu(false);
  });
})();
