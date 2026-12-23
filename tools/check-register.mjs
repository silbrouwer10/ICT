// Controleert het module-register: kloppen alle tags, en bestaan de bestanden van niet-geplande modules?
// Gebruik: node tools/check-register.mjs   (draait ook in .github/workflows/pages.yml)
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MODULES, NIVEAUS } from '../js/data/module-register.js';
import { leerdoelById } from '../js/data/leerdoelen.js';
import { hobbyById } from '../js/data/hobbys.js';
import { wensById } from '../js/data/leerwensen.js';
import { readFileSync } from 'node:fs';
import { BEROEPEN } from '../js/data/beroepen.js';
import { MISSIES } from '../js/data/missies.js';
import { MAKERS } from '../js/data/makers.js';
import { VIDEOS } from '../js/data/videos.js';
import { LESSEN } from '../js/data/lessen/index.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const TYPES = ['game', 'simulatie', 'web-missie', 'puzzel'];
const STATUS = ['gepland', 'beta', 'live'];
const niveaus = new Set(NIVEAUS.map((n) => n.id));
const errors = [];
const seen = new Set();

for (const m of MODULES) {
  const e = (msg) => errors.push(`${m.id}: ${msg}`);
  if (!/^[a-z0-9-]{2,40}$/.test(m.id)) e('id moet kleine letters, cijfers en streepjes zijn (max 40)');
  if (seen.has(m.id)) e('dubbele id'); seen.add(m.id);
  if (!TYPES.includes(m.type)) e(`onbekend type "${m.type}"`);
  if (!STATUS.includes(m.status)) e(`onbekende status "${m.status}"`);
  if (!m.leerdoelen?.length) e('minimaal één leerdoel nodig');
  m.leerdoelen?.forEach((id) => leerdoelById.has(id) || e(`onbekend leerdoel "${id}"`));
  m.hobbys?.forEach((id) => hobbyById.has(id) || e(`onbekende hobby "${id}"`));
  m.wensen?.forEach((id) => wensById.has(id) || e(`onbekende wens "${id}"`));
  m.niveaus?.forEach((id) => niveaus.has(id) || e(`onbekend niveau "${id}"`));
  if (m.status !== 'gepland' && !existsSync(`${root}js/modules/${m.bestand || `${m.id}.js`}`)) e('bestand ontbreekt in js/modules/');
  if (m.status !== 'gepland' && !BEROEPEN[m.id]) e('beroepenkaart ontbreekt in js/data/beroepen.js');
}

// Lessen: bestaat het bestand, klopt het aantal stappen en bestaan de games die erin zitten?
const STAPTYPES = ['sorteer', 'bakjes', 'uitleg', 'koppel', 'module', 'zelfcheck', 'doe', 'speuren'];
const mods = new Map(MODULES.map((m) => [m.id, m]));
for (const l of LESSEN) {
  const e = (msg) => errors.push(`${l.id}: ${msg}`);
  let les;
  try { les = JSON.parse(readFileSync(`${root}js/data/lessen/${l.id}.json`, 'utf8')); } catch (x) { e(`bestand ontbreekt of is geen geldige JSON (${x.message})`); continue; }
  if (les.id !== l.id) e(`id in het bestand is "${les.id}"`);
  if (!Array.isArray(les.stappen) || !les.stappen.length) { e('geen stappen'); continue; }
  if (les.stappen.length > 30) e('maximaal 30 stappen');
  if (l.stappen !== les.stappen.length) e(`index.js zegt ${l.stappen} stappen, het bestand heeft er ${les.stappen.length}`);
  les.leerdoelen?.forEach((id) => leerdoelById.has(id) || e(`onbekend leerdoel "${id}"`));
  les.stappen.forEach((st, i) => {
    if (!STAPTYPES.includes(st.type)) e(`stap ${i + 1}: onbekend type "${st.type}"`);
    if (st.type === 'module') {
      const m = mods.get(st.module);
      if (!m) e(`stap ${i + 1}: onbekende game "${st.module}"`);
      else if (m.status === 'gepland') e(`stap ${i + 1}: game "${st.module}" is nog gepland`);
      else if (st.niveau && !m.niveaus.includes(st.niveau)) e(`stap ${i + 1}: niveau "${st.niveau}" bestaat niet in ${st.module}`);
    }
  });
  if (!les.exit?.leerkeuzes?.length) e('exit.leerkeuzes ontbreekt');
}

// Web-missies, makers en films: tags, unieke id's en veilige links.
for (const [soort, lijst] of [['missie', MISSIES], ['maker', MAKERS], ['film', VIDEOS]]) {
  const ids = new Set();
  for (const x of lijst) {
    const e = (msg) => errors.push(`${soort} ${x.id}: ${msg}`);
    if (!/^[a-z0-9-]{2,30}$/.test(x.id) || ids.has(x.id)) e('id is ongeldig of dubbel'); ids.add(x.id);
    if (!x.leerdoelen?.length) e('minimaal één leerdoel nodig');
    x.leerdoelen?.forEach((id) => leerdoelById.has(id) || e(`onbekend leerdoel "${id}"`));
    x.hobbys?.forEach((id) => hobbyById.has(id) || e(`onbekende hobby "${id}"`));
    if (soort === 'missie' && !/^https:\/\//.test(x.url)) e('url moet met https beginnen');
    if (soort === 'film' && !/^[\w-]{11}$/.test(x.youtubeId)) e('youtubeId klopt niet');
    if (soort === 'maker' && !existsSync(`${root}js/makers/${x.id}.js`)) e('bestand ontbreekt in js/makers/');
    const doel = soort === 'film' && x.door?.[1].match(/^#\/(module|missie|maken)\/([\w-]+)$/);
    if (soort === 'film' && !(doel && { module: () => mods.get(doel[2]), missie: () => MISSIES.some((m) => m.id === doel[2]), maken: () => MAKERS.some((m) => m.id === doel[2]) }[doel[1]]())) e('vervolg-link bestaat niet');
    if (soort !== 'maker' && !x.velden?.length) e('geen velden');
  }
}

if (errors.length) {
  console.error(`Module-register: ${errors.length} fout(en)\n - ${errors.join('\n - ')}`);
  process.exit(1);
}
const doelen = new Set([...MODULES.flatMap((m) => m.leerdoelen), '23B-5']); // 23B-5: beroepenkaarten bij elk spel
console.log(`Module-register OK: ${MODULES.length} modules, ${doelen.size} van ${leerdoelById.size} leerdoelen gedekt. ${LESSEN.length} lessen in orde.`);
