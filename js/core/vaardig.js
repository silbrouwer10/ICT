// Vaardigheden: hoeveel heeft een leerling laten zien per kerndoel? Rekent met sterren uit spellen,
// web-missies, Maaklab en films. Twaalf sterren bij een kerndoel is vol. Je hoeft dus niet alles te doen.
// Dit is een indruk voor leerling en docent, geen cijfer.

import { MODULES } from '../data/module-register.js';
import { MISSIES, missieKey } from '../data/missies.js';
import { MAKERS, makerKey } from '../data/makers.js';
import { VIDEOS, filmKey } from '../data/videos.js';
import { KERNDOELEN } from '../data/leerdoelen.js';

const VOL = 12;
const KORT = { '21A': 'Computers', '21B': 'Zoeken', '21C': 'Data', '21D': 'AI', '22A': 'Maken', '22B': 'Programmeren', '23A': 'Veiligheid', '23B': 'Online samen', '23C': 'Toekomst' };
export const ACTIVITEITEN = [
  ...MODULES.filter((m) => m.status !== 'gepland').map((m) => ({ id: m.id, titel: m.titel, leerdoelen: m.leerdoelen, link: `#/module/${m.id}`, max: m.niveaus.filter((n) => n !== 'eindeloos').length * 3 })),
  ...MISSIES.map((m) => ({ id: missieKey(m.id), titel: m.titel, leerdoelen: m.leerdoelen, link: `#/missie/${m.id}`, max: 3 })),
  ...MAKERS.map((m) => ({ id: makerKey(m.id), titel: m.titel, leerdoelen: m.leerdoelen, link: `#/maken/${m.id}`, max: 3 })),
  ...VIDEOS.map((v) => ({ id: filmKey(v.id), titel: v.titel, leerdoelen: v.leerdoelen, link: `#/film/${v.id}`, max: 3 })),
];
const raakt = (a, code) => a.leerdoelen.some((l) => l.startsWith(`${code}-`));

/** progress: rijen met moduleId/module_id, level en stars. Geeft per kerndoel { code, naam, kort, deel (0-1), sterren, niveau, tip }. */
export function vaardigheden(progress = []) {
  const per = new Map();
  for (const p of progress) { if (p.level === 'eindeloos') continue; const id = p.moduleId ?? p.module_id; per.set(id, (per.get(id) || 0) + (p.stars || 0)); }
  return KERNDOELEN.map((k) => {
    const bij = ACTIVITEITEN.filter((a) => raakt(a, k.code)); const sterren = bij.reduce((n, a) => n + (per.get(a.id) || 0), 0); const vol = Math.min(VOL, bij.reduce((n, a) => n + a.max, 0)) || 1; const deel = Math.min(1, sterren / vol);
    return { code: k.code, naam: k.naam, kort: KORT[k.code] || k.naam, sterren, deel, niveau: deel >= 1 ? 'Sterk' : deel >= 0.5 ? 'Goed op weg' : deel > 0 ? 'Begonnen' : 'Nog niet geprobeerd', tip: bij.find((a) => !per.get(a.id)) || bij.find((a) => (per.get(a.id) || 0) < a.max) || null };
  });
}

/** Web-grafiek met een punt per kerndoel. */
export function vaardigWeb(lijst, size = 340) {
  const m = size / 2; const r = m - 62; const hoek = (i) => (Math.PI * 2 * i) / lijst.length - Math.PI / 2; const punt = (i, d) => `${(m + Math.cos(hoek(i)) * r * d).toFixed(1)},${(m + Math.sin(hoek(i)) * r * d).toFixed(1)}`;
  return `<svg class="vweb" viewBox="0 0 ${size} ${size}" role="img" aria-label="${lijst.map((v) => `${v.kort}: ${v.niveau}`).join(', ')}">
    ${[0.25, 0.5, 0.75, 1].map((d) => `<polygon points="${lijst.map((_, i) => punt(i, d)).join(' ')}" class="vweb__ring"/>`).join('')}
    ${lijst.map((_, i) => `<line x1="${m}" y1="${m}" x2="${punt(i, 1).split(',')[0]}" y2="${punt(i, 1).split(',')[1]}" class="vweb__ring"/>`).join('')}
    <polygon points="${lijst.map((v, i) => punt(i, Math.max(0.04, v.deel))).join(' ')}" class="vweb__vlak"/>
    ${lijst.map((v, i) => { const [x, y] = punt(i, 1.16).split(',').map(Number); const [px, py] = punt(i, Math.max(0.04, v.deel)).split(','); return `<circle cx="${px}" cy="${py}" r="4" class="vweb__punt"/><text x="${x}" y="${y + 4}" text-anchor="${Math.abs(x - m) < 12 ? 'middle' : x > m ? 'start' : 'end'}">${v.kort}</text>`; }).join('')}</svg>`;
}
