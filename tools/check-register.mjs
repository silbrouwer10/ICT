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
  // Links binnen het platform (web-missies, maaklab, extra uitdagingen) moeten ergens uitkomen.
  for (const naar of [...les.stappen.map((st) => st.link?.url), ...(les.extra || []).map((x) => x.naar)].filter((u) => u?.startsWith('#'))) {
    const [, soort, id] = naar.match(/^#\/([a-z-]+)(?:\/([a-z0-9-]+))?$/) || [];
    const lijst = { module: MODULES, missie: MISSIES, maken: MAKERS, film: VIDEOS }[soort];
    if (!soort || (id ? !lijst?.some((x) => x.id === id) : !['duel', 'ik', 'spellen', 'ontdek', 'maken', 'voor-jou'].includes(soort))) e(`link ${naar} bestaat niet`);
  }
  les.stappen.forEach((st, i) => { if (st.type === 'sorteer' && new Set(st.juisteVolgorde).size !== st.stappen.length) e(`stap ${i + 1}: juisteVolgorde klopt niet`); if (st.type === 'bakjes' && st.items.some((x) => !st.bakken[x.bak])) e(`stap ${i + 1}: kaartje in een vak dat niet bestaat`); });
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
    x.wensen?.forEach((id) => wensById.has(id) || e(`onbekende wens "${id}"`));
    if (soort === 'missie' && !/^https:\/\//.test(x.url)) e('url moet met https beginnen');
    if (soort === 'film' && !/^[\w-]{11}$/.test(x.youtubeId)) e('youtubeId klopt niet');
    if (soort === 'maker' && !existsSync(`${root}js/makers/${x.id}.js`)) e('bestand ontbreekt in js/makers/');
    const doel = soort === 'film' && x.door?.[1].match(/^#\/(module|missie|maken)\/([\w-]+)$/);
    if (soort === 'film' && !(doel && { module: () => mods.get(doel[2]), missie: () => MISSIES.some((m) => m.id === doel[2]), maken: () => MAKERS.some((m) => m.id === doel[2]) }[doel[1]]())) e('vervolg-link bestaat niet');
    if (soort !== 'maker' && !x.velden?.length) e('geen velden');
  }
}

// De Content-Security-Policy in de pagina's moet bij het Supabase-project uit config.js horen, anders werkt de site niet.
const { CONFIG } = await (async () => { globalThis.location ??= { hostname: 'test', search: '' }; return import('../js/core/config.js'); })();
for (const p of ['index.html', 'beheer.html']) {
  const csp = readFileSync(`${root}${p}`, 'utf8').match(/Content-Security-Policy" content="([^"]+)"/)?.[1] || '';
  const host = new URL(CONFIG.supabase.url).host;
  for (const nodig of [`https://${host}`, `wss://${host}`, "default-src 'none'", "script-src 'self';", "base-uri 'none'"]) if (!csp.includes(nodig)) errors.push(`${p}: Content-Security-Policy mist ${nodig}`);
}
// Dagmissies: zelfde lijsten in de browser en in de database.
const { DAGPOEL, DAGMISSIES } = await import('../js/data/dagmissies.js');
const dagSql = [...readFileSync(`${root}supabase/schema.sql`, 'utf8').matchAll(/poel_[abc] text\[\] := array\[([^\]]+)\]/g)].map((m) => m[1].replace(/[' ]/g, ''));
if (dagSql.join('|') !== DAGPOEL.map((x) => x.join()).join('|')) errors.push('dagmissies.js en student_daily() in schema.sql zijn niet gelijk');
DAGPOEL.flat().forEach((id) => DAGMISSIES[id] || errors.push(`dagmissie ${id} heeft geen tekst`));
// De plaatjes in de browser en in de database moeten dezelfde zijn.
const { PLAATJES } = await import('../js/core/plaatjes.js');
const inSql = readFileSync(`${root}supabase/schema.sql`, 'utf8').match(/w text\[\] := array\[([^\]]+)\]/)?.[1].replace(/'/g, '').split(',') || [];
if (inSql.join() !== PLAATJES.map((p) => p.id).join()) errors.push('plaatjes.js en _new_symbols() in schema.sql zijn niet gelijk');

// Elke losse hobby heeft complete eigen inhoud, en er is overal genoeg te doen.
const { WERELDEN } = await import('../js/data/werelden.js');
const { voorHobby, voorWens, voorLeerdoel, MINIMUM } = await import('../js/core/aanbod.js');
const wids = new Set();
for (const w of WERELDEN) {
  const e = (msg) => errors.push(`hobby ${w.id}: ${msg}`);
  if (!/^[a-z0-9-]{2,30}$/.test(w.id) || wids.has(w.id)) e('id is ongeldig of dubbel'); wids.add(w.id);
  if (!hobbyById.has(w.groep)) e(`onbekende groep "${w.groep}"`);
  if (!w.label || !w.ding || !w.plan?.t || w.plan.voor?.length !== 3 || ['vraag', 'ja', 'nee', 'na', 'tot'].some((k) => !w.plan[k]) || !w.meet?.wat || !w.meet.eenheid || w.shop?.length !== 3 || w.app?.length !== 2) e('inhoud is niet compleet (plan, meet, shop, app, ding)');
  const { eigen, rest } = voorHobby(w.id); const missies = rest.filter((x) => x.soort === 'missie').length;
  if (eigen.length < MINIMUM.hobbyEigen) e(`maar ${eigen.length} items met eigen inhoud, minimaal ${MINIMUM.hobbyEigen}`);
  if (missies < MINIMUM.hobbyMissies) e(`maar ${missies} missies, minimaal ${MINIMUM.hobbyMissies}`);
}
for (const id of hobbyById.keys()) if (!WERELDEN.some((w) => w.groep === id)) errors.push(`hobbygroep ${id}: geen enkele hobby in werelden.js`);
for (const id of wensById.keys()) { const n = voorWens(id).length; if (n < MINIMUM.wens) errors.push(`wens ${id}: maar ${n} items, minimaal ${MINIMUM.wens}`); }
for (const id of leerdoelById.keys()) { const n = voorLeerdoel(id).length; if (n < MINIMUM.leerdoel) errors.push(`leerdoel ${id}: maar ${n} items, minimaal ${MINIMUM.leerdoel}`); }

if (errors.length) {
  console.error(`Module-register: ${errors.length} fout(en)\n - ${errors.join('\n - ')}`);
  process.exit(1);
}
const laagste = (l) => Math.min(...l);
console.log(`Module-register OK: ${MODULES.length} modules, ${MAKERS.length} makers, ${MISSIES.length} missies, ${VIDEOS.length} films. ${LESSEN.length} lessen in orde.`);
console.log(`Aanbod: ${WERELDEN.length} hobby's met minstens ${laagste(WERELDEN.map((w) => { const h = voorHobby(w.id); return h.eigen.length + h.rest.length; }))} items, ${wensById.size} wensen met minstens ${laagste([...wensById.keys()].map((id) => voorWens(id).length))}, ${leerdoelById.size} leerdoelen met minstens ${laagste([...leerdoelById.keys()].map((id) => voorLeerdoel(id).length))}.`);
