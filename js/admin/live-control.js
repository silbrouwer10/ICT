// Live klasbediening: "Kijk op het bord", geluidsslot, Thuis-modus en lesfase.
import { icon } from '../core/icons.js';
import { esc, guard } from '../core/ui.js';
import { LESSEN } from '../data/lessen/index.js';

const FASES = [
  { id: 'start', label: 'Start', uitleg: 'Voorkennis ophalen' },
  { id: 'kern', label: 'Ontdekken', uitleg: 'Missies van vandaag' },
  { id: 'exit', label: 'Exit-ticket', uitleg: 'Max. 60 seconden' },
];

export async function renderLive(root, sync, toast) {
  const classes = (await sync.listClasses()).filter((c) => c.status === 'active');
  let scope = null; // null = alle klassen
  let state = await sync.getClassroomState(null);
  let stop = null;

  root.innerHTML = `
    <div class="adm-scope" role="group" aria-label="Voor wie">
      <button type="button" class="chip" data-scope="" aria-pressed="true">Alle klassen</button>
      ${classes.map((c) => `<button type="button" class="chip" data-scope="${esc(c.id)}" aria-pressed="false">${esc(c.code)}</button>`).join('')}
    </div>
    <div class="adm-live">
      <section class="adm-card adm-pause">
        <div class="adm-pause__head">
          <h2>Kijk op het bord</h2>
          <span class="adm-pill" data-pill="pause"></span>
        </div>
        <p class="adm-muted">Alle schermen gaan binnen een paar seconden op pauze. Leerlingen gaan daarna precies verder waar ze waren.</p>
        <input class="field" data-field="msg" maxlength="140" placeholder="Optioneel bericht, bijv. 'We bespreken de lussen samen.'">
        <button type="button" class="adm-bigbtn" data-act="pause"></button>
      </section>
      <section class="adm-card">
        <h2>Geluid en video</h2>
        <label class="switch"><input type="checkbox" data-field="sound"><span></span><div><b>Geluidsslot</b><small>Zet al het geluid en alle video uit. Leerlingen kunnen dit niet omzeilen.</small></div></label>
        <label class="switch"><input type="checkbox" data-field="home"><span></span><div><b>Thuis-modus toestaan</b><small>Leerlingen mogen zelf geluid en gecureerde video's aanzetten (alleen als het slot uit staat).</small></div></label>
      </section>
      <section class="adm-card adm-lesson">
        <h2>Les-modus</h2>
        <select class="field" data-field="lesson">
          <option value="">Geen les actief (vrij ontdekken)</option>
          ${LESSEN.map((l) => `<option value="${l.id}">${esc(l.id)} · ${esc(l.titel)}</option>`).join('')}
        </select>
        <div class="adm-phases">
          ${FASES.map((p) => `<button type="button" class="adm-phase" data-phase="${p.id}"><b>${p.label}</b><small>${p.uitleg}</small></button>`).join('')}
        </div>
      </section>
    </div>`;

  const $ = (s) => root.querySelector(s);

  const paint = () => {
    const paused = Boolean(state.paused);
    $('[data-pill="pause"]').textContent = paused ? 'Pauze actief' : 'Les loopt';
    $('[data-pill="pause"]').classList.toggle('is-live', paused);
    $('[data-act="pause"]').innerHTML = paused
      ? `${icon('arrow-right', { size: 28 })} Hervat de les`
      : `${icon('pause', { size: 28 })} Zet alles op pauze`;
    $('[data-act="pause"]').classList.toggle('is-paused', paused);
    $('[data-field="sound"]').checked = Boolean(state.soundLocked);
    $('[data-field="home"]').checked = Boolean(state.homeModeAllowed);
    $('[data-field="home"]').disabled = Boolean(state.soundLocked);
    $('[data-field="lesson"]').value = state.activeLesson || '';
    root.querySelectorAll('.adm-phase').forEach((b) => {
      b.disabled = !state.activeLesson;
      b.setAttribute('aria-pressed', String(state.lessonPhase === b.dataset.phase));
    });
  };

  const subscribe = () => {
    stop?.();
    stop = sync.subscribeClassroomState(scope, (s) => { state = s; paint(); });
  };

  const set = async (patch, msg) => {
    await sync.setClassroomState(scope, patch);
    state = await sync.getClassroomState(scope);
    paint();
    if (msg) toast(msg);
  };

  root.querySelector('.adm-scope').addEventListener('click', async (e) => {
    const b = e.target.closest('.chip'); if (!b) return;
    scope = b.dataset.scope || null;
    root.querySelectorAll('.adm-scope .chip').forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
    state = await sync.getClassroomState(scope);
    subscribe(); paint();
  });

  guard($('[data-act="pause"]'), async () => {
    const pausing = !state.paused;
    if (!pausing && scope && (await sync.getClassroomState(null)).paused) {
      toast('De pauze staat aan voor alle klassen. Kies "Alle klassen" om te hervatten.'); return;
    }
    await set({ paused: pausing, pauseMessage: pausing ? $('[data-field="msg"]').value.trim() : '' },
      pausing ? 'Pauze staat aan.' : 'Les hervat.');
  });
  $('[data-field="sound"]').addEventListener('change', (e) => set({ soundLocked: e.target.checked, ...(e.target.checked && { homeModeAllowed: false }) }, e.target.checked ? 'Geluidsslot aan.' : 'Geluidsslot uit.'));
  $('[data-field="home"]').addEventListener('change', (e) => set({ homeModeAllowed: e.target.checked }));
  $('[data-field="lesson"]').addEventListener('change', (e) => set({ activeLesson: e.target.value || null, lessonPhase: e.target.value ? 'start' : null }, e.target.value ? 'Les-modus gestart.' : 'Les-modus uit.'));
  root.querySelectorAll('.adm-phase').forEach((b) => guard(b, () => set({ lessonPhase: b.dataset.phase }, `Fase: ${b.querySelector('b').textContent}.`)));

  subscribe();
  paint();
  return () => stop?.();
}
