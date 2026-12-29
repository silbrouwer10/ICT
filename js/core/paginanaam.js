// Van adres naar leesbare naam: 'module/strafschop-script' wordt 'Spel: Strafschop Script'.
import { moduleById } from '../data/module-register.js';
import { missieById } from '../data/missies.js';
import { makerById } from '../data/makers.js';
import { videoById } from '../data/videos.js';
import { LESSEN } from '../data/lessen/index.js';

const VAST = {
  start: 'Start', hub: 'Start', login: 'Inloggen', spellen: 'Spellen', 'voor-jou': 'Voor jou', ik: 'Prestaties', kluis: 'Mijn figuur', avatar: 'Mijn figuur',
  lootbox: 'Lootbox', ontdek: 'Missies', maken: 'Maken', arcade: 'Arcade', stijl: 'Mijn stijl', duel: 'Duel', privacy: 'Privacy', beheer: 'Beheer',
};
const BEHEER = { les: 'Les', klassen: 'Klassen', inbox: 'Exit-tickets', voortgang: 'Voortgang', export: 'Downloaden', feedback: 'Feedback', lesstof: 'Lesstof', beveiliging: 'Beveiliging' };
const les = (id) => { const l = LESSEN.find((x) => x.id === id); return l && `${Number(id.replace(/\D/g, ''))}, ${l.titel}`; };
const SOORT = {
  module: ['Spel: ', (id) => moduleById.get(id)?.titel],
  missie: ['Missie: ', (id) => missieById.get(id)?.titel],
  film: ['Film: ', (id) => videoById.get(id)?.titel],
  maken: ['Maken: ', (id) => makerById.get(id)?.titel],
  les: ['Les ', les],
  exit: ['Exit-ticket les ', les],
  beheer: ['Beheer: ', (id) => BEHEER[id]],
};

/** Het adres van nu, zonder vraagteken en alles erna. Daar kan iets persoonlijks in staan. */
export const paginaNu = () => (location.hash.split('?')[0].replace(/^#\/?/, '').toLowerCase().replace(/[^a-z0-9/-]/g, '').slice(0, 80) || 'start');

export function paginaNaam(pagina) {
  const [soort, id] = String(pagina).split('/');
  if (id && SOORT[soort]) return SOORT[soort][0] + (SOORT[soort][1](id) || id);
  return VAST[pagina] || String(pagina);
}
