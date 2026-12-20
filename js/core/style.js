// Mijn stijl: elke leerling kiest zelf kleuren, patroon, letters en vorm.
// Wordt per leerling op dit apparaat bewaard (geen persoonsgegevens, niets naar de server).
// Licht/donker blijft in theme.js en werkt met elk kleurthema.

import { store } from './store.js';

export const STIJL = {
  kleur: [
    { id: 'nacht', label: 'Nacht', kleuren: ['#7c5cff', '#3ddcff', '#ff5fa8'] },
    { id: 'bloesem', label: 'Bloesem', kleuren: ['#ff6fa8', '#ffb38a', '#c58cff'] },
    { id: 'lavendel', label: 'Lavendel', kleuren: ['#b79cff', '#ff9ad5', '#7cc8ff'] },
    { id: 'lagune', label: 'Lagune', kleuren: ['#19d3bf', '#3d8bff', '#8ef0c6'] },
    { id: 'zonsondergang', label: 'Zonsondergang', kleuren: ['#ff8a4c', '#ff5f8f', '#8b5cf6'] },
    { id: 'oceaan', label: 'Oceaan', kleuren: ['#4f8dff', '#36d6ff', '#6f5cff'] },
    { id: 'bos', label: 'Bos', kleuren: ['#3ccf7f', '#b5e04a', '#2bb7a5'] },
    { id: 'kers', label: 'Kers', kleuren: ['#ff4d6d', '#ffb547', '#ff7ab8'] },
  ],
  patroon: [
    { id: 'lichtjes', label: 'Lichtjes' },
    { id: 'stippen', label: 'Stippen' },
    { id: 'confetti', label: 'Confetti' },
    { id: 'terrazzo', label: 'Terrazzo' },
    { id: 'golven', label: 'Golven' },
    { id: 'ruit', label: 'Ruit' },
    { id: 'raster', label: 'Raster' },
    { id: 'geen', label: 'Rustig' },
  ],
  letters: [
    { id: 'tech', label: 'Tech', font: "'Space Grotesk'" },
    { id: 'rond', label: 'Rond', font: "'Nunito'" },
    { id: 'strak', label: 'Strak', font: "'Inter'" },
  ],
  vorm: [
    { id: 'strak', label: 'Strak' },
    { id: 'rond', label: 'Rond' },
    { id: 'zacht', label: 'Zacht' },
  ],
};
export const STANDAARD = { kleur: 'nacht', patroon: 'lichtjes', letters: 'tech', vorm: 'rond' };

const key = (sid) => `stijl:${sid || 'gast'}`;

export function getStyle(sid) {
  return { ...STANDAARD, ...(store.get(key(sid), {}) || {}) };
}
export function hasChosenStyle(sid) { return Boolean(store.get(key(sid))); }

/** Zet de stijl op de pagina. Standaardwaarden halen het attribuut weg, zodat de basis-CSS geldt. */
export function applyStyle(s = STANDAARD) {
  const root = document.documentElement;
  const set = (attr, val, std) => { if (val && val !== std) root.dataset[attr] = val; else delete root.dataset[attr]; };
  set('kleur', s.kleur, 'nacht');
  set('patroon', s.patroon, 'lichtjes');
  set('letters', s.letters, 'tech');
  set('vorm', s.vorm, 'rond');
}

export function saveStyle(sid, patch) {
  const next = { ...getStyle(sid), ...patch };
  for (const [k, v] of Object.entries(next)) if (!STIJL[k]?.some((o) => o.id === v)) next[k] = STANDAARD[k];
  store.set(key(sid), next);
  applyStyle(next);
  return next;
}
