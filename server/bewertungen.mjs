// Kleiner Server-Baustein: holt bei jedem Aufruf die aktuellen Google-Bewertungen
// (Bewertung, Anzahl, bis zu 5 Rezensionen) über die Google Places API (New).
//
// Warum über den eigenen Server und nicht direkt im Browser?
//  - Der API-Schlüssel bleibt geheim.
//  - Besucher verbinden sich nicht mit Google → kein Cookie-Banner nötig.
//
// Google erlaubt nicht, Bewertungen zwischenzuspeichern. Deshalb wird jedes Mal live
// gefragt. Damit keine Kosten entstehen, gibt es ein Tageslimit (Standard 32 Abrufe,
// das sind rund 990 im Monat, Google schenkt 1.000 im Monat).
//
// Start:  GOOGLE_PLACES_API_KEY=... GOOGLE_PLACE_ID=... node server/bewertungen.mjs
// Benötigt Node 18 oder neuer, keine weiteren Pakete.

import http from 'node:http';

const KEY = process.env.GOOGLE_PLACES_API_KEY;
const PLACE_ID = process.env.GOOGLE_PLACE_ID;
const PORT = Number(process.env.PORT || 3105);
const DAILY_LIMIT = Number(process.env.DAILY_LIMIT || 32);

if (!KEY || !PLACE_ID) {
  console.error('GOOGLE_PLACES_API_KEY und GOOGLE_PLACE_ID müssen gesetzt sein.');
  process.exit(1);
}

// Tageszähler: wird um Mitternacht zurückgesetzt
let day = new Date().toDateString();
let usedToday = 0;
function allowCall() {
  const today = new Date().toDateString();
  if (today !== day) { day = today; usedToday = 0; }
  if (usedToday >= DAILY_LIMIT) return false;
  usedToday++;
  return true;
}

async function fetchFromGoogle() {
  const url = `https://places.googleapis.com/v1/places/${encodeURIComponent(PLACE_ID)}?languageCode=de`;
  const res = await fetch(url, {
    headers: {
      'X-Goog-Api-Key': KEY,
      // nur diese Felder abfragen (bestimmt auch den Preis)
      'X-Goog-FieldMask': 'rating,userRatingCount,reviews,googleMapsUri'
    },
    signal: AbortSignal.timeout(6000)
  });
  if (!res.ok) throw new Error(`Google antwortet mit ${res.status}`);
  const d = await res.json();

  // Nur weitergeben, was die Seite braucht. Autorenname und Link müssen laut Google angezeigt werden.
  return {
    rating: d.rating ?? null,
    count: d.userRatingCount ?? 0,
    url: d.googleMapsUri ?? null,
    reviews: (d.reviews || []).map((r) => ({
      author: r.authorAttribution?.displayName || 'Google-Nutzer',
      authorUrl: r.authorAttribution?.uri || null,
      rating: r.rating ?? null,
      text: r.originalText?.text || r.text?.text || '',
      time: r.relativePublishTimeDescription || '',
      url: r.googleMapsUri || null
    }))
  };
}

// Kommen mehrere Besucher gleichzeitig, teilen sie sich einen laufenden Abruf
let inFlight = null;

const server = http.createServer(async (req, res) => {
  const send = (status, body) => {
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    });
    res.end(JSON.stringify(body));
  };

  if (req.method !== 'GET' || !req.url.startsWith('/api/bewertungen')) return send(404, { error: 'not found' });

  if (!inFlight) {
    if (!allowCall()) return send(503, { error: 'Tageslimit erreicht' });
    inFlight = fetchFromGoogle().finally(() => { inFlight = null; });
  }
  try {
    send(200, await inFlight);
  } catch (err) {
    console.error(new Date().toISOString(), err.message);
    send(502, { error: 'Bewertungen gerade nicht verfügbar' });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Bewertungen-Server läuft auf http://127.0.0.1:${PORT}/api/bewertungen (Limit ${DAILY_LIMIT}/Tag)`);
});
