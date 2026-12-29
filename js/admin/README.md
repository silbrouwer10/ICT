# /js/admin — Beheerderspaneel

Pagina: `/beheer.html`. Alle acties lopen via `getSync()` (demo of Supabase).

| Bestand | Functie |
| --- | --- |
| `admin-app.js` | Docentlogin (Supabase Auth of demo-wachtwoord), tabs |
| `live-control.js` | Het scherm Les: les starten, exit-ticket, pauzeknop "Kijk op het bord", geluid, en onder Meer speeltijd, duels, stelling en klasdoel |
| `klaskeuze.js` | Onthoudt met welke klas je bezig bent, voor alle tabs |
| `deel-link.js` | Link delen met een klas of alle klassen, weghalen en opnieuw delen |
| `klassen.js` | Klassen en schuilnamen: toevoegen (bulk/plakken/genereren), blokkeren, heractiveren, archiveren, nieuwe code |
| `exit-inbox.js` | Exit-tickets per klas en les, gevoel, vragen om uitleg, wie nog niet inleverde, wie vastloopt |
| `feedback-inbox.js` | Feedback over het platform: per soort en per pagina, afvinken, verwijderen, CSV |
| `lesoverzicht.js` | In de les: live waar iedereen is, wie vastloopt, wie hulp vraagt. Namen te verbergen voor op het bord |
| `jaarovergang.js` | Schooljaar afsluiten: per leerling doorzetten of verwijderen |
| `voortgang.js` | Voortgang per les, spel, ontdekking en leerdoel |
| `beveiliging.js` | Tweede inlogstap (TOTP), plaatjes bij het inloggen, logboek |
| `export.js` | CSV/JSON-export zonder codes |
| `schuilnamen.js` | Generator en parser voor schuilnamen |
| `util.js` | CSV (met bescherming tegen formule-injectie), veldnamen, datums |
