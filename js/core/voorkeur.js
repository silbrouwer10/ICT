// Wat vindt deze leerling leuk en wat wil die leren? Blijft op dit apparaat, per leerling apart.
// Spellen met eigen inhoud per hobby vragen hier om een wereld.
import { store } from './store.js';
import { currentStudent } from './session.js';
import { WERELDEN, wereldById, wereldenVan, dingSVG, dingURL } from '../data/werelden.js';
import { LEERWENSEN, wensById } from '../data/leerwensen.js';
import { HOBBYS } from '../data/hobbys.js';
import { esc } from './ui.js';

export { WERELDEN, wereldById, dingSVG, dingURL };
export const MAX = 3;
const sleutel = () => `voorkeur:${currentStudent()?.id || 'gast'}`;

export function voorkeur() {
  const v = store.get(sleutel(), null) || {};
  return { hobbys: (v.hobbys || []).filter((id) => wereldById.has(id)).slice(0, MAX), wensen: (v.wensen || []).filter((id) => wensById.has(id)).slice(0, MAX) };
}
export const zetVoorkeur = (v) => store.set(sleutel(), { ...voorkeur(), ...v });

/** Een rij werelden voor een spel: eerst jouw hobby's, dan verwante hobby's, dan de rest. */
export function mijnWerelden(n, eerste = voorkeur().hobbys) {
  const hussel = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const eigen = eerste.map((id) => wereldById.get(id)).filter(Boolean);
  const groepen = new Set(eigen.map((x) => x.groep));
  const rij = [...new Set([...eigen, ...hussel([...groepen].flatMap(wereldenVan)), ...hussel(WERELDEN)])];
  return Array.from({ length: n }, (_, i) => rij[i % rij.length]);
}

/** Knoppen met alle hobby's, per groep. `gekozen` is een lijst met ids. */
export const hobbyKnoppen = (gekozen = []) => HOBBYS.map((h) => `<fieldset class="hk"><legend>${esc(h.label)}</legend><div>${wereldenVan(h.id).map((x) => `<button type="button" class="hk__b" data-hobby="${x.id}" aria-pressed="${gekozen.includes(x.id)}">${dingSVG(x.id, 40)}<span>${esc(x.label)}</span></button>`).join('')}</div></fieldset>`).join('');
export const wensKnoppen = (gekozen = []) => LEERWENSEN.map((x) => `<button type="button" class="chip" data-wens="${x.id}" aria-pressed="${gekozen.includes(x.id)}">${esc(x.label)}</button>`).join('');

/** Laat een spel beginnen met de hobby van de leerling. Nog niets gekozen? Dan eerst kiezen. */
export function metHobby(g, begin) {
  if (voorkeur().hobbys.length) { begin(); return; }
  const vlak = g.vlak();
  vlak.innerHTML = `<div class="gk-head"><div><h3>Wat doe jij graag?</h3><p>Dit spel gebruikt jouw hobby. Kies er een. Heb je geen hobby? Pak wat je leuk lijkt.</p></div></div><div class="hk-lijst">${hobbyKnoppen()}</div>`;
  g.on(vlak, 'click', (e) => { const b = e.target.closest('[data-hobby]'); if (!b) return; zetVoorkeur({ hobbys: [b.dataset.hobby] }); begin(); });
}
