// Controleert het module-register: kloppen alle tags, en bestaan de bestanden van niet-geplande modules?
// Gebruik: node tools/check-register.mjs   (draait ook in .github/workflows/pages.yml)
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MODULES, NIVEAUS } from '../js/data/module-register.js';
import { leerdoelById } from '../js/data/leerdoelen.js';
import { hobbyById } from '../js/data/hobbys.js';
import { wensById } from '../js/data/leerwensen.js';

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
}

if (errors.length) {
  console.error(`Module-register: ${errors.length} fout(en)\n - ${errors.join('\n - ')}`);
  process.exit(1);
}
const doelen = new Set(MODULES.flatMap((m) => m.leerdoelen));
console.log(`Module-register OK: ${MODULES.length} modules, ${doelen.size} van ${leerdoelById.size} leerdoelen gedekt.`);
