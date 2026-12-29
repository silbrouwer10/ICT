// Arcade: korte minigames als beloning. Tijdens de les dicht tot je klaar bent,
// tijdens speeltijd van de docent gratis, anders kost een rondje munten.
// Geen XP, geen munten terug: alleen een eigen record. Zo wordt het nooit een manier om te "grinden".

import { ARCADE, arcadeById } from '../arcade/register.js';
import { arcadeAccess } from '../arcade/gate.js';
import { onClassroomState, classroomState } from '../core/classroom-live.js';
import { currentStudent, patchStudent } from '../core/session.js';
import { getSync } from '../core/sync-adapter.js';
import { audio } from '../core/audio.js';
import { feedback } from '../core/feedback.js';
import { store } from '../core/store.js';
import { icon } from '../core/icons.js';
import { spelKop } from './spelkop.js';
import { esc, guard } from '../core/ui.js';

const bestKey = (sid, gid) => `arcade-best:${sid}:${gid}`;
const today = () => new Date().toISOString().slice(0, 10);
const roundsKey = (sid) => `arcade-rondes:${sid}:${today()}`;
const mmss = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

export function renderArcade(root) {
  const student = currentStudent();
  let access = arcadeAccess(classroomState(), student);
  let session = null;       // lopende game
  let ticker = 0;

  // Alleen tonen als er iets bijzonders is: speeltijd loopt. De prijs staat al op elke knop.
  const statusPill = () => access.free
    ? `<span class="arc-pill arc-pill--free">${icon('timer', { size: 16 })} Speeltijd: nog <b data-left>${mmss(new Date(access.until) - Date.now())}</b> gratis</span>` : '';
  // Te weinig munten? Zeg meteen hoeveel er nog nodig is en waar je ze haalt.
  const tekort = () => {
    const mist = access.free ? 0 : access.price - (currentStudent()?.coins || 0);
    return mist > 0 ? `<p class="arc-tekort">${icon('coins', { size: 20 })}<span>Nog <b>${mist} ${mist === 1 ? 'munt' : 'munten'}</b> en je kunt spelen. Munten verdien je met lessen en spellen.</span><a class="btn btn--small" href="#/spellen">Verdien munten</a></p>` : '';
  };
  const kost = () => `${icon('coins', { size: 16 })} ${access.price}`;

  function renderLock() {
    const ls = access.lesson;
    const st = classroomState();
    const routeOk = ls.routeDone || st.lessonPhase === 'exit';
    const href = !routeOk ? `#/les/${access.lessonId}` : `#/exit/${access.lessonId}`;
    root.innerHTML = `${spelKop('arcade')}
      <section class="arc-lock">
        <div class="arc-lock__icon">${icon('lock', { size: 44, stroke: 1.5 })}</div>
        <h2>De arcade is dicht tijdens de les</h2>
        <p>Eerst de les, dan spelen. Zo heb je straks echt verdiend wat je speelt.</p>
        <ol class="arc-lock__steps">
          <li class="${routeOk ? 'done' : ''}">${icon(routeOk ? 'check' : 'route', { size: 18 })} Maak je lesroute af <small>${ls.done} van ${ls.total} stappen</small></li>
          <li class="${ls.exitDone ? 'done' : ''}">${icon(ls.exitDone ? 'check' : 'clipboard-check', { size: 18 })} Lever je exit-ticket in</li>
          <li>${icon('joystick', { size: 18 })} De arcade gaat open</li>
        </ol>
        <a class="btn btn--primary btn--lg" href="${href}">${!routeOk ? 'Verder met de les' : 'Naar het exit-ticket'} ${icon('arrow-right', { size: 20 })}</a>
        <p class="arc-lock__note">Zet je docent speeltijd aan? Dan gaat de arcade vanzelf open.</p>
      </section>`;
  }

  function renderLobby() {
    const sid = currentStudent()?.id;
    root.innerHTML = `
      ${spelKop('arcade', access.free ? 'Eén minuut per rondje. Hoe hoog kom jij?' : `Eén minuut per rondje. Een rondje kost ${access.price} munten.`)}
      ${statusPill()}${tekort()}
      <section class="arc-grid">
        ${ARCADE.map((g) => {
          const best = store.get(bestKey(sid, g.id), 0);
          return `
          <article class="arc-card" style="--k: var(${g.kleur})">
            <div class="arc-card__art" aria-hidden="true">${icon(g.ic, { size: 64, stroke: 1.25 })}<span></span><span></span><span></span></div>
            <div class="arc-card__body">
              <span class="arc-card__tag">${esc(g.leerdoel)}</span>
              <h2>${esc(g.titel)}</h2>
              <p>${esc(g.tagline)}</p>
              <div class="arc-card__foot">
                <span class="arc-card__best">${best ? `${icon('trophy', { size: 16 })} Record <b>${best}</b>` : ''}</span>
                <button type="button" class="btn btn--primary" data-play="${g.id}" ${access.free || (currentStudent()?.coins || 0) >= access.price ? '' : 'aria-disabled="true"'}>${access.free ? `${icon('play', { size: 18 })} Speel gratis` : `Speel ${kost()}`}</button>
              </div>
            </div>
          </article>`;
        }).join('')}
      </section>`;
    root.querySelectorAll('[data-play]').forEach((b) => guard(b, () => play(b.dataset.play)));
  }

  async function play(id) {
    const g = arcadeById.get(id);
    if (!g) return;
    access = arcadeAccess(classroomState(), currentStudent());
    if (!access.open) { renderLock(); return; }
    if (!access.free && (currentStudent()?.coins || 0) < access.price) { feedback.hint(`Een rondje kost ${access.price} munten. Die verdien je met lessen en spellen.`); return; }
    const sync = await getSync();
    let res;
    try { res = await sync.arcadeRound(); } catch { feedback.hint('Dat lukte niet. Check je wifi en probeer het nog een keer.'); return; }
    if (res?.error === 'te_weinig_munten') {
      feedback.hint(`Je hebt ${access.price} munten nodig. Die verdien je met lesstappen, spellen en je exit-ticket.`);
      return;
    }
    patchStudent({ coins: res.coins });
    store.set(roundsKey(currentStudent().id), store.get(roundsKey(currentStudent().id), 0) + 1);
    mount(g);
  }

  function mount(g) {
    root.innerHTML = `
      <section class="arc-play" style="--k: var(${g.kleur})">
        <header class="arc-play__head">
          <h1>${icon(g.ic, { size: 22 })} ${esc(g.titel)}</h1>
          <button type="button" class="btn btn--ghost" data-act="stop">${icon('x', { size: 18 })} Stoppen</button>
        </header>
        <div class="arc-stage"></div>
        <div class="arc-intro">
          <div class="arc-intro__card">
            <span class="arc-card__tag">${esc(g.leerdoel)}</span>
            <h2>${esc(g.titel)}</h2>
            <p>${esc(g.uitleg)}</p>
            <button type="button" class="btn btn--primary btn--lg" data-act="go">${icon('play', { size: 20 })} Start</button>
          </div>
        </div>
      </section>`;
    const stage = root.querySelector('.arc-stage');
    const intro = root.querySelector('.arc-intro');
    const inst = g.create(stage, { audio, feedback, onEnd: (r) => finish(g, r) });
    session = { g, inst, started: false };
    document.body.classList.add('is-playing');
    root.querySelector('[data-act="go"]').addEventListener('click', () => {
      intro.remove(); session.started = true;
      if (classroomState().paused) return;
      inst.start();
    }, { once: true });
    root.querySelector('[data-act="stop"]').addEventListener('click', () => {
      inst.destroy(); session = null; document.body.classList.remove('is-playing'); refreshAccess(true);
    });
  }

  function finish(g, r) {
    const sid = currentStudent()?.id;
    const best = store.get(bestKey(sid, g.id), 0);
    const record = r.score > best;
    if (record) store.set(bestKey(sid, g.id), r.score);
    session?.inst.destroy();
    session = null;
    document.body.classList.remove('is-playing');
    access = arcadeAccess(classroomState(), currentStudent());
    const rondes = store.get(roundsKey(sid), 0);
    root.innerHTML = `
      <section class="arc-result" style="--k: var(${g.kleur})">
        <span class="eyebrow">${esc(g.titel)}</span>
        <div class="arc-result__score ${record ? 'is-record' : ''}"><small>${record ? 'Nieuw record' : 'Score'}</small><b>${r.score}</b>${!record && best ? `<span>Record: ${best}</span>` : ''}</div>
        <ul class="arc-result__lines">${r.regels.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        ${r.tips?.length ? `<div class="arc-result__tips"><b>${icon('sparkles', { size: 16 })} Wat je kunt meenemen</b>${r.tips.map((x) => `<p>${esc(x)}</p>`).join('')}</div>` : ''}
        ${rondes >= 4 ? '<p class="arc-result__rest">Je hebt vandaag al een paar rondjes gespeeld. Even iets anders doen is ook goed.</p>' : ''}
        <div class="arc-result__btns">
          ${access.open ? `<button type="button" class="btn btn--primary btn--lg" data-again>${icon('rotate-ccw', { size: 18 })} Nog een rondje ${access.free ? '' : kost()}</button>` : ''}
          <button type="button" class="btn btn--lg" data-lobby>Terug naar de arcade</button>
        </div>
      </section>`;
    if (record) { audio.play('levelup'); feedback.burst(root.querySelector('.arc-result__score'), undefined, { count: 36 }); }
    root.querySelector('[data-lobby]').addEventListener('click', () => refreshAccess(true));
    const again = root.querySelector('[data-again]');
    if (again) guard(again, () => play(g.id));
  }

  function refreshAccess(force = false) {
    const before = access;
    access = arcadeAccess(classroomState(), currentStudent());
    if (session) return; // een lopend rondje maak je altijd af
    const changed = before.open !== access.open || before.free !== access.free;
    if (!force && !changed) return;
    if (!access.open) renderLock(); else renderLobby();
  }

  const off = onClassroomState((st) => {
    if (session?.started) { if (st.paused) session.inst.pause(); else session.inst.resume(); }
    refreshAccess();
  });
  ticker = setInterval(() => {
    const el = root.querySelector('[data-left]');
    if (access.free && el) el.textContent = mmss(new Date(access.until) - Date.now());
    if (access.free && new Date(access.until) <= Date.now()) refreshAccess();
  }, 1000);

  if (!access.open) renderLock(); else renderLobby();

  return () => { off(); clearInterval(ticker); session?.inst.destroy(); session = null; document.body.classList.remove('is-playing'); };
}
