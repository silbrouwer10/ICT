// Wat is er voor een hobby, een leerwens of een leerdoel? Eén plek die dat uitrekent, voor de pagina "Voor jou"
// en voor de controle in tools/check-register.mjs (die keurt af als er ergens te weinig is).
import { MODULES } from '../data/module-register.js';
import { MISSIES, missieKey } from '../data/missies.js';
import { MAKERS, makerKey } from '../data/makers.js';
import { VIDEOS, filmKey } from '../data/videos.js';
import { wereldById } from '../data/werelden.js';

const item = (soort, link, key, x) => ({ soort, link, key, titel: x.titel, tekst: x.pitch || '', leerdoelen: x.leerdoelen, hobbys: x.hobbys || [], wensen: x.wensen || [], eigen: Boolean(x.werelden) });
export const AANBOD = [
  ...MODULES.filter((m) => m.status !== 'gepland').map((m) => item('spel', `#/module/${m.id}`, m.id, m)),
  ...MAKERS.map((m) => item('maken', `#/maken/${m.id}`, makerKey(m.id), m)),
  ...MISSIES.map((m) => item('missie', `#/missie/${m.id}`, missieKey(m.id), m)),
  ...VIDEOS.map((v) => item('film', `#/film/${v.id}`, filmKey(v.id), v)),
];
/** Minimum per hobby, wens en leerdoel. Zakt iets hieronder, dan faalt de controle. */
export const MINIMUM = { hobbyEigen: 5, hobbyMissies: 3, wens: 4, leerdoel: 3 };

export const voorWens = (id) => AANBOD.filter((x) => x.wensen.includes(id));
export const voorLeerdoel = (id) => AANBOD.filter((x) => x.leerdoelen.includes(id));
/** eigen = gebruikt echt inhoud van deze hobby; rest = past bij de groep waar de hobby in valt. */
export function voorHobby(id) {
  const groep = wereldById.get(id)?.groep;
  return { eigen: groep ? AANBOD.filter((x) => x.eigen) : [], rest: AANBOD.filter((x) => !x.eigen && x.hobbys.includes(groep)) };
}
