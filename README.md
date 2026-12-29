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

De site draait **live op Supabase**. Op `http://localhost` staat hij in een oefenmodus (alles in `localStorage`): leerlingcode `101` tot en met `106`, docentwachtwoord `demo` op `/beheer.html`.

## Wat er nu werkt

| Leerling (`index.html`) | Docent (`beheer.html`) |
| --- | --- |
| Inloggen in één stap: eigen code van 3 cijfers en twee plaatjes, daarna "Ben jij dit?" | Les: les starten, pauzeknop "Kijk op het bord" voor één klas of alle klassen, en zien wie waar is, op één scherm |
| Startscherm met "dit kun je nu doen" en een menu met vier knoppen: Start, Spellen (ook Duel en Arcade), Missies en Maken. Tijdens een les staat alleen de les op Start | Geluid en video met één schakelaar (geluidsslot en Thuis-modus samen) |
| Mijn figuur, via je figuur rechtsboven: figuren, skins, extra's en achtergronden (geen mensen), vrij per level of uit een lootbox | De volgende les staat klaar. Met één klik naar het exit-ticket |
| Links van de docent verschijnen meteen in beeld en staan daarna bovenin | Deel een link met één klas of alle klassen: een site of een onderdeel van het platform |
| Munten (1 per XP, 25 per exit-ticket) en lootboxes met open kansen | Klassen en schuilnamen beheren, ook in bulk of gegenereerd; codes zien, nieuwe code, inlogkaartjes printen; blokkeren, heractiveren, archiveren |
| 30 lessen voor het hele jaar, met extra uitdagingen na elke les | In de les: live overzicht van wie waar is, wie vastloopt en wie hulp vraagt |
| Voor jou: kies uit 36 hobby's en 11 leerwensen, en zie meteen welke spellen, missies en makers erbij horen (de keuze blijft op het apparaat) | |
| 24 spellen op vier niveaus, De Datatoren (elke etage moeilijker), duels op schuilnaam en elke dag drie missies | Schooljaar afsluiten: leerlingen doorzetten naar een nieuwe klas of verwijderen |
| Vaardighedenkaart per kerndoel | Leerdoelen-overzicht per klas; Beveiliging met tweede inlogstap, plaatjes en logboek |
| Mijn stijl: kleuren, grotere en duidelijke letters, contrast, rustig beeld, voorlezen | |
| Te installeren als app; opent ook bij haperende wifi | |
| Missies: web-missies op echte externe sites, met bewijs dat op het apparaat wordt nagekeken | Live stelling op het bord (anonieme stippen) en een klasdoel in sterren |
| Maken: Pixelstudio (GIF), Beatlab (WAV) en Webstudio (HTML en CSS) | |
| Exit-ticket in 60 seconden | Exit-ticket inbox: wie leverde in, gevoel, wat ze nodig hebben, wie vastloopt |
| Privacy-uitleg voor leerlingen | Export als CSV of JSON (zonder codes) |

In de **oefenmodus** op localhost staat alles in de browser van één apparaat. Zo kun je bouwen en testen zonder de echte klassen te raken. Met `?live` achter het adres gebruik je op localhost toch de echte database.

> Stap-voor-stap met schermnamen: [docs/handleiding-online-zetten.md](docs/handleiding-online-zetten.md)

## Online zetten op GitHub Pages (gratis)

1. Ga in deze repository naar **Settings → Pages** en kies bij *Source* **GitHub Actions**.
2. Merge naar `main`. De workflow `.github/workflows/pages.yml` controleert het module-register en publiceert de site.
3. De URL verschijnt in de workflow-run (meestal `https://<gebruikersnaam>.github.io/ICT/`).

## Supabase koppelen (gratis, voor live klasbeheer)

1. Maak een project op [supabase.com](https://supabase.com) in een **EU-regio**.
2. Open **SQL Editor**, plak de inhoud van `supabase/schema.sql` en voer uit. Doe daarna hetzelfde met `supabase/links.sql` (links delen met de klas) en `supabase/feedback.sql` (feedbackknop). Na een update van de site draai je ze opnieuw; bestaande gegevens blijven staan.
3. Maak onder **Authentication → Users** een account voor jezelf aan (e-mail + wachtwoord) en voer daarna in de SQL Editor uit:
   ```sql
   insert into public.teachers (user_id, display_name)
   select id, 'Docent' from auth.users where email = 'jouw@school.nl';
   ```
4. Zet onder **Authentication → Providers → Email** "Allow new users to sign up" uit, zodat niemand zelf een account kan maken.
5. Kopieer onder **Project Settings → API** de *Project URL* en de *anon public key* naar `js/core/config.js` en zet `mode: 'supabase'`. Gebruik nooit de `service_role` key in de frontend.

## Testen

```sh
tests/e2e/alles.sh                      # elk scherm, elk spel, elke les (oefenmodus, met Playwright)
node tests/e2e/hobby.test.mjs           # speelt de spellen en makers per hobby echt uit
node tests/e2e/les.test.mjs             # speelt een les na met docent en leerling
node tests/e2e/puzzels.test.mjs         # duizenden puzzels: is elke puzzel op te lossen?
PGHOST=localhost PGUSER=postgres tests/db/run.sh                                  # database en rechten
PGHOST=localhost PGUSER=postgres POSTGREST=postgrest node tests/e2e/database.test.mjs  # hele keten
```

GitHub draait dit bij elk pull request. Nooit testen tegen de echte database.

## Een game toevoegen

Zie [js/modules/README.md](js/modules/README.md). Kort: één bestand in `js/modules/`, één regel in `js/data/module-register.js`, en `node tools/check-register.mjs` moet groen zijn.

## Een figuur, skin of ander item toevoegen

Voeg het item toe in `js/core/catalog.js` (en de tekening in `js/core/avatar.js` voor een nieuw figuur of extra). Draai daarna `node tools/genereer-items-sql.mjs`, zodat `supabase/schema.sql` dezelfde items kent, en draai het schema opnieuw in Supabase. De CI controleert dat die twee gelijk zijn.

## Mappen

| Map | Inhoud |
| --- | --- |
| `css/` | design tokens, layout, overlay |
| `js/core/` | sync-adapter, live klasstatus, module-loader, filters, router, thema |
| `js/admin/` | beheerderspaneel |
| `js/views/` | schermen van de leerling-app |
| `js/data/` | web-missies (`missies.js`), films (`videos.js`), leerdoelen, hobby's, leerwensen, module-register, lessen |
| `js/data/werelden.js` | eigen inhoud voor elke losse hobby: stappenplan, metingen, winkel, app en plaatje |
| `js/core/aanbod.js` | rekent uit wat er is per hobby, leerwens en leerdoel, met het minimum dat `check-register.mjs` bewaakt |
| `js/makers/` | werkplaatsen van het Maaklab; toevoegen via `js/data/makers.js` |
| `js/modules/` | games en Web-Missies (Fase 3) |
| `supabase/` | database-schema met RLS |
| `tools/` | controles en generators |

Leerlinglijsten (xlsx/csv) horen niet in deze repo; `.gitignore` en de workflow houden ze buiten.
