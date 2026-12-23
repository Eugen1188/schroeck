# Schröck Rohrreinigung – Website

Neue einseitige Firmenwebsite. Ersetzt die bisherige Jimdo-Seite
(schrock-rohrreinigung-and-hausmeisterservice.jimdosite.com).

## Technik

Bewusst schlicht: reines HTML, CSS und JavaScript, kein Framework, kein Build-Schritt.
Die Seite kann direkt als statische Dateien auf den Server (z. B. Nginx) gelegt werden.

```
index.html          Seite
css/style.css       Gestaltung (Design-Tokens oben in :root)
js/main.js          Header: Schatten beim Scrollen, mobiles Menü
assets/img/         Logo (freigestellt), Favicons
assets/fonts/       Bricolage Grotesque, lokal eingebunden (OFL-Lizenz)
```

Die Schrift wird lokal ausgeliefert und **nicht** von Google Fonts geladen –
das vermeidet die bekannte DSGVO-Problematik.

## Lokal ansehen

```bash
python3 -m http.server 8000
# dann http://localhost:8000 öffnen
```

(Direkt per Doppelklick geht auch, nur die Schrift wird dann evtl. nicht vorgeladen.)

## Gestaltung

- Leistung: nur Rohr- und Kanalreinigung; Logo im Header als Wortmarke ohne veraltete Unterzeile
- Startbereich dunkel (Navy), Hauptanimation **„Rohr wird frei"** (`js/rohr-animation.js`, Canvas):
  Stau vor der Verstopfung → Hochdruckdüse → Wasser fließt. Startet, wenn sie im Bild ist,
  läuft einmal (ca. 9 s), danach Button „Nochmal ansehen". Bei „Bewegung reduzieren" nur Endbild.
- Schrift: Instrument Sans, lokal eingebunden

## Bilder

Alle Fotos liegen in `assets/img/foto/`, mit einheitlichem Farb-Look (leicht entsättigt, Schatten Richtung Navy).
**Alle aktuellen Fotos sind Platzhalter** (im Browser mit „Platzhalterbild" markiert) und dürfen so nicht live gehen.
Sie stammen aus Hersteller- und KI-Bildern und werden durch echte Fotos des Betriebs ersetzt:

| Datei | Wo | Ersetzen durch |
|---|---|---|
| `hero-desktop.webp` (2400 × 1000) | Startbereich Desktop | Breitbild, Inhaber + Wagen in der **rechten** Hälfte, links ruhiger Hintergrund für den Text |
| `hero-mobil.webp` (1140 × 855, 4:3) | Startbereich Handy | Ausschnitt mit Inhaber und Wagen, mittig |
| `spirale-haende.webp` | Leistungen, Bild 1 | Hände an der eigenen Spiralmaschine |
| `schacht-kamera.webp` | Leistungen Bild 2, Kamera-Collage | Hochdruckspülgerät am Schacht |
| `kamera-monitor.webp` | Leistungen Bild 3 | eigener Kamera-Monitor |
| `kamerabild-rohr.webp` | Kamera-Abschnitt | echtes Kamerabild aus einem Einsatz |
| (Porträt) | Über uns | Porträt in Arbeitskleidung, Hochformat 4:5 |

Nach dem Austausch die `<span class="ph-tag">` im HTML entfernen.

## Gestaltung (Stand 13.12.2026, nach Referenzentwürfen des Kunden)

- Kräftiger Stil: Schrift Plus Jakarta Sans (fett), Markenblau `#1a74e8` als Akzent, Nachtblau `#0a1a2e` für dunkle Flächen
- Startbereich: Vollbild-Foto mit Verlauf, Überschrift mit blauem Akzent, zwei große Buttons, Vertrauensleiste (Google-Wertung nur mit echten Daten)
- Leistungskarten ragen über den Startbereich
- „Ihr zuverlässiger Partner vor Ort": Inhaber mit verschränkten Armen vor dem Wagen, schräge Kante
- Bildergalerie, Rohr-frei-Animation, Kamera-Inspektion, Preiskarten, Bewertungs-Karussell, FAQ, blauer Abschluss
- Icons teils aus dem gelieferten Icon-Set (`assets/img/icons/`, per CSS-Maske eingefärbt)
- Alle Fotos sind KI-/Fremdbilder als **Platzhalter** und werden durch eigene (KI-bearbeitete) Fotos ersetzt

## Google-Bewertungen (live)

Emblem im Startbereich und Karussell im Abschnitt „Was Kunden sagen" holen ihre Daten von
`/api/bewertungen`. Das liefert `server/bewertungen.mjs` (Node 18+, keine Pakete).
Ohne Daten bleiben Emblem und Abschnitt unsichtbar. Layout ansehen: `index.html?vorschau=bewertungen`.

Regeln von Google, die der Aufbau einhält:
- höchstens 5 Rezensionen pro Abruf (Google wählt nach Relevanz)
- kein Zwischenspeichern der Inhalte → jeder Seitenaufruf fragt live
- Google-Logo und Autorname werden angezeigt, Links führen zu Google

Kosten: Abruf mit Rezensionen = SKU „Place Details Enterprise + Atmosphere", 1.000 Abrufe/Monat frei.
Der Server begrenzt auf 32 Abrufe pro Tag (`DAILY_LIMIT`), damit bleibt es kostenlos.
Zusätzlich im Google-Cloud-Projekt ein Tageskontingent setzen.

Einrichten:
1. Google-Cloud-Projekt anlegen, Abrechnung aktivieren, „Places API (New)" aktivieren
2. API-Schlüssel erstellen, auf „Places API (New)" beschränken
3. Place ID des Unternehmensprofils heraussuchen (Place ID Finder von Google)
4. Dienst starten, z. B. als systemd-Unit:

```ini
[Service]
Environment=GOOGLE_PLACES_API_KEY=...
Environment=GOOGLE_PLACE_ID=...
Environment=DAILY_LIMIT=32
ExecStart=/usr/bin/node /var/www/schroeck/server/bewertungen.mjs
Restart=always
```

5. Nginx weiterleiten:

```nginx
location /api/bewertungen { proxy_pass http://127.0.0.1:3105; }
location /server/ { deny all; }
```

## SEO

- H1 mit Leistung + Ort, Title und Description mit Ort und Telefonnummer
- strukturierte Daten (Plumber / LocalBusiness) mit Adresse, Öffnungszeiten, Leistungen
- Häufige Fragen als eigener Abschnitt
- `robots.txt`, `sitemap.xml`, Open-Graph-Bild (`assets/img/og-bild.jpg`)
- **TODO nach Domain-Kauf:** `DOMAIN` in index.html (canonical, og), robots.txt, sitemap.xml ersetzen

## Stand

- [x] Startbereich mit Rohr-Animation, Sicher beauftragen, Leistungen, Ablauf, Preise,
      Über uns, Bewertungen (live), Fragen, Kontakt, Impressum, Datenschutz
- [ ] Fotos (Inhaber, Firmenwagen, Einsätze)
- [ ] Google-Cloud-Schlüssel + Place ID → Bewertungen aktivieren
- [ ] Domain, E-Mail, MwSt.-Hinweis, Einsatzgebiet

## Foto einsetzen

In `index.html` im Abschnitt „Über uns" das `<div class="about__placeholder">` durch ein `<img>` ersetzen
(Beispiel steht als Kommentar direkt darüber). Format 4:5, z. B. 800 × 1000 px als WebP.

## Automatisches Veröffentlichen (GitHub Actions)

Bei jedem Push auf `main` lädt `.github/workflows/deploy.yml` die Seite per rsync nach `/var/www/schroeck` auf den Hetzner-Server.
Was nicht hochgeladen wird, steht in `.deployignore` (u. a. `server/`, `README.md`).
Solange die Secrets fehlen, wird der Schritt übersprungen (kein Fehler).
Manuell starten: GitHub → Actions → „Auf Server veröffentlichen“ → Run workflow.

> **Achtung vor dem echten Start:** In `js/google-bewertungen.js` steht `PLATZHALTER_ANZEIGEN = true`.
> Solange keine Live-Daten von Google kommen, zeigt das Karussell deshalb als „Beispiel“ markierte Platzhalter.
> Vor dem Livegang mit eigener Domain: Live-Daten einrichten oder auf `false` setzen.

> **Impressum & Datenschutz** liegen vorübergehend als Entwurf in `_entwurf/` und werden nicht hochgeladen.
> Vor dem Livegang mit Domain: Daten eintragen, zurück ins Hauptverzeichnis verschieben und im Footer wieder verlinken.
