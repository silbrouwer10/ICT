# /js/admin — Beheerderspaneel (Fase 2)

Wordt in Fase 2 gebouwd op de bestaande sync-adapter (`/js/core/sync-adapter.js`). Gepland:

| Bestand | Functie |
| --- | --- |
| `admin-app.js` | Docentlogin (Supabase Auth of demo-wachtwoord), navigatie |
| `klassen.js` | Klassen en schuilnamen toevoegen, ook in bulk via plakken/CSV; blokkeren, heractiveren, archiveren |
| `live-control.js` | Pauzeknop "Kijk op het bord" (alle klassen of één klas), geluidsslot, Thuis-modus vrijgeven, lesfase |
| `exit-inbox.js` | Exit-tickets per klas en les, wie vastloopt, welke onderwerpen extra uitleg vragen |
| `export.js` | CSV/JSON-export (zonder pincodes) |

Alle docentacties lopen via `getSync()`; de adapter-methodes staan al klaar (`teacherLogin`, `setClassroomState`, `addStudents`, ...).
