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
    // Menü beginnt genau unter dem Header (Höhe ändert sich beim Scrollen)
    menu.style.setProperty('--menu-top', nav.getBoundingClientRect().bottom + 'px');
    document.documentElement.classList.toggle('menu-open', open);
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

/* ---------------------------------------------------------
   5) Leistungen: das Bild links wechselt passend zur Leistung,
   die gerade in der Bildschirmmitte steht.
   --------------------------------------------------------- */
(function () {
  const list = document.querySelector('.services');
  const images = document.querySelectorAll('.services-visual__frame img');
  if (!list || !images.length || !('IntersectionObserver' in window)) return;
  const items = list.querySelectorAll('.service');

  function show(item) {
    items.forEach((el) => el.classList.toggle('is-current', el === item));
    images.forEach((img) => img.classList.toggle('is-active', img.dataset.for === item.dataset.visual));
  }

  // Beobachtet nur einen schmalen Streifen in der Mitte des Fensters
  const io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) show(e.target); });
  }, { rootMargin: '-45% 0px -45% 0px' });
  items.forEach((el) => io.observe(el));
  list.classList.add('is-tracking');
  show(items[0]);
})();


// Button-Text rollt beim Überfahren: Text wird verdoppelt, die Kopie gleitet von unten nach.
// Nur für Buttons mit reinem Text (keine Icons/Zeilen), Kopie ist für Screenreader unsichtbar.
(function () {
  if (!window.matchMedia('(hover: hover)').matches) return;   // am Handy gibt es kein Überfahren
  document.querySelectorAll('.btn').forEach(function (btn) {
    if (btn.children.length || !btn.textContent.trim()) return;
    var text = btn.textContent.trim();
    btn.textContent = '';
    var roll = document.createElement('span');
    roll.className = 'roll';
    var a = document.createElement('span'); a.textContent = text;
    var b = document.createElement('span'); b.textContent = text; b.setAttribute('aria-hidden', 'true');
    roll.append(a, b);
    btn.appendChild(roll);
  });
})();


// Häufige Fragen: weiches Auf- und Zuklappen statt Springen
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.faq details').forEach(function (d) {
    const summary = d.querySelector('summary');
    summary.addEventListener('click', function (e) {
      e.preventDefault();
      if (d.dataset.animating) return;
      d.dataset.animating = '1';
      const start = d.offsetHeight;
      const opening = !d.open;
      if (opening) d.open = true;
      const end = opening ? d.scrollHeight : summary.offsetHeight;
      const anim = d.animate({ height: [start + 'px', end + 'px'] }, { duration: 300, easing: 'cubic-bezier(.22,.9,.3,1)' });
      anim.onfinish = function () {
        if (!opening) d.open = false;
        delete d.dataset.animating;
      };
    });
  });
})();
