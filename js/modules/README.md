# /js/modules

Elke game of Web-Missie is één zelfstandig bestand: `/js/modules/<id>.js`.

1. Volg het contract in [`/js/core/module-contract.js`](../core/module-contract.js) (`init`, `start`, `destroy`, `onComplete`, optioneel `pause`/`resume`).
2. Meld de module aan in [`/js/data/module-register.js`](../data/module-register.js) met leerdoel-, hobby- en wens-tags.
3. Zet `status` op `beta` of `live` zodra het bestand bestaat. `node tools/check-register.mjs` controleert dat.

Modules worden pas geladen als een leerling ze opent (dynamic import), dus een nieuwe module maakt de hub niet trager.
