// Interesse-tags voor filteren en thematiseren van modules.
// Afgeleid uit de hobby-inventarisatie onder 102 brugklasleerlingen (schooljaar 2026-2027).
// Alleen geaggregeerde aantallen; de onderliggende leerlinglijst staat NIET in deze repo.
//
// Dit zijn de groepen voor filters. Elke losse hobby (36 stuks) staat met eigen inhoud in werelden.js.
//
// aantal   hoeveel leerlingen een hobby in deze groep noemden (meerdere hobby's per leerling mogelijk)
// icoon    naam uit js/core/icons.js
// kleur    CSS-variabele uit css/tokens.css

export const HOBBYS = [
  { id: 'voetbal',  label: 'Voetbal',             aantal: 35, icoon: 'target',      kleur: '--c-volt',   voorbeelden: ['voetbal'] },
  { id: 'balsport', label: 'Balsport & racket',   aantal: 20, icoon: 'trophy',      kleur: '--c-volt',   voorbeelden: ['tennis', 'basketbal', 'volleybal', 'korfbal', 'hockey', 'handbal', 'badminton'] },
  { id: 'paarden',  label: 'Paarden',             aantal: 13, icoon: 'compass',     kleur: '--c-amber',  voorbeelden: ['paardrijden', "pony's trainen"] },
  { id: 'water',    label: 'Zwemmen & vissen',    aantal: 7,  icoon: 'fish',        kleur: '--c-cyan',   voorbeelden: ['zwemmen', 'vissen'] },
  { id: 'creatief', label: 'Tekenen & ontwerpen', aantal: 12, icoon: 'sparkles',    kleur: '--c-coral',  voorbeelden: ['tekenen', 'ontwerpen', 'knutselen', 'bouwen'] },
  { id: 'dans',     label: 'Dans & turnen',       aantal: 12, icoon: 'zap',         kleur: '--c-coral',  voorbeelden: ['dansen', 'twirlen', 'turnen'] },
  { id: 'outdoor',  label: 'Buiten & avontuur',   aantal: 11, icoon: 'radar',       kleur: '--c-cyan',   voorbeelden: ['atletiek', 'scouting', 'klimmen', 'survivalrun', 'mountainbike', 'skiën', 'skeeleren', 'hyrox'] },
  { id: 'gamen',    label: 'Gamen',               aantal: 7,  icoon: 'gamepad-2',   kleur: '--c-violet', voorbeelden: ['gamen'] },
  { id: 'vechtsport', label: 'Vechtsport',        aantal: 5,  icoon: 'flame',       kleur: '--c-coral',  voorbeelden: ['boksen', 'judo', 'kickboxen'] },
  { id: 'muziek',   label: 'Muziek',              aantal: 5,  icoon: 'volume-2',    kleur: '--c-cyan',   voorbeelden: ['piano', 'gitaar', 'trompet'] },
  { id: 'mode',     label: 'Mode & shoppen',      aantal: 4,  icoon: 'sparkles',    kleur: '--c-amber',  voorbeelden: ['shoppen', 'afspreken met vrienden'] },
];

export const hobbyById = new Map(HOBBYS.map((h) => [h.id, h]));
