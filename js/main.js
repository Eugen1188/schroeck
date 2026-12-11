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
   2) Kamerablick: Rohr in Zentralperspektive
   Idee: Ein Rohrring in Tiefe z erscheint mit Radius F / z.
   Je weiter weg, desto kleiner und blasser. Beim Laden fährt die
   Kamera einmal ein Stück vorwärts, der Meterzähler läuft mit.
   --------------------------------------------------------- */
(function () {
  const svg = document.getElementById('tunnel');
  if (!svg) return;

  const NS = 'http://www.w3.org/2000/svg';
  const rings = document.getElementById('rings');
  const water = document.getElementById('water');
  const waterLines = document.getElementById('waterLines');
  const meter = document.getElementById('meter');

  const CX = 400, CY = 414;     // Fluchtpunkt
  const F = 360;                // "Brennweite": Ringgröße = F / Tiefe
  const SPACING = 0.8;          // Abstand der Rohrmuffen (in Tiefeneinheiten)
  const COUNT = 18;             // sichtbare Muffen
  const NEAR = 0.5, FAR = NEAR + COUNT * SPACING;
  const WATER_Y = 0.72;         // Wasserspiegel: 72 % des Radius unter der Rohrmitte
  const WATER_HALF = Math.sqrt(1 - WATER_Y * WATER_Y);
  const DISTANCE_M = 14.8;      // angezeigte Strecke am Ende der Fahrt

  // Kreise einmal anlegen, danach nur noch Werte ändern (schneller als neu erzeugen)
  const circles = [];
  for (let i = 0; i < COUNT; i++) {
    const pair = [];
    for (let k = 0; k < 2; k++) {           // jede Muffe = zwei eng stehende Linien
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', CX);
      c.setAttribute('cy', CY);
      c.setAttribute('fill', 'none');
      rings.appendChild(c);
      pair.push(c);
    }
    circles.push(pair);
  }
  const reflections = [];
  for (let i = 0; i < COUNT; i++) {
    const l = document.createElementNS(NS, 'line');
    waterLines.appendChild(l);
    reflections.push(l);
  }

  // Wasserfläche: Trapez vom nahen bis zum fernen Wasserspiegel
  (function drawWater() {
    const zn = 0.25, zf = FAR + 2;
    const p = (z, side) => [CX + side * WATER_HALF * F / z, CY + WATER_Y * F / z];
    const [x1, y1] = p(zn, -1), [x2, y2] = p(zf, -1), [x3, y3] = p(zf, 1), [x4, y4] = p(zn, 1);
    water.setAttribute('d', `M${x1} ${y1}L${x2} ${y2}L${x3} ${y3}L${x4} ${y4}Z`);
  })();

  function render(offset) {
    for (let i = 0; i < COUNT; i++) {
      // Tiefe dieses Rings, läuft beim Vorwärtsfahren nach vorne und taucht hinten neu auf
      let z = ((i * SPACING - offset) % (COUNT * SPACING) + COUNT * SPACING) % (COUNT * SPACING) + NEAR;
      const depth = (z - NEAR) / (FAR - NEAR);                 // 0 = vorne, 1 = hinten
      const fadeIn = Math.min(1, (z - NEAR) / 0.6);            // vorne sanft einblenden
      const alpha = Math.max(0, (1 - depth) ** 1.6) * fadeIn;
      const r = F / z;

      // Muffe: breites, mattes Band plus feine Lichtkante – wirkt wie ein echter Rohrstoß
      const band = circles[i][0], edge = circles[i][1];
      band.setAttribute('r', (r * 0.985).toFixed(1));
      band.setAttribute('stroke', `rgba(150, 195, 222, ${(alpha * 0.12).toFixed(3)})`);
      band.setAttribute('stroke-width', Math.max(1, 26 / z).toFixed(2));
      edge.setAttribute('r', r.toFixed(1));
      edge.setAttribute('stroke', `rgba(205, 230, 245, ${(alpha * 0.55).toFixed(3)})`);
      edge.setAttribute('stroke-width', Math.max(0.5, 2.4 / z).toFixed(2));

      // Spiegelung der Muffe auf dem Wasser
      const y = CY + WATER_Y * r, half = WATER_HALF * r;
      const l = reflections[i];
      l.setAttribute('x1', (CX - half * 0.8).toFixed(1));
      l.setAttribute('x2', (CX + half * 0.8).toFixed(1));
      l.setAttribute('y1', (y + 2 / z).toFixed(1));
      l.setAttribute('y2', (y + 2 / z).toFixed(1));
      l.setAttribute('stroke', `rgba(160, 210, 240, ${(alpha * 0.25).toFixed(3)})`);
      l.setAttribute('stroke-width', Math.max(0.5, 3 / z).toFixed(2));
    }
  }

  function setMeter(m) {
    meter.textContent = m.toFixed(2).replace('.', ',') + ' m';
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TRAVEL = SPACING * 5;     // so weit fährt die Kamera beim Laden
  const DURATION = 3200;

  if (reduceMotion) {
    render(TRAVEL);
    setMeter(DISTANCE_M);
    return;
  }

  render(0);
  setMeter(0);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  let start = null;
  function frame(now) {
    if (start === null) start = now;
    const t = Math.min(1, (now - start - 300) / DURATION);  // 300 ms Pause, dann los
    const e = easeOut(Math.max(0, t));
    render(e * TRAVEL);
    setMeter(e * DISTANCE_M);
    if (t < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

/* ---------------------------------------------------------
   3) Bewertungen aus js/bewertungen.js anzeigen
   Leere Liste → Abschnitt bleibt versteckt.
   Mit ?vorschau=bewertungen in der Adresse sieht man das Layout
   mit deutlich markierten Platzhaltern (nur zum Gestalten).
   --------------------------------------------------------- */
(function () {
  const section = document.getElementById('bewertungen');
  const list = document.getElementById('bewertungen-liste');
  const source = document.getElementById('bewertungen-quelle');
  const data = window.BEWERTUNGEN || { liste: [] };
  const preview = new URLSearchParams(location.search).get('vorschau') === 'bewertungen';

  let items = data.liste || [];
  if (!items.length && preview) {
    items = [1, 2, 3].map(function () {
      return { platzhalter: true, sterne: 5, text: 'Platzhalter: Hier steht später eine echte Kundenbewertung.', name: 'Name', datum: 'Datum', quelle: 'Quelle' };
    });
  }
  if (!items.length) return;

  const star = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L10 14.8l-5.2 2.8 1-5.8L1.5 7.7l5.9-.8z"/></svg>';

  // Text sicher einsetzen: textContent statt innerHTML für Inhalte von außen
  items.forEach(function (r) {
    const li = document.createElement('li');
    li.className = 'review' + (r.platzhalter ? ' review--placeholder' : '');

    const stars = document.createElement('div');
    stars.className = 'review__stars';
    stars.setAttribute('aria-label', r.sterne + ' von 5 Sternen');
    for (let i = 1; i <= 5; i++) {
      const s = document.createElement('span');
      s.innerHTML = star;
      if (i > r.sterne) s.className = 'is-empty';
      stars.appendChild(s);
    }

    const text = document.createElement('p');
    text.className = 'review__text';
    text.textContent = '„' + r.text + '“';

    const meta = document.createElement('p');
    meta.className = 'review__meta';
    const name = document.createElement('strong');
    name.textContent = r.name;
    meta.appendChild(name);
    meta.appendChild(document.createTextNode(', ' + r.datum + ', ' + r.quelle));

    li.append(stars, text, meta);
    list.appendChild(li);
  });

  if (data.quelle) {
    source.textContent = data.quelle + (data.link ? ' ' : '');
    if (data.link) {
      const a = document.createElement('a');
      a.href = data.link; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = 'Alle Bewertungen ansehen';
      source.appendChild(a);
    }
  }
  section.hidden = false;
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
