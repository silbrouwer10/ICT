# Zelf een les maken

Een les is één bestand: `js/data/lessen/les-XX.json`. Je hoeft geen code te schrijven.

## In 4 stappen

1. Kopieer `les-02.json` naar een nieuw bestand, bijvoorbeeld `les-03.json`. Zet bovenin `"id": "les-03"`.
2. Pas titel, doelen en stappen aan (zie hieronder).
3. Zet de les in `js/data/lessen/index.js`, met het aantal stappen:
   `{ id: 'les-03', titel: 'Sterke wachtwoorden', stappen: 5 },`
4. Commit en push. De GitHub-workflow controleert de les (bestaan de games, klopt het aantal stappen?) en zet hem online.

## De onderdelen van een les

| Veld | Wat |
|---|---|
| `titel` | Naam van de les, zoals leerlingen hem zien |
| `periode` | Klein kopje boven de titel, bijv. `"Internet en veiligheid · H3"` |
| `kleur` | Accentkleur: `--c-cyan`, `--c-violet`, `--c-volt`, `--c-amber` of `--c-coral` |
| `leerdoelen` | Ids uit `js/data/leerdoelen.js`. Daarmee kiest het platform na de les passende games |
| `doelen` | "Na deze les kun je …" (kort, B1). Komen ook terug in de zelfcheck |
| `stappen` | De route, maximaal 30 stappen. Elke stap heeft een `type`, `titel` en `minuten` |
| `exit.leerkeuzes` | 3 of 4 keuzes voor "Wat heb je geleerd?" in het exit-ticket |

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

**`zelfcheck`**: de leerling geeft per lesdoel aan of het lukt (nog niet / een beetje / ja). Zet deze als laatste stap.
```json
{ "type": "zelfcheck", "titel": "Even terugkijken", "minuten": 2, "opdracht": "Wees eerlijk, dit telt niet mee." }
```

## Schrijftips

- Korte zinnen, taalniveau B1. Spreek de leerling aan met "je".
- Feedback legt uit *waarom*. Niet alleen "goed" of "fout".
- Begin met iets om te doen (sorteren of indelen), niet met uitleg.
- Elke stap levert 10 XP en 10 munten op, één keer per leerling.
