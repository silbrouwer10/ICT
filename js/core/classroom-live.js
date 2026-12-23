// Live klasstatus op leerlingschermen: "Kijk op het bord"-pauze en het geluidsslot.
// Luistert via de sync-adapter (realtime + polling) en zet een overlay over de hele app.
// De overlay vangt alle klikken en toetsen af; de onderliggende pagina blijft intact,
// zodat de leerling na hervatten precies verder gaat waar hij was.

import { getSync } from './sync-adapter.js';
import { icon } from './icons.js';
import { activeModule } from './module-loader.js';

let state = { paused: false, soundLocked: true, homeModeAllowed: false };
const listeners = new Set();

export function classroomState() { return state; }

/** Abonneer op statuswijzigingen (bijv. audio-manager, video-embeds). Geeft unsubscribe terug. */
export function onClassroomState(cb) { listeners.add(cb); cb(state); return () => listeners.delete(cb); }

/** Mag er nu geluid of video? Het docentslot wint altijd van de Thuis-modus van de leerling. */
export function soundAllowed(homeModeOn) {
  return !state.soundLocked && state.homeModeAllowed && Boolean(homeModeOn);
}

export async function startClassroomLive(classId = null) {
  const sync = await getSync();
  const overlay = buildOverlay();
  const apply = (next) => {
    const wasPaused = state.paused;
    state = next;
    overlay.dataset.open = String(state.paused);
    overlay.setAttribute('aria-hidden', String(!state.paused));
    overlay.querySelector('.overlay-pause__msg').hidden = !state.pauseMessage;
    overlay.querySelector('.overlay-pause__msg').textContent = state.pauseMessage || '';
    document.documentElement.dataset.soundLocked = String(state.soundLocked);
    if (state.paused && !wasPaused) { activeModule()?.pause?.(); document.activeElement?.blur?.(); }
    if (!state.paused && wasPaused) activeModule()?.resume?.();
    listeners.forEach((cb) => cb(state));
  };
  // Geen verbinding bij het openen? Dan haalt het abonnement hieronder de stand op zodra het kan.
  await sync.getClassroomState(classId).then(apply, () => {});
  return sync.subscribeClassroomState(classId, apply);
}

function buildOverlay() {
  let el = document.getElementById('overlay-pause');
  if (el) return el;
  el = document.createElement('div');
  el.id = 'overlay-pause';
  el.className = 'overlay-pause';
  el.setAttribute('role', 'alertdialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-labelledby', 'overlay-pause-title');
  el.innerHTML = `
    <div class="overlay-pause__inner">
      <div class="overlay-pause__ring">${icon('pause', { size: 44, stroke: 1.5 })}</div>
      <h2 id="overlay-pause-title">Pauze</h2>
      <p>Sluit je laptop en kijk naar het bord.</p>
      <div class="overlay-pause__msg" hidden></div>
    </div>`;
  // Alle invoer afvangen zolang de pauze aanstaat.
  const block = (e) => { if (el.dataset.open === 'true') { e.preventDefault(); e.stopPropagation(); } };
  ['keydown', 'pointerdown', 'wheel', 'touchstart'].forEach((t) => window.addEventListener(t, block, { capture: true, passive: false }));
  document.body.append(el);
  return el;
}
