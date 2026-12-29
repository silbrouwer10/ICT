# Zelf een les maken

Een les is één bestand: `js/data/lessen/les-XX.json`. Je hoeft geen code te schrijven.

## In 4 stappen

1. Kopieer `les-09.json` naar een nieuw bestand, bijvoorbeeld `les-31.json`. Zet bovenin `"id": "les-31"`.
2. Pas titel, doelen en stappen aan (zie hieronder).
3. Zet de les in `js/data/lessen/index.js`, met het aantal stappen:
   `{ id: 'les-31', titel: 'Mijn nieuwe les', periode: 4, stappen: 5 },`
4. Commit en push. De GitHub-workflow controleert de les (bestaan de games, klopt het aantal stappen?) en zet hem online.

## De onderdelen van een les

| Veld | Wat |
|---|---|
| `titel` | Naam van de les, zoals leerlingen hem zien |
| `periode` | Klein kopje boven de titel, bijv. `"Internet en veiligheid · H3"` |
| `kleur` | Accentkleur: `--c-cyan`, `--c-violet`, `--c-volt`, `--c-amber` of `--c-coral` |
| `leerdoelen` | Ids uit `js/data/leerdoelen.js`. Daarmee kiest het platform na de les passende games |
| `doelen` | "Na deze les kun je …" (kort, B1). Komen ook terug in de zelfcheck |
| `stappen` | De route, maximaal 30 stappen. Elke stap heeft een `type`, `titel`, `minuten` en liefst een `fase` |
| `extra` | Optioneel. Uitdagingen na de les: `{ "titel": "…", "tekst": "…", "naar": "#/module/datatoren" }` |
| `exit.leerkeuzes` | 3 of 4 keuzes voor "Wat heb je geleerd?" in het exit-ticket |

## Vaste opbouw: vier fases

Elke les heeft dezelfde vier fases, zodat leerlingen meteen weten waar ze zijn. Geef elke stap een `fase`:

| `fase` | Label voor leerlingen | Waarvoor |
|---|---|---|
| `start` | Opwarmen | 3 tot 5 minuten voorkennis ophalen (sorteer of bakjes) |
| `ontdekken` | Ontdekken | Korte uitleg met kaarten |
| `doen` | Doen | Games, koppelen, speuren of een opdracht op de eigen laptop |
| `afsluiten` | Terugkijken | De zelfcheck. Daarna volgt het exit-ticket |

Zonder `fase` kiest het platform er zelf een op basis van het type.

## Staptypes

**`sorteer`**: zet stappen in de goede volgorde.
```json
{ "type": "sorteer", "titel": "Herken de fout", "minuten": 4,
  "opdracht": "Zet de stappen in de goede volgorde.",
  "stappen": ["A", "B", "C", "D"], "juisteVolgorde": [0, 3, 1, 2],
  "feedbackGoed": "Waarom dit klopt.", "feedbackHint": "Een vraag die de leerling op weg helpt." }
```

**`bakjes`**: deel kaartjes in over 2 of 3 vakken. `bak` is het nummer van het goede vak (vanaf 0).
```json
{ "type": "bakjes", "titel": "Veilig of niet?", "minuten": 4, "opdracht": "Tik een kaartje en dan het goede vak.",
  "bakken": ["Veilig", "Niet veilig"],
  "items": [{ "tekst": "Wachtwoord van 16 tekens", "bak": 0, "uitleg": "Lang is sterk." }],
  "hint": "Optioneel: een hint bij een fout.", "afsluiter": "Eén zin om mee af te sluiten." }
```

**`uitleg`**: korte kaarten om door te klikken. Optioneel een interactieve `visual`: `"dns"` of `"pakketjes"`.
```json
{ "type": "uitleg", "titel": "Wat is phishing?", "minuten": 3,
  "kaarten": [{ "kop": "Een nepbericht", "tekst": "Max. 3 korte zinnen." }] }
```

**`koppel`**: koppel begrippen aan hun uitleg.
```json
{ "type": "koppel", "titel": "Wie doet wat?", "minuten": 5, "opdracht": "Tik links een begrip, dan rechts de uitleg.",
  "paren": [{ "begrip": "Firewall", "uitleg": "Houdt gevaarlijk verkeer tegen." }] }
```

**`module`**: een game uit de speelhal, op een vast niveau. De stap is klaar als de leerling een ronde afmaakt.
```json
{ "type": "module", "titel": "Bouw de route", "minuten": 8, "module": "pakketpost", "niveau": "starter",
  "opdracht": "Wat de leerling moet doen." }
```

**`doe`**: een opdracht op de eigen laptop of op een echte website (Web-missie). De leerling vinkt elke stap af. Optioneel een `link` die in een nieuw tabblad opent, een `tip` en een `klaar`-tekst.
```json
{ "type": "doe", "fase": "doen", "titel": "Zeekabel-speurtocht", "minuten": 10,
  "opdracht": "Ga op de kaart op onderzoek.",
  "link": { "url": "https://www.submarinecablemap.com", "label": "submarinecablemap.com" },
  "checklist": ["Zoom in op Nederland.", "Klik op twee kabels."], "tip": "Schrijf je antwoorden in je werkboek." }
```

**`speuren`**: echt of nep? De leerling tikt verdachte woorden aan en kiest daarna. Zet aanwijzingen in de tekst als `[[woorden|uitleg]]`. `kanaal` is `sms`, `mail`, `whatsapp`, `dm` of `teams`.
```json
{ "type": "speuren", "fase": "doen", "titel": "Echt of nep?", "minuten": 8, "berichten": [
  { "kanaal": "sms", "van": "+44 7700 900123", "vanUitleg": "Buitenlands nummer.",
    "tekst": "Betaal [[binnen 12 uur|Haast.]] via [[bezorg-pakket.info|Rare link.]]", "nep": true,
    "uitleg": "Nep: haast, een rare link en geld." } ] }
```

De uitleg-kaarten kennen drie interactieve plaatjes via `"visual"`: `dns`, `pakketjes` en `kraak` (wachtwoord-kraaktijd, slaat niets op).

**`zelfcheck`**: de leerling geeft per lesdoel aan of het lukt (nog niet / een beetje / ja). Zet deze als laatste stap.
```json
{ "type": "zelfcheck", "titel": "Even terugkijken", "minuten": 2, "opdracht": "Wees eerlijk, dit telt niet mee." }
```

## Schrijftips

- Korte zinnen, taalniveau B1. Spreek de leerling aan met "je".
- Feedback legt uit *waarom*. Niet alleen "goed" of "fout".
- Begin met iets om te doen (sorteren of indelen), niet met uitleg.
- Elke stap levert 10 XP en 10 munten op, één keer per leerling.

## De 30 lessen

De lessen van periode 1 en 2 staan in `tools/lessen-bron.py`, die van periode 3 en 4 in `tools/lessen-periode-34.py`. Draai `python3 tools/lessen-bron.py` om ze opnieuw te schrijven. Pas je liever één les met de hand aan? Dan kan dat gewoon in het JSON-bestand, maar draai het script daarna niet meer zonder je wijziging ook in het script te zetten.

## De arcade

Na de les (route en exit-ticket af) gaat de arcade open: korte minigames van een minuut. Een rondje kost 15 munten. In het beheerderspaneel zet je bij Les, onder Meer, **speeltijd** aan voor 5, 10 of 15 minuten; dan is de arcade voor iedereen gratis open, ook tijdens de les. Nieuwe arcade-games komen in `js/arcade/games/` en in `js/arcade/register.js`.
