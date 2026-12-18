// Filtert het module-register op hobby, leerwens, kerndoel, type en niveau.
// Pure functies: makkelijk te testen en te hergebruiken in hub en beheerderspaneel.
import { leerdoelById } from '../data/leerdoelen.js';

/**
 * @param {Array} modules   items uit MODULES
 * @param {Object} f        { hobby?, wens?, kerndoel?, type?, niveau?, zoek? }
 */
export function filterModules(modules, f = {}) {
  const q = (f.zoek || '').trim().toLowerCase();
  return modules.filter((m) =>
    (!f.hobby || m.hobbys.includes(f.hobby)) &&
    (!f.wens || m.wensen.includes(f.wens)) &&
    (!f.type || m.type === f.type) &&
    (!f.niveau || m.niveaus.includes(f.niveau)) &&
    (!f.kerndoel || m.leerdoelen.some((id) => leerdoelById.get(id)?.kerndoel === f.kerndoel)) &&
    (!q || `${m.titel} ${m.pitch}`.toLowerCase().includes(q)));
}

/** Hoeveel modules er per waarde van een tag-veld zijn (voor de tellers op filterchips). */
export function countBy(modules, field) {
  const counts = new Map();
  for (const m of modules) for (const v of [].concat(m[field])) counts.set(v, (counts.get(v) || 0) + 1);
  return counts;
}

/** Kerndoelen die een module raakt, uniek en gesorteerd. */
export function kerndoelenVan(module) {
  return [...new Set(module.leerdoelen.map((id) => leerdoelById.get(id)?.kerndoel).filter(Boolean))].sort();
}
