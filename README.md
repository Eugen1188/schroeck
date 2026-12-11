# Schröck Rohrreinigung & Hausmeisterservice – Website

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

- Farben aus dem Logo: Navy `#094776`, Grün `#489439`, Wasser `#2a86c8`
- Hintergrund: kühles Fliesenweiß mit dezentem Fugenraster
- Erkennungszeichen: das **Ö aus dem Logo als Fotorahmen** (Rohrring mit Muffen,
  Wasser und Umlautpunkten). Beim Laden wird der Ring einmal gezogen und das
  Wasser steigt – bei „Bewegung reduzieren" im System entfällt die Animation.

## Stand

- [x] Header: Notdienst-Leiste, Navigation (sticky), mobiles Menü
- [x] Hero mit Telefon-Button und Preisen
- [ ] Foto Inhaber in Arbeitskleidung + Firmenwagen (Platzhalter im Ö-Rahmen)
- [ ] Abschnitte Rohrreinigung, Hausmeisterservice, Preise, Kontakt
- [ ] Impressum, Datenschutz

## Foto einsetzen

In `index.html` die Gruppe `<g class="pipe-o__placeholder">…</g>` ersetzen durch:

```html
<image href="assets/img/inhaber.webp" x="57" y="127" width="286" height="286"
       preserveAspectRatio="xMidYMid slice"/>
```
