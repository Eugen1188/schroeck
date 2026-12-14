// Google-Bewertungen anzeigen: Emblem im Startbereich + Karussell.
// Daten kommen live von /api/bewertungen (server/bewertungen.mjs).
// Neue Bewertungen erscheinen also automatisch, sobald Google sie ausliefert.
//
// Zum Gestalten ohne Server: index.html?vorschau=bewertungen
// (zeigt deutlich markierte Platzhalter, keine echten Daten)

(function () {
  const section = document.getElementById('bewertungen');
  if (!section) return;

  const badge = document.getElementById('g-badge');
  const summary = document.getElementById('g-summary');
  const track = document.getElementById('g-track');
  const allLink = document.getElementById('g-all');
  const carousel = document.getElementById('g-carousel');
  const preview = new URLSearchParams(location.search).get('vorschau') === 'bewertungen';

  // VORÜBERGEHEND: Solange die Live-Verbindung zu Google fehlt, Platzhalter im Karussell zeigen,
  // damit man das Design sieht. Sie sind auf der Seite deutlich als Beispiel markiert.
  // !!! Vor dem echten Start (eigene Domain) auf false setzen oder Live-Daten einrichten !!!
  const PLATZHALTER_ANZEIGEN = true;

  // Google-"G" (Pflicht: Google als Quelle sichtbar machen)
  const G = '<svg class="g-logo" viewBox="0 0 48 48" aria-hidden="true">' +
    '<path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>' +
    '<path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>' +
    '<path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>' +
    '<path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';

  // Sterne mit Teilfüllung (z. B. 4,7 → letzter Stern zu 70 % gefüllt)
  function stars(value) {
    const wrap = document.createElement('span');
    wrap.className = 'stars';
    wrap.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 5; i++) {
      const fill = Math.max(0, Math.min(1, value - i));
      const s = document.createElement('span');
      s.className = 'star';
      s.style.setProperty('--fill', (fill * 100) + '%');
      wrap.appendChild(s);
    }
    return wrap;
  }

  const fmt = (n) => n.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  // Emblem im Startbereich: Logo + Note + Sterne + Anzahl
  function renderBadge(rating, count, isPreview) {
    if (!badge) return;
    badge.innerHTML = G;
    const b = document.createElement('span');
    b.className = 'g-badge__body';
    b.innerHTML = '<span class="g-badge__top"><strong></strong></span><span class="g-badge__sub"></span>';
    b.querySelector('strong').textContent = fmt(rating);
    b.querySelector('.g-badge__top').appendChild(stars(rating));
    b.querySelector('.g-badge__sub').textContent = `${count} Google-Bewertungen` + (isPreview ? ' (Vorschau)' : '');
    badge.appendChild(b);
    badge.setAttribute('aria-label', `${fmt(rating)} von 5 Sternen bei Google, ${count} Bewertungen`);
  }

  // Übergangswerte aus dem HTML (nur echte Zahlen eintragen), bis der Server live ist
  if (badge) {
    const r = parseFloat((badge.dataset.rating || '').replace(',', '.'));
    const c = parseInt(badge.dataset.count, 10);
    if (r > 0 && c > 0) renderBadge(r, c, false);
  }

  function render(data) {
    if (!data || !data.rating || !data.count) return;   // ohne echte Zahlen: Emblem bleibt beim Logo

    const label = `${fmt(data.rating)} von 5 Sternen bei Google, ${data.count} Bewertungen`;

    // 1) Emblem im Startbereich
    if (!data.preview) {                    // erfundene Note nie im Startbereich zeigen
      renderBadge(data.rating, data.count, false);
      badge.href = '#bewertungen';
      badge.removeAttribute('target');
    }

    // 2) Zusammenfassung über dem Karussell
    summary.innerHTML = G;
    const sb = document.createElement('span');
    sb.className = 'g-summary__body';
    sb.innerHTML = '<span class="g-summary__score"></span><span class="g-summary__meta"></span>';
    sb.querySelector('.g-summary__score').textContent = fmt(data.rating);
    const meta = sb.querySelector('.g-summary__meta');
    meta.appendChild(stars(data.rating));
    meta.appendChild(document.createTextNode(`${data.count} Bewertungen auf Google` + (data.preview ? ' (Vorschau, keine echten Daten)' : '')));
    summary.appendChild(sb);
    summary.setAttribute('aria-label', label + ', auf Google ansehen');
    if (data.url) { summary.href = data.url; allLink.href = data.url; }
    else { allLink.hidden = true; }

    // 3) Karussell – Text immer per textContent einsetzen (Inhalte von außen)
    (data.reviews || []).filter((r) => r.text).forEach(function (r) {
      const li = document.createElement('li');
      li.className = 'g-review' + (data.preview ? ' g-review--preview' : '');

      const head = document.createElement('div');
      head.className = 'g-review__head';
      const avatar = document.createElement('span');
      avatar.className = 'g-review__avatar';
      avatar.textContent = (r.author || '?').trim().charAt(0).toUpperCase();
      const who = document.createElement('span');
      who.className = 'g-review__who';
      const name = document.createElement(r.authorUrl ? 'a' : 'span');
      name.className = 'g-review__name';
      name.textContent = r.author;
      if (r.authorUrl) { name.href = r.authorUrl; name.target = '_blank'; name.rel = 'noopener'; }
      const time = document.createElement('span');
      time.className = 'g-review__time';
      time.textContent = r.time;
      who.append(name, time);
      head.append(avatar, who);
      head.insertAdjacentHTML('beforeend', G);

      const st = stars(r.rating || 0);
      const text = document.createElement('p');
      text.className = 'g-review__text';
      text.textContent = r.text;

      li.append(head, st, text);
      if (r.url) {
        const more = document.createElement('a');
        more.className = 'g-review__more';
        more.href = r.url; more.target = '_blank'; more.rel = 'noopener';
        more.textContent = 'Auf Google lesen';
        li.appendChild(more);
      }
      track.appendChild(li);
    });

    section.hidden = false;
    setupCarousel();
  }

  // ---------- Karussell (3D-Glas) ----------
  // Karten stehen im Halbkreis: die mittlere groß und vorne, die seitlichen kleiner und gedreht.
  // "pos" = welche Karte gerade in der Mitte ist (als Kommazahl, damit es stufenlos läuft).
  // Verhalten: läuft immer langsam von rechts nach links. Solange der Finger draufliegt, steht es
  // bzw. folgt dem Finger. Nach dem Loslassen läuft es mit Schwung aus und geht dann wieder
  // von selbst in die Richtung rechts → links über.
  function setupCarousel() {
    const cards = Array.from(track.children);
    const n = cards.length;
    const controls = carousel.querySelector('.carousel__controls');
    controls.hidden = true;                       // keine Pfeile
    if (n < 2) return;

    carousel.classList.add('is-3d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const SPEED = reduce ? 0 : 0.11;              // Karten pro Sekunde (rechts → links)
    let pos = 0, vel = SPEED;                     // vel: aktuelle Geschwindigkeit
    let spacing = 300, inView = false, hover = false;

    function measure() {
      const w = cards[0].offsetWidth;
      spacing = w * (window.innerWidth < 700 ? 1.0 : 0.8);
      const h = Math.max.apply(null, cards.map((c) => c.offsetHeight));
      track.style.height = Math.ceil(h * 1.12) + 'px';
    }

    function layout() {
      let center = 0, best = 9;
      cards.forEach(function (card, i) {
        let o = ((i - pos) % n + n) % n;
        if (o > n / 2) o -= n;
        const a = Math.abs(o);
        const scale = a < 1 ? 1.1 - 0.26 * a : Math.max(0.55, 0.84 - 0.12 * (a - 1));
        const rot = Math.max(-52, Math.min(52, -o * 38));     // stärker gedreht = mehr 3D
        const opacity = a > n / 2 - 0.3 ? 0 : Math.min(1, 1.25 - a * 0.28);
        card.style.transform = 'perspective(1000px) translateX(-50%) translateX(' + (o * spacing).toFixed(1) +
          'px) translateZ(' + (-a * 220).toFixed(1) + 'px) rotateY(' + rot.toFixed(2) + 'deg) scale(' + scale.toFixed(3) + ')';
        card.style.opacity = opacity.toFixed(3);
        card.style.zIndex = String(100 - Math.round(a * 10));
        if (a < best) { best = a; center = i; }
      });
      cards.forEach((c, i) => c.classList.toggle('is-center', i === center));
    }

    let dragging = false, startX = 0, startPos = 0, moved = false, lastX = 0, lastT = 0, fingerVel = 0;
    let last = performance.now();
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!dragging && inView && !document.hidden && !hover) {
        vel += (SPEED - vel) * Math.min(1, dt * 1.6);   // Schwung klingt ab, zurück zur Grundrichtung
        pos += vel * dt;
      }
      layout();
      requestAnimationFrame(frame);
    }

    track.addEventListener('pointerdown', function (e) {
      dragging = true; moved = false;
      startX = lastX = e.clientX; startPos = pos; lastT = performance.now(); fingerVel = 0;
      track.setPointerCapture(e.pointerId);
    });
    track.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 6) moved = true;
      pos = startPos - dx / spacing;
      const t = performance.now();
      const v = -(e.clientX - lastX) / spacing / Math.max(0.001, (t - lastT) / 1000);  // Karten pro Sekunde
      fingerVel = fingerVel * 0.6 + v * 0.4;
      lastX = e.clientX; lastT = t;
    });
    function endDrag() {
      if (!dragging) return;
      dragging = false;
      // Schwung vom Finger übernehmen (begrenzt), danach läuft es von selbst wieder rechts → links
      vel = moved ? Math.max(-3, Math.min(3, fingerVel)) : 0;
    }
    track.addEventListener('pointerup', endDrag);
    track.addEventListener('pointercancel', endDrag);
    track.addEventListener('click', function (e) { if (moved) e.preventDefault(); }, true);

    // Am PC: Maus über dem Karussell hält es an (zum Lesen)
    if (window.matchMedia('(hover: hover)').matches) {
      track.addEventListener('mouseenter', () => hover = true);
      track.addEventListener('mouseleave', () => { hover = false; vel = 0; });
    }
    // Tastatur (Barrierefreiheit): Pfeiltasten schieben eine Karte weiter
    carousel.tabIndex = 0;
    carousel.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { vel = 2.2; } else if (e.key === 'ArrowLeft') { vel = -2.2; }
    });

    new IntersectionObserver((e) => { inView = e[0].isIntersecting; }, { threshold: 0.2 }).observe(carousel);
    window.addEventListener('resize', measure);
    measure(); layout();
    requestAnimationFrame(frame);
  }

  // ---------- Daten laden ----------
  // Beispieltexte nur zur Gestaltung – keine echten Kundenbewertungen
  function platzhalter() {
    const b = (name, time, text) => ({ author: name, rating: 5, time: time, text: text, url: null });
    render({ preview: true, rating: 4.9, count: 23, url: null, reviews: [
      b('Beispielkunde A.', 'vor 2 Wochen', 'Beispieltext: Abfluss in der Küche war komplett dicht. Anruf am Abend, eine Stunde später war jemand da. Sauber gearbeitet und den Preis vorher genannt.'),
      b('Beispielkunde B.', 'vor 1 Monat', 'Beispieltext: Kamera-Inspektion der Grundleitung. Man hat mir am Monitor genau gezeigt, wo die Wurzeln sitzen. Sehr kompetent und freundlich.'),
      b('Beispielkunde C.', 'vor 2 Monaten', 'Beispieltext: Schnelle Hilfe am Wochenende, faire Abrechnung ohne versteckte Kosten. Gerne wieder.'),
      b('Beispielkunde D.', 'vor 3 Monaten', 'Beispieltext: Toilette verstopft, Problem in 30 Minuten gelöst. Alles erklärt und hinterher sauber gemacht.'),
      b('Beispielkunde E.', 'vor 5 Monaten', 'Beispieltext: Hochdruckspülung im Mehrfamilienhaus. Termin wurde eingehalten, Ergebnis top.')
    ] });
  }

  if (preview) { platzhalter(); return; }

  fetch('/api/bewertungen', { headers: { Accept: 'application/json' } })
    .then((r) => r.ok ? r.json() : null)
    .then(function (data) {
      if (data && data.rating && data.count) render(data);
      else if (PLATZHALTER_ANZEIGEN) platzhalter();
      else showFallback();
    })
    .catch(function () { if (PLATZHALTER_ANZEIGEN) platzhalter(); else showFallback(); });

  // Ohne Live-Daten: Abschnitt trotzdem zeigen, aber nur mit Verweis auf das echte Google-Profil
  function showFallback() {
    if (!section) return;
    carousel.hidden = true;
    const note = section.querySelector('.reviews-note');
    if (note) note.hidden = true;
    const fb = document.getElementById('g-fallback');
    if (fb) fb.hidden = false;
    section.hidden = false;
  }
})();
