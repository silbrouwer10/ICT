# /js/admin — Beheerderspaneel

Pagina: `/beheer.html`. Alle acties lopen via `getSync()` (demo of Supabase).

| Bestand | Functie |
| --- | --- |
| `admin-app.js` | Docentlogin (Supabase Auth of demo-wachtwoord), tabs |
| `live-control.js` | Pauzeknop "Kijk op het bord" (alle klassen of één klas), geluidsslot, Thuis-modus, les-modus en fase |
| `klassen.js` | Klassen en schuilnamen: toevoegen (bulk/plakken/genereren), blokkeren, heractiveren, archiveren, nieuwe code |
| `exit-inbox.js` | Exit-tickets per klas en les, gevoel, vragen om uitleg, wie nog niet inleverde, wie vastloopt |
| `export.js` | CSV/JSON-export zonder codes |
| `schuilnamen.js` | Generator en parser voor schuilnamen |
| `util.js` | CSV (met bescherming tegen formule-injectie), veldnamen, datums |
