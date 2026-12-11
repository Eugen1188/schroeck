// Echte Kundenbewertungen hier eintragen. Solange die Liste leer ist,
// bleibt der Abschnitt "Was Kunden sagen" auf der Seite unsichtbar.
//
// Nur echte Bewertungen übernehmen, Text unverändert, mit Quelle.
// Beispiel für einen Eintrag:
//
// {
//   name: 'Vorname N.',      // so, wie er auf der Plattform steht
//   sterne: 5,               // 1 bis 5
//   text: 'Originaltext der Bewertung',
//   datum: 'Oktober 2026',
//   quelle: 'Google'
// },

window.BEWERTUNGEN = {
  // Wird über der Liste angezeigt, z. B. 'Aus unseren Google-Bewertungen'
  quelle: '',
  // Link zum Profil auf der Plattform (optional), z. B. Google-Unternehmensprofil
  link: '',
  liste: [
  ]
};
