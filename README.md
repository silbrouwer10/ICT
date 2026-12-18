# ICTassen

Een online ontdekplatform voor digitale geletterdheid in de brugklas. Geen quizzen, maar games, simulaties en Web-Missies, gekoppeld aan de SLO-conceptkerndoelen en aan wat leerlingen zelf vet vinden.

- Ontwerp, game-concepten en datamodel: [docs/fase-1-ontwerp.md](docs/fase-1-ontwerp.md)
- Privacy en pseudonimisering: [docs/privacy-docent.md](docs/privacy-docent.md)

## Lokaal bekijken

Er is geen build-stap. Start een simpele webserver in deze map (ES-modules werken niet via `file://`):

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

Standaard draait de site in **demo-modus** (alles in `localStorage`). Demo-klas H1A heeft schuilnamen met code `123`; het demo-docentwachtwoord is `demo`.

## Online zetten op GitHub Pages (gratis)

1. Ga in deze repository naar **Settings → Pages** en kies bij *Source* **GitHub Actions**.
2. Merge naar `main`. De workflow `.github/workflows/pages.yml` controleert het module-register en publiceert de site.
3. De URL verschijnt in de workflow-run (meestal `https://<gebruikersnaam>.github.io/ICT/`).

## Supabase koppelen (gratis, voor live klasbeheer)

1. Maak een project op [supabase.com](https://supabase.com) in een **EU-regio**.
2. Open **SQL Editor**, plak de inhoud van `supabase/schema.sql` en voer uit.
3. Maak onder **Authentication → Users** een account voor jezelf aan (e-mail + wachtwoord) en voer daarna in de SQL Editor uit:
   ```sql
   insert into public.teachers (user_id, display_name)
   select id, 'Docent' from auth.users where email = 'jouw@school.nl';
   ```
4. Zet onder **Authentication → Providers → Email** "Allow new users to sign up" uit, zodat niemand zelf een account kan maken.
5. Kopieer onder **Project Settings → API** de *Project URL* en de *anon public key* naar `js/core/config.js` en zet `mode: 'supabase'`. Gebruik nooit de `service_role` key in de frontend.

## Een game toevoegen

Zie [js/modules/README.md](js/modules/README.md). Kort: één bestand in `js/modules/`, één regel in `js/data/module-register.js`, en `node tools/check-register.mjs` moet groen zijn.

## Mappen

| Map | Inhoud |
| --- | --- |
| `css/` | design tokens, layout, overlay |
| `js/core/` | sync-adapter, live klasstatus, module-loader, filters, router, thema |
| `js/admin/` | beheerderspaneel (Fase 2) |
| `js/data/` | leerdoelen, hobby's, leerwensen, module-register, lessen |
| `js/modules/` | games en Web-Missies (Fase 3) |
| `supabase/` | database-schema met RLS |
| `tools/` | controles en generators |

Leerlinglijsten (xlsx/csv) horen niet in deze repo; `.gitignore` en de workflow houden ze buiten.
