# Handleiding: ICTassen gratis online zetten

Twee delen. Deel A zet de website online (GitHub Pages). Deel B koppelt de gratis database (Supabase), zodat pauzeknop, geluidsslot, blokkeren en exit-tickets werken op alle laptops tegelijk.
> **Stand december 2026: de site staat live en is gekoppeld aan de database.** Je hebt deel A en B alleen nog nodig als je opnieuw begint, bijvoorbeeld op een andere school. Ga voor het gebruik naar B5.

Reken op 15 minuten voor A en 20 minuten voor B.

---

## Deel A — Website op GitHub Pages

1. **Standaardbranch op `main` zetten.** Ga in de repository naar *Settings → General*. Kies bij *Default branch* het wissel-icoon, selecteer `main` en bevestig.
2. **Pages aanzetten.** Ga naar *Settings → Pages*. Kies bij *Build and deployment → Source* de optie **GitHub Actions**.
3. **Branch toestaan (alleen als stap 4 faalt met "not allowed to deploy").** Ga naar *Settings → Environments → github-pages*. Zet bij *Deployment branches and tags* een regel voor `main`.
4. **Publiceren.** Elke merge naar `main` start de workflow *Controleren en publiceren*. Je kunt hem ook zelf starten via *Actions → Controleren en publiceren → Run workflow*.
5. **Adres.** Na een groene run staat de site op `https://<gebruikersnaam>.github.io/<repository>/`. Het beheerderspaneel staat op hetzelfde adres + `beheer.html`.

> Tip: zet het adres als snelkoppeling in de ELO of als QR-code op het bord. Het beheeradres hoef je niet te delen met leerlingen; zonder docentaccount komen ze er toch niet in.

---

## Deel B — Database op Supabase

### 1. Project aanmaken
1. Maak een gratis account op [supabase.com](https://supabase.com) (met je school-e-mail).
2. Klik op *New project*. Kies een naam (bijv. `ictassen`), een sterk databasewachtwoord (bewaar het in je wachtwoordmanager) en als regio **een EU-regio (bijv. Frankfurt)**.
3. Wacht tot het project klaar is (1 à 2 minuten).

### 2. Tabellen en beveiliging installeren
1. Open in Supabase *SQL Editor → New query*.
2. Plak de volledige inhoud van [`supabase/schema.sql`](../supabase/schema.sql) en klik op *Run*. Doe daarna hetzelfde met [`supabase/links.sql`](../supabase/links.sql) (links delen met de klas) en [`supabase/feedback.sql`](../supabase/feedback.sql) (feedbackknop).
3. Je ziet "Success". Het script kun je later opnieuw draaien bij een update; bestaande gegevens blijven staan.


### 3. Jezelf docent maken
1. Ga naar *Authentication → Users → Add user → Create new user*. Vul je e-mail en een sterk wachtwoord in en vink *Auto Confirm User* aan.
2. Ga terug naar de *SQL Editor* en voer uit (met jouw e-mailadres):
   ```sql
   insert into public.teachers (user_id, display_name)
   select id, 'Docent' from auth.users where email = 'jouw@school.nl';
   ```
3. Ga naar *Authentication → Sign In / Providers → Email* en zet **Enable Email provider** aan (anders kun jij niet inloggen) en **Allow new users to sign up** uit. Dan kan niemand anders een account maken.

### 4. De website koppelen
1. Ga naar *Project Settings → API Keys*. Kopieer de **Project URL** (zonder `/rest/v1/` erachter) en de **publishable key**.
2. Zet ze in GitHub in `js/core/config.js` bij `supabase: { url, anonKey }`.
3. Commit naar `main`. Na een minuut staat de gekoppelde versie online.

> De publishable key mag openbaar zijn: de beveiliging zit in de database (Row Level Security). Zet **nooit** de `service_role` of secret key in de website.

### 5. Klassen en leerlingen
1. Open `…/beheer.html` en log in met je docentaccount.
2. Onder **Klassen** staan A1A, A1B+G1A, H1A en H1B al klaar. Kies een klas, klik *Genereer schuilnamen* (of plak je eigen lijst, één naam per regel) en *Toevoegen*. Elke leerling krijgt automatisch een eigen code van 3 cijfers.
3. Er wordt meteen een CSV gedownload met schuilnamen en codes. **Vul daar lokaal de echte namen in en bewaar het bestand alleen op een beveiligde schoolschijf.** De codes blijven in het beheerpaneel zichtbaar; met *Nieuwe code* vervang je er één.
4. Klik *Inlogkaartjes* en dan *Printen*. Knip de kaartjes uit en geef elke leerling het eigen kaartje. Leerlingen tikken hun code en twee plaatjes in en klikken op *Ja, dat ben ik*.

### 6. Je account extra beveiligen
1. Ga in het beheerpaneel naar **Beveiliging** en klik op *Zet de tweede stap aan*.
2. Scan de QR-code met een app zoals Google Authenticator, Microsoft Authenticator of je wachtwoordmanager.
3. Vul de code van 6 cijfers in. Voortaan vraagt het paneel die code na je wachtwoord.

Telefoon kwijt? Verwijder de tweede stap in Supabase onder *Authentication → Users → jouw account* en stel hem opnieuw in.

### 7. Testen in de les
- Open de site op twee apparaten: één als leerling, één als docent.
- Kies in **Les** je klas en druk op *Zet op pauze*. Binnen een paar seconden staat het leerlingscherm op pauze.
- Blokkeer een testleerling onder **Klassen**: binnen 30 seconden is die uitgelogd.

---

## Onderhoud

| Wanneer | Wat |
| --- | --- |
| Nieuwe game of les | Nieuw bestand in `js/modules/` of `js/data/lessen/`, regel in het register; merge naar `main` |
| Elke les | *Les → Volg deze les* voor het live overzicht. Het stopt vanzelf |
| Update van de site met een nieuw `schema.sql` | Eerst het schema draaien in de SQL Editor, daarna pas mergen |
| Update met een los SQL-bestand, zoals `links.sql` of `feedback.sql` | Alleen dat bestand draaien in de SQL Editor. Het mag vaker en in elke volgorde |
| Feedback van leerlingen | Komt binnen onder *Feedback* in beheer. Vink af wat klaar is, verwijder wat persoonlijk is |
| Einde schooljaar | *Resultaten → Downloaden → Alles (JSON)* als back-up. Daarna *Klassen → Meer → Schooljaar afsluiten*: per leerling doorzetten naar een nieuwe klas of verwijderen. Print nieuwe kaartjes |
| Na de afgesproken bewaartermijn | Onder *Klassen*: zet *Toon gearchiveerd* aan en klik *Klas verwijderen*. Alles van die klas is dan weg |
| Vakantie | Gratis projecten gaan na een week zonder gebruik op pauze. De taak *Database wakker houden* (GitHub Actions) voorkomt dat. Toch gepauzeerd? Klik in Supabase op *Restore* |

## Zelf bouwen en testen

Op `http://localhost` draait de site in een oefenmodus: alles staat dan in je eigen browser en je raakt de echte klassen niet aan. Leerlingcodes 101 t/m 106, docentwachtwoord `demo`. Met `?live` achter het adres test je op localhost met de echte database.
