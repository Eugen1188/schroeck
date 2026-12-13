// "Die Seite ist eine Leitung":
// Aus dem Rohr-Foto im Startbereich läuft eine Leitung, biegt mit einem Rohrbogen
// an den linken Rand und führt durch die ganze Seite bis zum Kontakt.
// Beim Scrollen füllt sie sich mit Wasser, ein Kamerakopf fährt mit und zeigt
// die Strecke in Metern – wie bei einer echten Kamera-Inspektion.
// An jedem Abschnitt sitzt ein Abzweig; ein Klick springt dorthin.
//
// Nur auf breiten Bildschirmen (ab 1181 px, siehe CSS), auf dem Handy wäre kein Platz.

(function () {
  const pipeEl = document.getElementById('hero-pipe');
  const endEl = document.getElementById('kontakt');
  if (!pipeEl || !endEl) return;

  const NS = 'http://www.w3.org/2000/svg';
  const TOTAL_M = 24;                 // angezeigte Gesamtlänge der Leitung in Metern
  const SECTIONS = ['sicher', 'leistungen', 'ablauf', 'kamera', 'preise', 'ueber', 'fragen'];

  // SVG anlegen: Rohr (hell), Wasser (blau), Abzweige, Kamerakopf
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'leitung');
  svg.setAttribute('aria-hidden', 'true');
  const pipe = document.createElementNS(NS, 'path'); pipe.setAttribute('class', 'leitung__pipe');
  const water = document.createElementNS(NS, 'path'); water.setAttribute('class', 'leitung__water');
  const markers = document.createElementNS(NS, 'g');
  const head = document.createElementNS(NS, 'g');
  head.innerHTML =
    '<rect class="leitung__meter-bg" x="-66" y="-11" width="50" height="22" rx="11"/>' +
    '<text class="leitung__meter" x="-41" y="4" text-anchor="middle">0,0 m</text>' +
    '<circle class="leitung__head-ring" r="11"/><circle class="leitung__head-lens" r="4.5"/>';
  svg.append(pipe, water, markers, head);
  document.body.appendChild(svg);
  const meter = head.querySelector('text');

  let length = 1, startY = 0, endY = 1, markerData = [];
  const docY = (el) => el.getBoundingClientRect().top + window.scrollY;

  function build() {
    if (getComputedStyle(svg).display === 'none') return;
    const docH = document.documentElement.scrollHeight;
    svg.setAttribute('height', docH);
    svg.setAttribute('viewBox', `0 0 ${document.documentElement.clientWidth} ${docH}`);

    // Startpunkt: Unterkante des Rohr-Fotos, Mitte
    const r = pipeEl.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const yb = r.bottom + window.scrollY;
    // Linke Spur: in der Mitte zwischen Fensterrand und Inhalt
    const container = document.querySelector('.container');
    const contentLeft = container.getBoundingClientRect().left + parseFloat(getComputedStyle(container).paddingLeft);
    const x0 = Math.max(28, contentLeft / 2 + 6);
    const bendY = yb + 70, rad = 40;
    const yEnd = docY(endEl) + 140;

    // Pfad: runter, Bogen, nach links, Bogen, runter bis zum Kontakt
    const d = `M${cx} ${yb - 30} V${bendY - rad} Q${cx} ${bendY} ${cx - rad} ${bendY} H${x0 + rad} Q${x0} ${bendY} ${x0} ${bendY + rad} V${yEnd}`;
    pipe.setAttribute('d', d);
    water.setAttribute('d', d);
    length = water.getTotalLength();
    water.style.strokeDasharray = `${length} ${length}`;
    startY = yb; endY = yEnd;

    // Abzweige an den Abschnitten
    markers.innerHTML = ''; markerData = [];
    SECTIONS.forEach(function (id) {
      const sec = document.getElementById(id);
      if (!sec || sec.hidden) return;
      const y = docY(sec) + 90;
      if (y <= bendY + rad || y >= yEnd) return;
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('class', 'leitung__marker');
      c.setAttribute('cx', x0); c.setAttribute('cy', y); c.setAttribute('r', 6);
      const title = document.createElementNS(NS, 'title');
      title.textContent = (sec.querySelector('h2') || {}).textContent || id;
      c.appendChild(title);
      c.addEventListener('click', () => sec.scrollIntoView({ behavior: 'smooth' }));
      markers.appendChild(c);
      markerData.push({ el: c, y });
    });
    update();
  }

  // Länge des Pfads bis zu einer bestimmten Höhe (Pfad läuft nach dem Bogen senkrecht)
  function lengthAtY(y) {
    let lo = 0, hi = length;
    for (let i = 0; i < 22; i++) {
      const mid = (lo + hi) / 2;
      if (water.getPointAtLength(mid).y < y) lo = mid; else hi = mid;
    }
    return lo;
  }

  let ticking = false;
  function update() {
    ticking = false;
    // Wasserstand = Höhe der Fenstermitte
    const y = window.scrollY + window.innerHeight * 0.55;
    const l = y <= startY ? 0 : Math.min(length, lengthAtY(y));
    water.style.strokeDashoffset = length - l;
    const pt = water.getPointAtLength(Math.max(l, 0.01));
    head.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
    head.style.opacity = l > 2 ? 1 : 0;
    meter.textContent = (l / length * TOTAL_M).toFixed(1).replace('.', ',') + ' m';
    markerData.forEach((m) => m.el.classList.toggle('is-passed', pt.y >= m.y));
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });

  // neu vermessen, wenn sich die Seite ändert (Bilder geladen, Bewertungen eingeblendet, Fenstergröße)
  let t;
  const rebuild = () => { clearTimeout(t); t = setTimeout(build, 120); };
  window.addEventListener('resize', rebuild);
  window.addEventListener('load', rebuild);
  if ('ResizeObserver' in window) new ResizeObserver(rebuild).observe(document.body);
  build();
})();
