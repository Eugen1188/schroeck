// Hauptanimation im Startbereich: "Wie ein Rohr frei wird".
// Rohr im Längsschnitt: links staut sich das Wasser vor einer Verstopfung,
// eine Hochdruckdüse fährt von rechts hinein, spült den Pfropfen weg,
// danach fließt das Wasser wieder.
//
// Technik: <canvas> mit requestAnimationFrame. Alles hängt an der Zeit t (ms),
// dadurch läuft die Animation auf schnellen und langsamen Geräten gleich lang.

(function () {
  const canvas = document.getElementById('pipe-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const stage = canvas.closest('.pipe-stage');
  const steps = stage.querySelectorAll('[data-step]');
  const replay = stage.querySelector('.pipe-stage__replay');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Zeitplan (Millisekunden) ----------
  const T = {
    nozzleIn: 700,      // Düse fährt ins Bild
    nozzleAtClog: 2300, // Düse erreicht den Pfropfen
    release: 2900,      // Pfropfen bricht, Wasser schießt los
    nozzleThrough: 3500,// Düse ist durch
    nozzleOut: 5400,    // Düse wieder draußen
    end: 9000           // danach steht das Bild still
  };

  // ---------- Hilfsfunktionen ----------
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = (k) => 1 - Math.pow(1 - clamp(k, 0, 1), 3);              // schnell starten, weich enden
  const easeInOut = (k) => { k = clamp(k, 0, 1); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  const smooth = (e0, e1, x) => { const k = clamp((x - e0) / (e1 - e0), 0, 1); return k * k * (3 - 2 * k); };
  // fester Zufall, damit die Verstopfung bei jedem Laden gleich aussieht
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // ---------- Geometrie (wird bei Größenänderung neu berechnet) ----------
  let W, H, cy, R, wall, clogX, clogW, dpr;
  let clog = [], debris = [], streaks = [];

  function layout() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    W = rect.width; H = rect.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    cy = H / 2;
    R = H * 0.31;               // halbe lichte Weite des Rohrs
    wall = Math.max(10, H * 0.075);
    clogX = W * (W < 700 ? 0.42 : 0.4);
    clogW = Math.max(90, R * 1.5);

    buildClog();
    buildStreaks();
  }

  // Pfropfen aus vielen kleinen Teilchen (Fett, Haare, Ablagerungen)
  function buildClog() {
    seed = 7; clog = [];
    const colors = ['#6d5c4b', '#5a4c3f', '#7f6d59', '#4a3f35', '#8d7b65', '#645646'];
    const count = Math.round(clogW * R * 2 / 30);
    for (let i = 0; i < count; i++) {
      const u = rand() * 2 - 1;                       // -1..1 über die Breite
      const x = clogX + u * clogW / 2;
      const fill = 1 - Math.pow(Math.abs(u), 2.2) * 0.55; // am Rand weniger hoch
      const y = cy + R - rand() * 2 * R * fill;
      clog.push({ x, y, r: 3 + rand() * 6 * (R / 60), c: colors[(rand() * colors.length) | 0], gone: false });
    }
    // von rechts nach links sortiert: so trägt die Düse den Pfropfen der Reihe nach ab
    clog.sort((a, b) => b.x - a.x);
  }

  function buildStreaks() {
    streaks = [];
    for (let i = 0; i < 46; i++) streaks.push({ x: Math.random() * W, k: Math.random(), len: 10 + Math.random() * 26 });
  }

  // ---------- Wasserstand ----------
  // Tiefe als Anteil der lichten Weite (0 = leer, 1 = voll)
  function depthAt(x, t) {
    const p = ease((t - T.release) / 1900);          // 0 vor dem Durchbruch, dann gegen 1
    const eq = 0.3;
    const left = lerp(0.8, eq, p);
    let right = lerp(0.1, eq, p);
    // Schwallwelle, die nach dem Durchbruch nach rechts läuft
    if (t > T.release) {
      const front = clogX + (W - clogX + W * 0.3) * ease((t - T.release) / 2200);
      right += 0.42 * (1 - p * 0.85) * Math.exp(-Math.pow((x - front) / (W * 0.13), 2));
    }
    const open = smooth(T.release - 200, T.release + 900, t);
    const half = clogW / 2 * (1 - open * 0.6);
    let d = lerp(left, right, smooth(clogX - half, clogX + half, x));
    // leichte Oberflächenwellen
    const calm = t < T.release ? 0.35 : 1;
    d += calm * (0.012 * Math.sin(x * 0.028 - t * 0.0042) + 0.008 * Math.sin(x * 0.071 + t * 0.0029));
    return clamp(d, 0.02, 0.96);
  }

  function flowSpeed(x, t) {                         // px pro Sekunde, nach rechts
    const p = smooth(T.release, T.release + 1200, t);
    const before = x > clogX ? 22 : 0;
    return lerp(before, 210, p) * (t > T.end - 1500 ? lerp(1, 0.55, smooth(T.end - 1500, T.end, t)) : 1);
  }

  // ---------- Düse ----------
  function nozzleX(t) {
    const enterFrom = W + 120;
    const atClog = clogX + clogW / 2 + 34;
    const through = clogX - clogW / 2 - 30;
    if (t < T.nozzleIn) return enterFrom;
    if (t < T.nozzleAtClog) return lerp(enterFrom, atClog, easeInOut((t - T.nozzleIn) / (T.nozzleAtClog - T.nozzleIn)));
    if (t < T.nozzleThrough) return lerp(atClog, through, (t - T.nozzleAtClog) / (T.nozzleThrough - T.nozzleAtClog));
    if (t < T.nozzleOut) return lerp(through, enterFrom, easeInOut((t - T.nozzleThrough) / (T.nozzleOut - T.nozzleThrough)));
    return enterFrom;
  }
  const jetsOn = (t) => t > T.nozzleAtClog - 450 && t < T.nozzleThrough + 350;

  // ---------- Zeichnen ----------
  function drawPipeBack() {
    const g = ctx.createLinearGradient(0, cy - R, 0, cy + R);
    g.addColorStop(0, '#0f3352'); g.addColorStop(.45, '#0a2440'); g.addColorStop(1, '#0c2b47');
    ctx.fillStyle = g;
    ctx.fillRect(0, cy - R, W, 2 * R);
    // Rohrstöße auf der Rückwand: geben Tiefe
    ctx.strokeStyle = 'rgba(160, 200, 230, .07)'; ctx.lineWidth = 1;
    const seg = Math.max(180, W / 6);
    for (let x = seg / 2; x < W; x += seg) {
      ctx.beginPath(); ctx.moveTo(x, cy - R); ctx.lineTo(x, cy + R); ctx.stroke();
    }
    // Lichtkante oben innen
    const sh = ctx.createLinearGradient(0, cy - R, 0, cy - R + R * 0.5);
    sh.addColorStop(0, 'rgba(120, 180, 225, .18)'); sh.addColorStop(1, 'rgba(120, 180, 225, 0)');
    ctx.fillStyle = sh; ctx.fillRect(0, cy - R, W, R * 0.5);
  }

  function drawWater(t) {
    const step = 6;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, cy - R, W, 2 * R); ctx.clip();

    ctx.beginPath();
    ctx.moveTo(0, cy + R);
    for (let x = 0; x <= W + step; x += step) ctx.lineTo(x, cy + R - depthAt(x, t) * 2 * R);
    ctx.lineTo(W + step, cy + R); ctx.closePath();
    const g = ctx.createLinearGradient(0, cy - R, 0, cy + R);
    g.addColorStop(0, 'rgba(76, 170, 235, .95)'); g.addColorStop(.55, 'rgba(42, 134, 200, .92)'); g.addColorStop(1, 'rgba(18, 82, 140, .95)');
    ctx.fillStyle = g; ctx.fill();

    // helle Oberflächenlinie
    ctx.beginPath();
    for (let x = 0; x <= W + step; x += step) {
      const y = cy + R - depthAt(x, t) * 2 * R;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(220, 240, 255, .7)'; ctx.lineWidth = 1.6; ctx.stroke();

    // Strömungsstriche im Wasser
    ctx.strokeStyle = 'rgba(225, 242, 255, .35)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
    streaks.forEach(function (s) {
      const d = depthAt(s.x, t) * 2 * R;
      if (d < 8) return;
      const y = cy + R - 3 - s.k * (d - 6);
      ctx.beginPath(); ctx.moveTo(s.x, y); ctx.lineTo(s.x + s.len * (flowSpeed(s.x, t) / 210 + .15), y); ctx.stroke();
    });
    ctx.restore();
  }

  function drawClog() {
    // 1. dunkle, zusammenhängende Masse (große, weiche Kreise)
    ctx.fillStyle = '#3a3027';
    clog.forEach(function (p) {
      if (p.gone) return;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 1.55, 0, Math.PI * 2); ctx.fill();
    });
    // 2. Struktur obendrauf: hellere Fasern und Klumpen, halb transparent
    clog.forEach(function (p) {
      if (p.gone) return;
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 0.9, p.r * 0.55, p.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  function drawDebris() {
    debris.forEach(function (p) {
      ctx.globalAlpha = clamp(p.life, 0, 1);
      ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  function drawNozzle(t) {
    const x = nozzleX(t);
    if (x > W + 100) return;
    const y = cy + R * 0.28;
    const bodyL = Math.max(42, R * 0.85), bodyH = Math.max(13, R * 0.3);

    // Schlauch bis zum rechten Rand
    ctx.strokeStyle = '#121a22'; ctx.lineWidth = bodyH * 0.55; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + bodyL, y); ctx.lineTo(W + 40, y + R * 0.08); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x + bodyL, y - bodyH * 0.18); ctx.lineTo(W + 40, y + R * 0.08 - bodyH * 0.18); ctx.stroke();

    // Strahlen
    if (jetsOn(t)) {
      const flick = 0.75 + 0.25 * Math.sin(t * 0.09);
      ctx.lineCap = 'round';
      [-0.22, -0.08, 0.08, 0.22].forEach(function (a, i) {   // nach vorne (links)
        const len = (R * 1.1 + (i % 2) * R * 0.25) * flick;
        const g = ctx.createLinearGradient(x, y, x - len, y);
        g.addColorStop(0, 'rgba(235, 247, 255, .95)'); g.addColorStop(1, 'rgba(235, 247, 255, 0)');
        ctx.strokeStyle = g; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(a) * len, y + Math.sin(a) * len); ctx.stroke();
      });
      [-0.55, 0.55].forEach(function (a) {                  // Rückstrahlen treiben die Düse an
        const len = R * 0.7 * flick, sx = x + bodyL * 0.85;
        const ex = sx + Math.cos(a) * len, ey = y + Math.sin(a) * len;
        const g = ctx.createLinearGradient(sx, y, ex, ey);
        g.addColorStop(0, 'rgba(235, 247, 255, .8)'); g.addColorStop(1, 'rgba(235, 247, 255, 0)');
        ctx.strokeStyle = g; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(sx, y); ctx.lineTo(ex, ey); ctx.stroke();
      });
    }

    // Düsenkörper (Metall)
    const g = ctx.createLinearGradient(0, y - bodyH / 2, 0, y + bodyH / 2);
    g.addColorStop(0, '#f2f5f8'); g.addColorStop(.35, '#b9c4cf'); g.addColorStop(.7, '#7d8a97'); g.addColorStop(1, '#c9d2db');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - bodyH * 0.25, y - bodyH * 0.22);
    ctx.lineTo(x + bodyH * 0.6, y - bodyH / 2);
    ctx.lineTo(x + bodyL, y - bodyH / 2);
    ctx.lineTo(x + bodyL, y + bodyH / 2);
    ctx.lineTo(x + bodyH * 0.6, y + bodyH / 2);
    ctx.lineTo(x - bodyH * 0.25, y + bodyH * 0.22);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    ctx.fillRect(x + bodyL * 0.62, y - bodyH / 2, 2, bodyH);
  }

  function drawWalls() {
    // Schnittflächen der Rohrwand, oben und unten
    [[cy - R - wall, cy - R], [cy + R, cy + R + wall]].forEach(function (band, i) {
      const g = ctx.createLinearGradient(0, band[0], 0, band[1]);
      if (i === 0) { g.addColorStop(0, '#eef3f7'); g.addColorStop(1, '#a9bccb'); }
      else { g.addColorStop(0, '#a9bccb'); g.addColorStop(1, '#dfe8ee'); }
      ctx.fillStyle = g;
      ctx.fillRect(0, band[0], W, wall);
    });
    // Schraffur wie in einer technischen Zeichnung
    ctx.save();
    ctx.beginPath(); ctx.rect(0, cy - R - wall, W, wall); ctx.rect(0, cy + R, W, wall); ctx.clip();
    ctx.strokeStyle = 'rgba(9, 71, 118, .16)'; ctx.lineWidth = 1;
    for (let x = -H; x < W + H; x += 9) { ctx.beginPath(); ctx.moveTo(x, cy + R + wall); ctx.lineTo(x + 2 * R + 2 * wall, cy - R - wall); ctx.stroke(); }
    ctx.restore();
    // Muffen (Verbindungen)
    const seg = Math.max(260, W / 4);
    for (let x = seg * 0.75; x < W; x += seg) {
      [[cy - R - wall * 1.45, wall * 1.45], [cy + R, wall * 1.45]].forEach(function (b) {
        const g = ctx.createLinearGradient(x, 0, x + 26, 0);
        g.addColorStop(0, '#c5d3de'); g.addColorStop(.5, '#f4f7fa'); g.addColorStop(1, '#b3c4d1');
        ctx.fillStyle = g; ctx.fillRect(x, b[0], 26, b[1]);
      });
    }
    // feine Kanten
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, cy - R - wall + .5); ctx.lineTo(W, cy - R - wall + .5); ctx.stroke();
    ctx.strokeStyle = 'rgba(0, 20, 40, .35)';
    ctx.beginPath(); ctx.moveTo(0, cy - R - .5); ctx.lineTo(W, cy - R - .5); ctx.moveTo(0, cy + R + .5); ctx.lineTo(W, cy + R + .5); ctx.stroke();
  }

  // ---------- Physik der Brocken ----------
  function update(t, dt) {
    const tip = nozzleX(t) - 6;
    if (jetsOn(t)) {
      clog.forEach(function (p) {
        if (!p.gone && p.x > tip - R * 0.45) {
          p.gone = true;
          debris.push({ x: p.x, y: p.y, r: p.r * 0.7, c: p.c, vx: -40 - Math.random() * 120, vy: (Math.random() - .5) * 160, life: 1.6 + Math.random() * .8 });
        }
      });
    }
    const s = dt / 1000;
    debris.forEach(function (p) {
      p.vx += (flowSpeed(p.x, t) * 1.3 - p.vx) * Math.min(1, s * 2.2);   // Wasser nimmt die Brocken mit
      p.vy += 140 * s;                                                      // etwas Schwerkraft
      p.x += p.vx * s; p.y += p.vy * s;
      const floor = cy + R - p.r, ceil = cy - R + p.r;
      if (p.y > floor) { p.y = floor; p.vy *= -0.3; }
      if (p.y < ceil) { p.y = ceil; p.vy *= -0.3; }
      p.life -= s * 0.55;
    });
    debris = debris.filter((p) => p.life > 0 && p.x < W + 20);
    streaks.forEach(function (st) {
      st.x += flowSpeed(st.x, t) * s;
      if (st.x > W + 30) st.x = -30;
    });
  }

  function setStep(t) {
    const i = t < T.nozzleIn ? 0 : t < T.release + 700 ? 1 : 2;
    steps.forEach((el) => el.classList.toggle('is-active', Number(el.dataset.step) === i));
    steps.forEach((el) => el.classList.toggle('is-done', Number(el.dataset.step) < i));
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    drawPipeBack();
    drawWater(t);
    drawClog();
    drawDebris();
    drawNozzle(t);
    drawWalls();
  }

  // ---------- Ablauf ----------
  let start = null, last = null, running = false, visible = true, finished = false;

  function frame(now) {
    if (start === null) { start = now; last = now; }
    const t = now - start;
    update(t, Math.min(50, now - last));
    last = now;
    draw(t); setStep(t);
    if (t < T.end && visible) requestAnimationFrame(frame);
    else { running = false; if (t >= T.end) { finished = true; replay.hidden = false; } }
  }

  function play() {
    buildClog(); debris = []; start = null; finished = false; replay.hidden = true;
    if (!running) { running = true; requestAnimationFrame(frame); }
  }

  function showFinal() {                // Endzustand ohne Bewegung
    clog.forEach((p) => p.gone = true); debris = [];
    draw(T.end); setStep(T.end);
  }

  layout();
  if (reduceMotion) { showFinal(); }
  else {
    draw(0); setStep(0);
    // erst starten, wenn das Rohr im Bild ist
    const io = new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible && !running && !finished) play();   // auch neu starten, wenn mittendrin weggescrollt wurde
    }, { threshold: 0.35 });
    io.observe(canvas);
  }

  replay.addEventListener('click', play);

  let resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      const wasDone = !running;
      layout();
      if (wasDone || reduceMotion) showFinal();
    }, 150);
  });
})();
