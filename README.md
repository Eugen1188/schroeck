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

- Leistung: nur noch Rohr- und Kanalreinigung (Hausmeister- und Reinigungsservice entfallen)
- Logo im Header als Wortmarke ohne Unterzeile, weil die Unterzeile „& Hausmeisterservice" nicht mehr stimmt
- Farben aus dem Logo: Navy `#094776` (Hauptfarbe), Grün `#489439` nur als Akzent
- Schrift: Instrument Sans (Überschriften leicht schmal geschnitten)
- Erkennungszeichen: **Blick einer Inspektionskamera ins Rohr** (per JS gezeichnet).
  Beim Laden fährt die Kamera einmal vorwärts, der Meterzähler läuft mit.
  Bei „Bewegung reduzieren" im System steht das Bild still.

## Stand

- [x] Header, Hero mit Kamerablick
- [x] Sicher beauftragen (Zusagen statt erfundener Siegel)
- [x] Leistungen, Ablauf, Preise mit Beispielrechnung, Über uns, Kontakt, Footer
- [x] Anruf-Leiste unten auf dem Handy
- [x] Impressum und Datenschutz (gelb markierte Lücken füllen!)
- [ ] Foto Inhaber (Platzhalter in „Über uns")
- [ ] Echte Bewertungen in `js/bewertungen.js` eintragen
- [ ] MwSt.-Hinweis bei den Preisen, E-Mail-Adresse

## Bewertungen eintragen

In `js/bewertungen.js` die Liste füllen. Ist sie leer, bleibt der Abschnitt unsichtbar.
Layout ohne Daten ansehen: `index.html?vorschau=bewertungen`.
Nur echte Bewertungen übernehmen, Text unverändert, mit Quelle.

## Foto einsetzen

In `index.html` im Abschnitt „Über uns" das `<div class="about__placeholder">` durch ein `<img>` ersetzen
(Beispiel steht als Kommentar direkt darüber). Format 4:5, z. B. 800 × 1000 px als WebP.
