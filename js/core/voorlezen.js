// Voorlezen met de stem die al op het apparaat staat. Alleen een lokale stem: sommige browsers bieden ook
// stemmen aan die de tekst naar internet sturen, en die gebruiken we niet. Het geluidsslot van de docent
// wint altijd: gaat het slot dicht of begint de pauze, dan stopt het voorlezen meteen.

import { onClassroomState, soundAllowed } from './classroom-live.js';
import { feedback } from './feedback.js';

let bezig = false; let beurt = 0; let gemarkeerd = null;
const wie = new Set();
export const onVoorlezen = (cb) => { wie.add(cb); };
export const leestVoor = () => bezig;
export const kanVoorlezen = () => 'speechSynthesis' in window && soundAllowed(true);

const zet = (b) => { if (b !== bezig) { bezig = b; wie.forEach((cb) => cb(b)); } };
const markeer = (el) => { gemarkeerd?.classList.remove('leest-nu'); gemarkeerd = el; el?.classList.add('leest-nu'); };

async function stem() {
  const zoek = () => {
    const nl = speechSynthesis.getVoices().filter((v) => v.localService && /^nl/i.test(v.lang));
    return nl.find((v) => /^nl[-_]NL/i.test(v.lang)) || nl[0];
  };
  if (!speechSynthesis.getVoices().length) await new Promise((r) => { speechSynthesis.addEventListener('voiceschanged', r, { once: true }); setTimeout(r, 1000); });
  return zoek();
}

const BLOK = 'h1, h2, h3, h4, p, li, dt, dd, summary, label, button, a, [data-lees]';
/** Alles wat zichtbaar is op volgorde, elk stukje tekst één keer. In een les alleen de stap zelf. */
export function leesStukken(root) {
  const start = root.querySelector('.les__step') || root;
  return [...start.querySelectorAll(BLOK)].filter((el) => !el.querySelector(BLOK) && !el.closest('[aria-hidden="true"], [hidden], svg') && el.getClientRects().length)
    .map((el) => ({ el, tekst: el.innerText.replace(/\s+/g, ' ').trim() })).filter((s) => /\p{L}{2}/u.test(s.tekst));
}

export function stopVoorlezen() { beurt += 1; if ('speechSynthesis' in window) speechSynthesis.cancel(); markeer(null); zet(false); }

export async function leesVoor(root) {
  if (bezig) { stopVoorlezen(); return; }
  if (!kanVoorlezen()) return;
  const mijn = ++beurt; zet(true);
  const stemNu = await stem(); if (mijn !== beurt) return;
  if (!stemNu) { zet(false); feedback.coach('Dit apparaat heeft geen Nederlandse stem. Vraag je docent of die erbij kan in de instellingen van het apparaat.', { type: 'info', ms: 8000 }); return; }
  for (const { el, tekst } of leesStukken(root)) {
    if (mijn !== beurt) return;
    if (!el.isConnected) continue;
    markeer(el); el.scrollIntoView({ block: 'nearest' });
    await new Promise((klaar) => {
      const u = new SpeechSynthesisUtterance(tekst); u.voice = stemNu; u.lang = stemNu.lang; u.rate = 0.95; u.onend = klaar; u.onerror = klaar;
      speechSynthesis.speak(u);
    });
  }
  if (mijn === beurt) { markeer(null); zet(false); }
}

addEventListener('hashchange', stopVoorlezen);
addEventListener('pagehide', stopVoorlezen);
onClassroomState((s) => { if (bezig && (s.paused || !soundAllowed(true))) stopVoorlezen(); });
