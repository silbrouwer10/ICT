// Module-register: de enige plek waar games en Web-Missies worden aangemeld.
//
// Een nieuwe module toevoegen:
//   1. Maak /js/modules/<id>.js met de vaste interface (zie js/core/module-contract.js).
//   2. Voeg hieronder één object toe. Zet `status: 'gepland'` zolang het bestand nog niet bestaat.
//   3. Draai tools/check-register.mjs (gebeurt ook in de GitHub-workflow).
//
// Velden
//   id            unieke sleutel, ook de bestandsnaam in /js/modules/ en de sleutel in Supabase `progress.module_id`
//   titel, pitch  tekst voor de hub (B1-niveau, kort)
//   type          'game' | 'simulatie' | 'web-missie' | 'puzzel'
//   leerdoelen    ids uit js/data/leerdoelen.js (minimaal 1)
//   hobbys        ids uit js/data/hobbys.js
//   wensen        ids uit js/data/leerwensen.js
//   niveaus       welke van 'starter' | 'pro' | 'master' | 'eindeloos' de module ondersteunt
//   minuten       richttijd voor één ronde
//   geluid        true als de module audio of video gebruikt (wordt gedempt door het geluidsslot)
//   status        'gepland' | 'beta' | 'live'
//   bestand       pad vanaf /js/modules/ (alleen nodig zodra status niet 'gepland' is)

export const NIVEAUS = [
  { id: 'starter',   label: 'Starter' },
  { id: 'pro',       label: 'Pro' },
  { id: 'master',    label: 'Master' },
  { id: 'eindeloos', label: 'Eindeloos' },
];

export const MODULES = [
  {
    id: 'strafschop-script',
    titel: 'Strafschop Script',
    pitch: 'Programmeer je spits met codeblokken. De keeper leert mee, dus jouw algoritme moet slimmer worden.',
    type: 'game',
    leerdoelen: ['22B-2', '22B-3', '22B-4', '22B-5', '22A-3'],
    hobbys: ['voetbal', 'balsport', 'gamen'],
    wensen: ['game-maken', 'programmeren'],
    niveaus: ['starter', 'pro', 'master', 'eindeloos'],
    minuten: 15,
    geluid: true,
    status: 'gepland',
    icoon: 'code-xml',
  },
  {
    id: 'clubsite-studio',
    titel: 'Clubsite Studio',
    pitch: 'Bouw de website van jouw club, manege of dansschool. Live HTML en CSS, met echte ontwerpeisen.',
    type: 'puzzel',
    leerdoelen: ['22A-2', '22A-4', '22A-5', '22B-1', '23A-3'],
    hobbys: ['voetbal', 'balsport', 'paarden', 'dans', 'creatief', 'muziek', 'mode', 'outdoor', 'vechtsport'],
    wensen: ['website', 'programmeren', 'hacken'],
    niveaus: ['starter', 'pro', 'master'],
    minuten: 20,
    geluid: false,
    status: 'gepland',
    icoon: 'globe',
  },
  {
    id: 'glitch-heist',
    titel: 'Glitch Heist',
    pitch: 'Een ethische hack-escaperoom. Kraak het systeem van een nep-bedrijf en dicht daarna zelf de gaten.',
    type: 'puzzel',
    leerdoelen: ['23A-2', '23A-3', '23A-4', '23A-6', '23A-1'],
    hobbys: ['gamen', 'outdoor'],
    wensen: ['hacken', 'computer'],
    niveaus: ['starter', 'pro', 'master', 'eindeloos'],
    minuten: 20,
    geluid: true,
    status: 'gepland',
    icoon: 'shield-check',
  },
  {
    id: 'feed-fabriek',
    titel: 'Feed Fabriek',
    pitch: 'Jij bent het algoritme. Stel de feed af voor duizend nep-volgers en zie hoe een filterbubbel ontstaat.',
    type: 'simulatie',
    leerdoelen: ['21B-4', '21B-5', '23B-2', '23B-3', '21C-1'],
    hobbys: ['dans', 'mode', 'creatief', 'muziek', 'gamen'],
    wensen: ['apps', 'animeren'],
    niveaus: ['starter', 'pro', 'master'],
    minuten: 15,
    geluid: false,
    status: 'gepland',
    icoon: 'rss',
  },
  {
    id: 'bronjacht',
    titel: 'Bronjacht',
    pitch: 'Een viraal filmpje gaat rond. Is het echt? Ga het internet op, zoek slim en kom terug met bewijs.',
    type: 'web-missie',
    leerdoelen: ['21B-1', '21B-2', '21B-3', '21A-5', '22A-5'],
    hobbys: ['voetbal', 'paarden', 'dans', 'outdoor'],
    wensen: ['nepnieuws'],
    niveaus: ['starter', 'pro', 'master'],
    minuten: 20,
    geluid: false,
    status: 'gepland',
    icoon: 'search',
  },
  {
    id: 'train-je-model',
    titel: 'Train je Model',
    pitch: 'Leer een mini-AI het verschil tussen een pony en een paard, of een dribbel en een pass. En ontdek waar hij de mist in gaat.',
    type: 'simulatie',
    leerdoelen: ['21D-1', '21D-3', '21D-5', '21C-1', '21C-5'],
    hobbys: ['paarden', 'voetbal', 'creatief', 'dans'],
    wensen: ['animeren', 'computer'],
    niveaus: ['starter', 'pro', 'master', 'eindeloos'],
    minuten: 15,
    geluid: false,
    status: 'gepland',
    icoon: 'brain-circuit',
  },
];

export const moduleById = new Map(MODULES.map((m) => [m.id, m]));
