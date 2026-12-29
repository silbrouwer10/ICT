// Live klasbediening: "Kijk op het bord", link delen, geluidsslot, Thuis-modus, lesfase en speeltijd in de arcade.
import { icon } from '../core/icons.js';
import { esc, guard } from '../core/ui.js';
import { LESSEN } from '../data/lessen/index.js';
import { maakDeelLink } from './deel-link.js';
import { maakSamen } from './samen.js';
import { arcadeFreeNow } from '../core/sync-adapter.js';

const FASES = [
  { id: 'start', label: 'Les open', uitleg: 'Iedereen werkt de route door' },
  { id: 'exit', label: 'Exit-ticket', uitleg: 'Iedereen naar het exit-ticket' },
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
      <section class="adm-card adm-deel"></section>
      <section class="adm-card adm-lesson">
        <h2>Les-modus</h2>
        <select class="field" data-field="lesson">
          <option value="">Geen les actief (vrij ontdekken)</option>
          ${[...new Set(LESSEN.map((l) => l.periode || 0))].map((p) => `<optgroup label="${p ? `Periode ${p}` : 'Overig'}">${LESSEN.filter((l) => (l.periode || 0) === p).map((l) => `<option value="${l.id}">Les ${Number(l.id.replace(/\D/g, '')) || esc(l.id)} · ${esc(l.titel)}</option>`).join('')}</optgroup>`).join('')}
        </select>
        <div class="adm-phases">
          ${FASES.map((p) => `<button type="button" class="adm-phase" data-phase="${p.id}"><b>${p.label}</b><small>${p.uitleg}</small></button>`).join('')}
        </div>
      </section>
      <section class="adm-card adm-arcade">
        <div class="adm-pause__head">
          <h2>Arcade</h2>
          <span class="adm-pill" data-pill="arcade"></span>
        </div>
        <p class="adm-muted">Tijdens een les is de arcade dicht tot een leerling de route en het exit-ticket af heeft. Met speeltijd gaat hij voor iedereen gratis open.</p>
        <div class="adm-arcade__btns">
          ${[5, 10, 15].map((m) => `<button type="button" class="btn" data-arcade="${m}">${icon('timer', { size: 18 })} ${m} min speeltijd</button>`).join('')}
          <button type="button" class="btn btn--ghost" data-arcade="0">Stop speeltijd</button>
        </div>
        <label class="switch"><input type="checkbox" data-field="duels"><span></span><div><b>Duels toestaan</b><small>Leerlingen puzzelen 60 seconden tegen een klasgenoot, op schuilnaam. Zet dit uit als je rust wilt.</small></div></label>
      </section>
    </div>
    <div class="adm-live adm-samen"></div>`;

  const $ = (s) => root.querySelector(s);
  const samen = maakSamen($('.adm-samen'), sync, toast, { scope: () => scope, state: () => state, set: (p, m) => set(p, m) });

  const deel = maakDeelLink($('.adm-deel'), sync, toast, { scope: () => scope, state: () => state, classes });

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
    $('[data-field="duels"]').checked = state.duelsOpen;
    $('[data-field="lesson"]').value = state.activeLesson || '';
    paintArcade();
    deel.verf();
    $('.adm-samen').hidden = !state.samen;
    if (state.samen) samen.verf();
    $('.adm-phases').hidden = !state.activeLesson;
    root.querySelectorAll('.adm-phase').forEach((b) => {
      b.setAttribute('aria-pressed', String(state.lessonPhase === b.dataset.phase));
    });
  };

  function paintArcade() {
    const free = arcadeFreeNow(state);
    const left = free ? Math.ceil((new Date(state.arcadeUntil) - Date.now()) / 1000) : 0;
    const pill = $('[data-pill="arcade"]');
    pill.textContent = free ? `Speeltijd: nog ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : state.activeLesson ? 'Dicht tot les af is' : 'Open (kost munten)';
    pill.classList.toggle('is-live', free);
    $('[data-arcade="0"]').hidden = !free;
  }
  const arcadeTick = setInterval(() => { if (root.isConnected) paintArcade(); }, 1000);

  // Een stip op de klasknop: deze klas staat nu op pauze.
  const paintChips = async () => {
    const pauze = new Set(await sync.pausedClasses().catch(() => []));
    root.querySelectorAll('.adm-scope [data-scope]').forEach((b) => {
      const aan = pauze.has(b.dataset.scope);
      b.classList.toggle('is-paused', aan);
      b.title = aan ? 'Deze klas staat op pauze' : '';
    });
  };

  const subscribe = () => {
    stop?.();
    stop = sync.subscribeClassroomState(scope, (s) => { state = s; paint(); paintChips(); });
  };

  const set = async (patch, msg) => {
    await sync.setClassroomState(scope, patch);
    state = await sync.getClassroomState(scope);
    paint(); paintChips();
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
    await set({ paused: pausing, pauseMessage: pausing ? $('[data-field="msg"]').value.trim() : '' },
      pausing ? 'Pauze staat aan.' : 'Les hervat.');
  });
  $('[data-field="sound"]').addEventListener('change', (e) => set({ soundLocked: e.target.checked, ...(e.target.checked && { homeModeAllowed: false }) }, e.target.checked ? 'Geluidsslot aan.' : 'Geluidsslot uit.'));
  $('[data-field="duels"]').addEventListener('change', (e) => set({ duelsOpen: e.target.checked }, e.target.checked ? 'Duels staan open.' : 'Duels staan dicht.').catch(() => { toast('Dit werkt zodra de database is bijgewerkt.'); paint(); }));
  $('[data-field="home"]').addEventListener('change', (e) => set({ homeModeAllowed: e.target.checked }));
  $('[data-field="lesson"]').addEventListener('change', (e) => set({ activeLesson: e.target.value || null, lessonPhase: e.target.value ? 'start' : null }, e.target.value ? 'Les-modus gestart.' : 'Les-modus uit.'));
  root.querySelectorAll('.adm-phase').forEach((b) => guard(b, () => set({ lessonPhase: b.dataset.phase }, `Fase: ${b.querySelector('b').textContent}.`)));
  root.querySelectorAll('[data-arcade]').forEach((b) => guard(b, () => {
    const min = Number(b.dataset.arcade);
    return set({ arcadeUntil: min ? new Date(Date.now() + min * 60000).toISOString() : null },
      min ? `Speeltijd: ${min} minuten de arcade gratis open.` : 'Speeltijd gestopt.');
  }));

  subscribe();
  paint(); paintChips();
  return () => { samen.stop(); stop?.(); clearInterval(arcadeTick); };
}
