// Les: alles wat je tijdens de les nodig hebt op één scherm. Les starten, "Kijk op het bord", geluid, link delen en
// zien wie waar is. Wat je minder vaak gebruikt (speeltijd, duels, stelling, klasdoel) zit onder "Meer".
import { icon } from '../core/icons.js';
import { esc, guard } from '../core/ui.js';
import { store } from '../core/store.js';
import { LESSEN } from '../data/lessen/index.js';
import { maakDeelLink } from './deel-link.js';
import { maakSamen } from './samen.js';
import { renderLesoverzicht } from './lesoverzicht.js';
import { startKlas, onthoudKlas } from './klaskeuze.js';
import { arcadeFreeNow } from '../core/sync-adapter.js';

const nr = (l) => Number(l.id.replace(/\D/g, ''));
const laatsteSleutel = (scope) => `laatste-les:${scope || 'alle'}`;

/** De les na de les die je het laatst met deze klas deed. */
function volgendeLes(scope) {
  const i = LESSEN.findIndex((l) => l.id === store.get(laatsteSleutel(scope)));
  return LESSEN[Math.min(i + 1, LESSEN.length - 1)].id;
}

export async function renderLive(root, sync, toast) {
  const classes = (await sync.listClasses()).filter((c) => c.status === 'active');
  let scope = await startKlas(classes, (id) => sync.listStudents(id)); // null = alle klassen
  let state = await sync.getClassroomState(scope);
  let stop = null; let overzicht = null; let weg = false;

  root.innerHTML = `
    <div class="adm-scope" role="group" aria-label="Voor welke klas">
      ${classes.map((c) => `<button type="button" class="chip" data-klas="${esc(c.id)}" aria-pressed="${c.id === scope}">${esc(c.code)}</button>`).join('')}
      <button type="button" class="chip" data-klas="" aria-pressed="${!scope}">Alle klassen</button>
    </div>
    <div class="adm-live">
      <section class="adm-card adm-les">
        <div data-deel="kies">
          <label class="adm-les__kies"><h2>Welke les ga je doen?</h2>
          <select class="field" data-field="lesson">
            ${[...new Set(LESSEN.map((l) => l.periode || 0))].map((p) => `<optgroup label="${p ? `Periode ${p}` : 'Overig'}">${LESSEN.filter((l) => (l.periode || 0) === p).map((l) => `<option value="${l.id}">Les ${nr(l) || esc(l.id)} · ${esc(l.titel)}</option>`).join('')}</optgroup>`).join('')}
          </select></label>
          <button type="button" class="btn btn--primary btn--lg" data-act="start">${icon('play', { size: 20 })} Start de les</button>
          <p class="adm-muted">Zonder les mogen leerlingen vrij kiezen wat ze doen.</p>
        </div>
        <div data-deel="loopt" hidden>
          <span class="adm-pill">Nu bezig</span>
          <h2 data-titel></h2>
          <p class="adm-muted" data-fase role="status"></p>
          <div class="adm-actions">
            <button type="button" class="btn btn--primary btn--lg" data-phase></button>
            <button type="button" class="btn btn--ghost btn--lg" data-act="stop">Stop de les</button>
          </div>
        </div>
        <label class="switch adm-les__geluid"><input type="checkbox" data-field="geluid"><span></span><div><b>Geluid en video toestaan</b><small>Staat dit uit, dan is alles stil. Staat het aan, dan kiest elke leerling zelf met de luidsprekerknop.</small></div></label>
      </section>
      <section class="adm-card adm-pause">
        <div class="adm-pause__head">
          <h2>Kijk op het bord</h2>
          <span class="adm-pill" data-pill="pause" hidden>Pauze staat aan</span>
        </div>
        <input class="field" data-field="msg" maxlength="140" aria-label="Bericht bij de pauze" placeholder="Bericht erbij? Mag leeg blijven.">
        <button type="button" class="adm-bigbtn" data-act="pause"></button>
        <p class="adm-muted">Leerlingen gaan daarna precies verder waar ze waren.</p>
      </section>
    </div>
    <section class="adm-card adm-deel"></section>
    <div class="adm-wie"></div>
    <details class="adm-meer">
      <summary>${icon('chevron-right', { size: 20 })} <b>Meer voor in de les</b> <span>Speeltijd, duels, stelling en klasdoel</span></summary>
      <div class="adm-live adm-live--gelijk">
        <section class="adm-card">
          <div class="adm-pause__head"><h2>Speeltijd</h2><span class="adm-pill" data-pill="arcade" hidden></span></div>
          <p class="adm-muted">Tijdens een les gaat de arcade pas open als een leerling klaar is. Met speeltijd gaat hij voor iedereen gratis open.</p>
          <div class="adm-actions">
            ${[5, 10, 15].map((m) => `<button type="button" class="btn" data-arcade="${m}">${icon('timer', { size: 18 })} ${m} min</button>`).join('')}
            <button type="button" class="btn btn--ghost" data-arcade="0">Stop speeltijd</button>
          </div>
        </section>
        <section class="adm-card">
          <h2>Duels</h2>
          <label class="switch"><input type="checkbox" data-field="duels"><span></span><div><b>Duels toestaan</b><small>60 seconden puzzelen tegen een klasgenoot, op schuilnaam. Zet dit uit als je rust wilt.</small></div></label>
        </section>
      </div>
      <div class="adm-live adm-live--gelijk adm-samen"></div>
    </details>`;

  const $ = (s) => root.querySelector(s);
  const samen = maakSamen($('.adm-samen'), sync, toast, { scope: () => scope, state: () => state, set: (p, m) => set(p, m) });

  const deel = maakDeelLink($('.adm-deel'), sync, toast, { scope: () => scope, state: () => state, classes });

  const paint = () => {
    const paused = Boolean(state.paused); const les = LESSEN.find((l) => l.id === state.activeLesson); const exit = state.lessonPhase === 'exit';
    $('[data-pill="pause"]').hidden = !paused;
    $('[data-act="pause"]').innerHTML = paused ? `${icon('play', { size: 28 })} Ga verder` : `${icon('pause', { size: 28 })} Zet op pauze`;
    $('[data-act="pause"]').classList.toggle('is-paused', paused);
    $('[data-field="msg"]').hidden = paused;
    $('[data-field="geluid"]').checked = !state.soundLocked && Boolean(state.homeModeAllowed);
    $('[data-field="duels"]').checked = state.duelsOpen;
    $('[data-deel="kies"]').hidden = Boolean(state.activeLesson); $('[data-deel="loopt"]').hidden = !state.activeLesson;
    if (state.activeLesson) {
      $('[data-titel]').textContent = les ? `Les ${nr(les)}: ${les.titel}` : state.activeLesson;
      $('[data-fase]').textContent = exit ? 'Iedereen vult nu het exit-ticket in.' : 'Leerlingen werken de stappen door.';
      const b = $('[data-phase]'); b.dataset.phase = exit ? 'start' : 'exit';
      b.innerHTML = exit ? 'Terug naar de les' : `${icon('clipboard-check', { size: 20 })} Naar het exit-ticket`;
    }
    paintArcade();
    deel.verf();
    $('.adm-samen').hidden = !state.samen;
    if (state.samen) samen.verf();
  };

  function paintArcade() {
    const free = arcadeFreeNow(state);
    const left = free ? Math.ceil((new Date(state.arcadeUntil) - Date.now()) / 1000) : 0;
    const pill = $('[data-pill="arcade"]');
    pill.hidden = !free; pill.textContent = `Nog ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    $('[data-arcade="0"]').hidden = !free;
  }
  const arcadeTick = setInterval(() => { if (root.isConnected) paintArcade(); }, 1000);

  // Een stip op de klasknop: deze klas staat nu op pauze.
  const paintChips = async () => {
    const pauze = new Set(await sync.pausedClasses().catch(() => []));
    root.querySelectorAll('.adm-scope [data-klas]').forEach((b) => {
      const aan = pauze.has(b.dataset.klas);
      b.classList.toggle('is-paused', aan);
      b.title = aan ? 'Deze klas staat op pauze' : '';
    });
  };

  const subscribe = () => {
    stop?.();
    stop = sync.subscribeClassroomState(scope, (s) => { state = s; paint(); paintChips(); });
  };

  const toonWie = async () => {
    overzicht?.stop(); overzicht = null;
    const vak = document.createElement('div'); $('.adm-wie').replaceChildren(vak);
    if (!scope) { vak.innerHTML = `<p class="adm-muted">${classes.length ? 'Kies bovenaan één klas om te zien wie waar is.' : 'Maak eerst een klas aan bij <a href="#klassen">Klassen</a>.'}</p>`; return; }
    const o = await renderLesoverzicht(vak, sync, toast, scope);
    if (weg || !vak.isConnected) o.stop(); else overzicht = o;
  };

  const set = async (patch, msg) => {
    const doel = scope;
    await sync.setClassroomState(doel, patch);
    const nieuw = await sync.getClassroomState(doel);
    if (doel !== scope || weg) return;
    state = nieuw;
    paint(); paintChips(); overzicht?.ververs();
    if (msg) toast(msg);
  };

  // Loopt er speeltijd of een stelling? Klap "Meer" dan open, zodat je dat ziet.
  const openMeer = () => { if (arcadeFreeNow(state) || state.poll) $('.adm-meer').open = true; };
  const kiesLes = () => { $('[data-field="lesson"]').value = volgendeLes(scope); };

  root.querySelector('.adm-scope').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-klas]'); if (!b) return;
    const mijn = b.dataset.klas || null;
    scope = mijn; onthoudKlas(scope);
    root.querySelectorAll('.adm-scope .chip').forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
    const s = await sync.getClassroomState(mijn);
    if (mijn !== scope || weg) return;
    state = s;
    subscribe(); kiesLes(); paint(); openMeer(); toonWie();
  });

  guard($('[data-act="start"]'), async () => {
    const id = $('[data-field="lesson"]').value;
    await set({ activeLesson: id, lessonPhase: 'start' }, 'De les is gestart. Leerlingen zien hem op hun startpagina.');
    store.set(laatsteSleutel(scope), id);
  });
  guard($('[data-act="stop"]'), async () => { await set({ activeLesson: null, lessonPhase: null }, 'De les is gestopt.'); kiesLes(); });
  guard($('[data-phase]'), async () => {
    const naar = $('[data-phase]').dataset.phase;
    await set({ lessonPhase: naar }, naar === 'exit' ? 'Iedereen gaat naar het exit-ticket.' : 'De les staat weer open.');
  });
  guard($('[data-act="pause"]'), async () => {
    const pausing = !state.paused;
    await set({ paused: pausing, pauseMessage: pausing ? $('[data-field="msg"]').value.trim() : '' },
      pausing ? 'Alle schermen gaan op pauze.' : 'Iedereen kan verder.');
  });
  // Eén schakelaar voor het geluidsslot en de Thuis-modus: uit = slot dicht, aan = leerlingen mogen zelf kiezen.
  $('[data-field="geluid"]').addEventListener('change', (e) => set({ soundLocked: !e.target.checked, homeModeAllowed: e.target.checked }, e.target.checked ? 'Geluid en video mogen aan.' : 'Alles is stil.'));
  $('[data-field="duels"]').addEventListener('change', (e) => set({ duelsOpen: e.target.checked }, e.target.checked ? 'Duels staan open.' : 'Duels staan dicht.').catch(() => { toast('Dit werkt zodra de database is bijgewerkt.'); paint(); }));
  root.querySelectorAll('[data-arcade]').forEach((b) => guard(b, () => {
    const min = Number(b.dataset.arcade);
    return set({ arcadeUntil: min ? new Date(Date.now() + min * 60000).toISOString() : null },
      min ? `Speeltijd: ${min} minuten de arcade gratis open.` : 'Speeltijd gestopt.');
  }));

  subscribe(); kiesLes();
  paint(); openMeer(); paintChips(); await toonWie();
  return () => { weg = true; samen.stop(); overzicht?.stop(); stop?.(); clearInterval(arcadeTick); };
}
