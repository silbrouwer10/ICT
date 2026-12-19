# Fase 1 — Architectuur, design en game-concepten

Dit document legt de basis vast voor ICTassen. Fase 2 (Core Engine, login, beheerderspaneel, avatar, exit-ticket) en Fase 3 (de games zelf) bouwen hierop.

---

## 1. Wat de bronbestanden ons vertellen

**Hobby's (102 leerlingen, meerdere per leerling)**

| Groep | Aantal | Voorbeelden |
| --- | ---: | --- |
| Voetbal | 35 | |
| Balsport & racket | 22 | tennis, basketbal, volleybal, korfbal, hockey |
| Paarden & dieren | 18 | paardrijden, pony's trainen, vissen |
| Tekenen & ontwerpen | 13 | tekenen, ontwerpen, knutselen |
| Dans & turnen | 12 | dansen, twirlen, turnen |
| Buiten & avontuur | 11 | atletiek, scouting, klimmen, survivalrun |
| Gamen | 7 | |
| Vechtsport, muziek, mode | 4–5 elk | boksen, judo, piano, gitaar, shoppen |

Sport is dominant (ruim de helft), met een tweede duidelijk cluster rond paarden, dans en creatief. "Gamen" wordt maar door 7 leerlingen als hobby genoemd, terwijl bijna een derde een game wil *maken*. Games moeten dus een thema hebben dat breder aanspreekt dan "gamer-esthetiek".

**Wat ze willen leren**

| Wens | Aantal |
| --- | ---: |
| Een game maken | 29 |
| Een website bouwen | 25 |
| PowerPoint, Word, brieven | 11 |
| Programmeren & coderen | 10 |
| Hacken & beveiligen | 10 |
| Snappen hoe de computer werkt | 6 |
| Nepnieuws/nepmail, apps, animeren/AI-video | 4 elk |

Twee wensen springen eruit: **game maken** en **website bouwen**. "Hacken" komt tien keer voor, vaak als "schoolsysteem hacken" of "dingen gratis krijgen". Dat is een kans: die nieuwsgierigheid ombuigen naar ethisch hacken en beveiligen.

**Kerndoelen (51 leerdoelen in 9 kerndoelen)**

- 20 afgerond, 6 mee bezig, **25 nog niet gestart**.
- De grootste gaten: **21C Data** (6 van 6 niet of nauwelijks), **21D AI** (trainen, regels vs. statistiek), **22B Programmeren** (events, logische operatoren, testen/debuggen) en **22A** (iteratief ontwerpen, digitaal product dat overtuigt).
- 21A (netwerken) en 23A (veiligheid) zijn al grotendeels gedekt in de bestaande modules P1 en I&V. Daar kan het platform verdiepen in plaats van herhalen.

De zes concepten hieronder zijn gekozen om precies die gaten te vullen, met de thema's die de meeste leerlingen trekken.

---

## 2. Zes game- en missieconcepten

Geen enkel concept is een quiz. Elk heeft een echte mechaniek (game-loop, simulatie, directe manipulatie of een speurtocht op het echte internet), drie niveaus en waar het past een eindeloze modus met procedureel gegenereerde levels.

### 1. Strafschop Script — game
*Voetbal, balsport, gamen · wens: game maken, programmeren · 22B-2, 22B-3, 22B-4, 22B-5, 22A-3*

Je programmeert een spits met sleepbare codeblokken (loop, draai, schiet, `als keeper links dan ...`). Een Canvas-veld met echte balfysica voert je code stap voor stap uit, met een cursor die laat zien welke regel draait. De keeper is een simpele lerende tegenstander: schiet je drie keer in dezelfde hoek, dan duikt hij daar. Zo moet je wel met variabelen, willekeur en `en/of`-condities gaan werken.

- **Starter:** 4 blokken, stilstaande keeper. Leert: algoritme als stappenplan.
- **Pro:** events (`wanneer fluitsignaal`), herhaling, als-dan. Bewegende verdedigers.
- **Master:** gecombineerde condities, eigen functie "schijnbeweging". Debug-opdracht: een kapot script van een "teamgenoot" repareren (22B-4).
- **Eindeloos:** procedurele opstellingen (muurtjes, wind, keepertype).
- **Feedback:** bij een gemiste bal speelt de replay terug met de foute regel gemarkeerd: "Je schiet voordat de spits bij de bal is. Staat 'loop' wel vóór 'schiet'?"

### 2. Clubsite Studio — bouwpuzzel
*Alle hobby's (je kiest je eigen club) · wens: website, programmeren · 22A-2, 22A-4, 22A-5, 22B-1, 23A-3*

Je krijgt een "opdracht van een klant": de manege, voetbalclub of dansschool wil een site. Links een live HTML/CSS-editor met blokken die je ook als echte code kunt bekijken, rechts direct het resultaat. Elke opdracht heeft ontwerpeisen ("leesbaar op een telefoon", "aanmeldknop valt op", "foto mét bronvermelding"). Een automatische "klant-check" test de eisen en geeft gerichte feedback. Daarna komt een tweede ronde met feedback van de klant: itereren dus.

- **Starter:** tekst, kleuren, afbeeldingen slepen en aanpassen.
- **Pro:** HTML-tags en CSS-eigenschappen zelf typen; responsive check.
- **Master:** formulier toevoegen en beveiligen (geen wachtwoord in platte tekst, HTTPS-slotje, licentie van beeld controleren).
- Mooie brug naar de wens "veilige website maken" en naar 22A-5 (auteursrecht).

### 3. Glitch Heist — ethische hack-escaperoom
*Gamen, avontuur · wens: hacken, hoe computers werken · 23A-1, 23A-2, 23A-3, 23A-4, 23A-6*

Een fictief bedrijf ("Kluis BV") heeft een slordig beveiligd systeem. Jij bent ingehuurd als *ethical hacker*. In een terminal-achtige interface met glitch-effecten vind je zwakke plekken: een wachtwoord uit de top-100-lijst, een phishingmail in de inbox van een medewerker, een server zonder updates, een open Wi-Fi-netwerk. Elke kamer kraak je met een andere mechaniek (wachtwoordsterkte-meter die je moet verslaan, mail-headers ontleden, een netwerkkaart doorzoeken). In de tweede helft wissel je van kant en dicht je de gaten.

- Kanaliseert de "schoolsysteem hacken"-wens naar wat écht mag (en waarom de rest strafbaar is).
- **Eindeloos:** procedureel gegenereerde bedrijven met willekeurige combinaties van zwakke plekken.

### 4. Feed Fabriek — simulatie
*Dans, mode, creatief, muziek · wens: apps, animeren · 21B-4, 21B-5, 23B-2, 23B-3, 21C-1*

Jij bent het algoritme van een nep-app vol dans-, sport- en modefilmpjes. Met schuiven stel je in wat zwaar telt: kijktijd, likes, "lijkt op wat je al keek", nieuw. Een zwerm van honderden gesimuleerde volgers (Canvas-partikels) reageert live: de app groeit, maar zie ook hoe groepjes in hun eigen bubbel verdwijnen en hoe schermtijd oploopt. Doel per level: haal X gebruikers *zonder* dat het welzijnsmeter onder een grens zakt.

- Maakt abstracte begrippen (filterbubbel, aandacht vasthouden) zichtbaar en voelbaar.
- **Master:** je krijgt een dataset van "jouw" volgers en ontdekt dat die maar een deel van de werkelijkheid laat zien (21C-1).

### 5. Bronjacht — Web-Missie
*Voetbal, paarden, dans, avontuur · wens: nepnieuws herkennen · 21B-1, 21B-2, 21B-3, 21A-5, 22A-5*

Een filmpje gaat viraal: "Paard springt 2,5 meter", "Transfer van 300 miljoen", "Dansje laat stadion trillen". Is het echt? De missie stuurt je met gecureerde links naar het echte internet (omgekeerd zoeken op beeld, zoeken met aanhalingstekens en OR, een factcheck-site, de datum van een domein). Je komt terug met bewijs: een datum, een oorspronkelijke bron, een detail in de afbeelding. Het platform checkt je bewijs, niet een gekozen antwoord.

- Elke stap leert een zoekstrategie, en na afloop reflecteer je welke strategie het snelst werkte (21B-3).
- Deepfake-ronde sluit aan op de bestaande les AI/deepfakes (21A-5).

### 6. Train je Model — AI-simulatie
*Paarden, voetbal, creatief, dans · wens: AI-video, hoe het werkt · 21D-1, 21D-3, 21D-5, 21C-1, 21C-5*

Je traint een kleine AI die in de browser draait (een eenvoudige classifier, geen externe dienst). Je sorteert voorbeelden (silhouetten van pony's en paarden, getekende dansposes, voetbalacties) en ziet het model live leren. Dan het venijn: het model heeft alleen bruine paarden gezien en noemt elke witte pony een paard. Je moet je dataset verbeteren. In een tweede ronde vergelijk je met een regel-gebaseerd systeem ("als schofthoogte < 148 cm dan pony") en ontdek je wanneer regels of statistiek beter werken.

- Vult de grootste kerndoelgaten (21C en 21D) met iets wat ze nergens anders doen.
- **Eindeloos:** procedureel gegenereerde datasets met verborgen bias die je moet vinden.

**Dekking:** samen raken de zes concepten 27 van de 51 leerdoelen, waaronder 11 die nu "niet gestart" zijn en 4 die "mee bezig" zijn. `node tools/check-register.mjs` rekent dat na.

---

## 3. Visueel design-concept

**Gevoel:** een moderne indie-gamehub met de strakheid van Linear en Brilliant. Donker, diep, met kleur als signaal, niet als decoratie.

**Kleurenpalet** (`css/tokens.css`)

| Rol | Kleur | Gebruik |
| --- | --- | --- |
| Achtergrond | `#0A0C16` | diep inktblauw, niet puur zwart |
| Oppervlakken | `#11142A` → `#22274A` | drie lagen voor kaarten en panelen |
| Signal Violet | `#7C5CFF` | primair: knoppen, focus, voortgang |
| Volt | `#C6F432` | succes, XP, "gelukt" |
| Cyan | `#3DDCFF` | data, netwerk, info |
| Coral | `#FF6B6B` | fout, energie |
| Amber | `#FFB547` | hints, badges, streak |

Light Mode gebruikt dezelfde accenten op `#F5F6FB`, met donkerder varianten van volt, cyan en amber voor voldoende contrast.

**Typografie** (zelf gehost, geen Google Fonts-verzoeken = geen IP-adressen naar derden)

- **Space Grotesk** voor koppen: technisch maar vriendelijk.
- **Inter** voor lopende tekst: rustig en goed leesbaar op Chromebook-schermen.
- **JetBrains Mono** voor code, labels en tellers.

**Iconen en beeld:** alleen Lucide-vectoriconen (ISC-licentie) en eigen SVG/Canvas. Geen emoji in de UI.

**Beweging:** kaarten die gestaffeld binnenschuiven, een muisgloed in de accentkleur van de kaart, een rustig drijvend datapunten-veld op de achtergrond. Alles respecteert `prefers-reduced-motion`.

**Hufterproof:** minimaal 48 px klikgebieden, knoppen met `aria-busy` tegen dubbelklikken, hash-routing waardoor terugknop en verversen altijd werken.

---

## 4. Architectuur

Geen build-stap. Alles is HTML, CSS met variabelen en ES-modules, rechtstreeks te hosten op GitHub Pages.

```
/index.html                  schone schil
/css/
  tokens.css                 kleuren, type, ruimte, beweging, dark/light
  base.css                   layout en gedeelde componenten
  overlay.css                pauzescherm "Kijk op het bord"
/js/
  app.js                     ingang: thema, achtergrond, live status, routes
  core/
    config.js                demo of Supabase (het enige bestand dat je aanpast)
    sync-adapter.js          één API voor alle data; kiest de backend
    adapters/local-adapter.js     modus A: localStorage (demo/offline)
    adapters/supabase-adapter.js  modus B: Supabase (live klasbeheer)
    classroom-live.js        pauze-overlay en geluidsslot op leerlingschermen
    module-contract.js       vaste interface voor games
    module-loader.js         laadt een game pas als hij gestart wordt
    filter-engine.js         filteren op hobby, wens, kerndoel, niveau
    router.js, store.js, theme.js, background.js, icons.js
  views/hub.js               de hub met modulekaarten en filters
  admin/                     beheerderspaneel (Fase 2)
  modules/                   één bestand per game of Web-Missie (Fase 3)
  data/
    leerdoelen.js            51 leerdoelen, gegenereerd uit de kerndoelen-xlsx
    hobbys.js, leerwensen.js geaggregeerde tags uit de leerlinginventarisatie
    module-register.js       aanmelding van elke module + tags
    videos.js                gecureerde youtube-nocookie video's
    lessen/les-01.json       lesconfiguratie (start, kern, exit)
/supabase/schema.sql         tabellen, RLS en functies
/tools/                      register-check en leerdoelen-generator
/.github/workflows/pages.yml controleren en publiceren
```

**Module-contract.** Elke game exporteert `init(ctx)`, `start()`, `destroy()`, `onComplete(cb)` en optioneel `pause()`/`resume()`. De Core geeft via `ctx` een tekenvlak, het niveau, audio (die het geluidsslot respecteert), coachende feedback en opslag. Zo kan een nieuwe game niets kapotmaken buiten zijn eigen vlak.

**Module-register.** Elke module hangt aan leerdoel-ids (bijv. `22B-3`), hobby-tags, wens-tags en niveaus. De workflow weigert een register met onbekende tags of ontbrekende bestanden.

---

## 5. Supabase-datamodel

| Tabel | Inhoud | Wie mag erbij |
| --- | --- | --- |
| `classes` | code (H1A), naam, schooljaar, status actief/geblokkeerd/gearchiveerd | docent |
| `students` | klas, schuilnaam, unieke inlogcode van 3 cijfers, status, avatar, XP, munten, items, badges, streak | docent; leerling alleen eigen rij via functies |
| `student_sessions` | tijdelijk sessietoken (12 uur) | niemand direct |
| `classroom_state` | pauze, pauzebericht, geluidsslot, Thuis-modus, actieve les en fase (globaal + per klas) | iedereen lezen, docent schrijven |
| `progress` | per leerling, module en niveau: beste score, sterren, pogingen | docent; leerling via functie |
| `exit_tickets` | les, score 1–5, wat geleerd, wat nodig | docent; leerling via functie |
| `teachers` | welke Supabase-accounts docent zijn | docent zelf |

**Hoe het veilig blijft zonder leerlingwachtwoorden**

- Leerlingen hebben geen account en kunnen geen tabel direct lezen. Ze roepen alleen `student_login`, `student_me`, `student_save_progress`, `student_submit_exit_ticket` en `student_update_avatar` aan. Elke functie checkt het token en raakt alleen de eigen rij aan.
- Blokkeren werkt direct: elke aanroep controleert de status van leerling én klas.
- Vijf foute codes op rij betekent twee minuten wachten (tegen raden en verkeerd klikken).
- XP per opslag is begrensd tot 250, zodat een aangepaste browser geen onbeperkte XP kan geven.
- De docent logt in met Supabase Auth en moet in `teachers` staan; alleen dan geeft RLS toegang.
- Getest op een lokale PostgreSQL 16: inloggen, foute code en slot, XP-plafond, ongeldige badge-namen, blokkeren tijdens een sessie, en dat anoniem en niet-docent niets kunnen lezen.
