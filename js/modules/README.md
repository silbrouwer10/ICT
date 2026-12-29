# /js/modules

Elke game of Web-Missie is één zelfstandig bestand: `/js/modules/<id>.js`.

1. Volg het contract in [`/js/core/module-contract.js`](../core/module-contract.js) (`init`, `start`, `destroy`, `onComplete`, optioneel `pause`/`resume`).
2. Meld de module aan in [`/js/data/module-register.js`](../data/module-register.js) met leerdoel-, hobby- en wens-tags.
3. Zet `status` op `beta` of `live` zodra het bestand bestaat. `node tools/check-register.mjs` controleert dat.

Modules worden pas geladen als een leerling ze opent (dynamic import), dus een nieuwe module maakt de hub niet trager.

## Sneller bouwen met de game-kit

[`/js/core/game-kit.js`](../core/game-kit.js) regelt het stijlblad, de pauzeknop, opruimen, XP en het eindscherm. Een module is dan niet meer dan:

```js
import { defineModule } from '../core/game-kit.js';

export default defineModule({
  css: 'mijn-spel',              // css/modules/mijn-spel.css
  levels: {
    starter(g) { /* teken in g.root, sluit af met g.finish({ score, stars, titel, tekst }) */ },
  },
});
```

Gebruik `g.on` en `g.after` in plaats van `addEventListener` en `setTimeout`. Dan staat je spel vanzelf stil als de docent op pauze drukt. Een plaatje voor de speelhal maak je in [`/js/core/covers.js`](../core/covers.js).

Teken je meer rondes achter elkaar? Vraag dan per ronde een leeg vlak met `g.vlak()`. De luisteraars van de vorige ronde verdwijnen dan mee.

## Een spel dat de hobby van de leerling gebruikt

`metHobby(g, begin)` uit [`/js/core/voorkeur.js`](../core/voorkeur.js) vraagt een hobby als de leerling die nog niet koos. `mijnWerelden(n)` geeft daarna werelden uit [`/js/data/werelden.js`](../data/werelden.js), met de eigen hobby vooraan. Zet in het register `werelden: true`, dan telt het spel mee als eigen inhoud voor alle hobby's.

Een nieuwe hobby? Voeg één object toe aan `werelden.js`. `node tools/check-register.mjs` keurt af als er iets mist, of als een hobby, leerwens of leerdoel onder het minimum zakt.
