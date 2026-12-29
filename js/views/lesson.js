// Les-route. Leest /js/data/lessen/<id>.json en laat de leerling stap voor stap door de les gaan.
// Elke stap is iets om te DOEN: sorteren, in bakjes leggen, koppelen, een game, een korte uitleg met
// iets om aan te klikken. Voortgang gaat naar de docent (live overzicht) en kan op elk apparaat verder.
// Na de laatste stap: exit-ticket, daarna vrij spelen.
//
// Staptypes in het JSON-bestand: sorteer | bakjes | uitleg | koppel | module | zelfcheck

import { MODULES, moduleById } from '../data/module-register.js';
import { mountModule, unmountActive } from '../core/module-loader.js';
import { recordResult } from '../core/rewards.js';
import { getSync } from '../core/sync-adapter.js';
import { classroomState } from '../core/classroom-live.js';
import { currentStudent, refresh } from '../core/session.js';
import { flyCoins } from '../core/celebrate.js';
import { coverSVG } from '../core/covers.js';
import { feedback } from '../core/feedback.js';
import { audio } from '../core/audio.js';
import { store } from '../core/store.js';
import { moduleStore } from '../core/module-store.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';
import { loadLesson } from '../data/lessen/load.js';

export { loadLesson };

const TYPE = {
  sorteer: { ic: 'list-ordered', label: 'Sorteren' },
  bakjes: { ic: 'boxes', label: 'Indelen' },
  uitleg: { ic: 'book-open', label: 'Ontdekken' },
  koppel: { ic: 'link', label: 'Koppelen' },
  module: { ic: 'gamepad-2', label: 'Game' },
  zelfcheck: { ic: 'flag', label: 'Terugkijken' },
  doe: { ic: 'clipboard-check', label: 'Doe-opdracht' },
  speuren: { ic: 'search', label: 'Speuren' },
};
// Elke les heeft dezelfde vier fases, met vaste kleur en icoon. Zo herkennen leerlingen de opbouw meteen.
export const FASES = {
  start: { label: 'Opwarmen', kleur: '--c-amber', ic: 'flame' },
  ontdekken: { label: 'Ontdekken', kleur: '--c-cyan', ic: 'search' },
  doen: { label: 'Doen', kleur: '--c-violet', ic: 'gamepad-2' },
  afsluiten: { label: 'Terugkijken', kleur: '--c-volt', ic: 'flag' },
};
const FASE_VAN_TYPE = { uitleg: 'ontdekken', module: 'doen', doe: 'doen', speuren: 'doen', zelfcheck: 'afsluiten' };
const faseOf = (s) => (FASES[s.fase] ? s.fase : FASE_VAN_TYPE[s.type] || 'doen');

const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export async function renderLesson(root, lessonId) {
  let lesson;
  try { lesson = await loadLesson(lessonId); } catch { root.innerHTML = '<div class="empty">Deze les bestaat (nog) niet. Ga terug naar <a href="#/">Start</a>.</div>'; return; }
  const live = classroomState();
  if (live.activeLesson === lessonId && live.lessonPhase === 'exit') { location.hash = `#/exit/${lessonId}`; return; }
  if (!lesson.stappen) { root.innerHTML = '<div class="empty">Deze les heeft nog het oude formaat.</div>'; return; }

  const me = currentStudent();
  const saved = me?.lessons?.find((l) => l.lessonId === lessonId);
  const done = new Set(saved?.done || []);
  const total = lesson.stappen.length;
  const firstOpen = () => { for (let i = 0; i < total; i++) if (!done.has(i)) return i; return total; };
  let current = Math.min(saved?.step ?? firstOpen(), firstOpen());
  let cleanupStep = null;
  let alive = true;

  root.innerHTML = `
    <section class="les" style="--les: var(${esc(lesson.kleur || '--c-cyan')})">
      <a class="back-link" href="#/" title="Je stappen zijn bewaard">${icon('arrow-left', { size: 16 })} Start</a>
      <header class="les__head">
        <div>
          <span class="eyebrow">${esc(lesson.periode || 'Les')}</span>
          <h1>${esc(lesson.titel)}</h1>
        </div>
      </header>
      <details class="les__goals">
        <summary>${icon('target', { size: 18 })} Na deze les kun je…</summary>
        <ul>${(lesson.doelen || []).map((d) => `<li>${esc(d)}</li>`).join('')}</ul>
      </details>
      <ol class="les__route" aria-label="Stappen van de les"></ol>
      <article class="les__step" aria-live="polite"></article>
    </section>`;

  const routeEl = root.querySelector('.les__route');
  const stepEl = root.querySelector('.les__step');
  const sync = await getSync();
  const save = async (extra = {}) => {
    try {
      const before = currentStudent()?.coins ?? 0;
      const res = await sync.saveLessonStep({ lessonId, step: Math.min(current, total - 1), done: [...done], ...extra });
      if (res && res.coins > before) flyCoins(res.coins - before, res.coins, centerOf(stepEl));
      await refresh();
    } catch { /* offline: volgende keer opnieuw */ }
  };

  const paintRoute = () => {
    const open = firstOpen();
    routeEl.innerHTML = lesson.stappen.map((s, i) => {
      const t = TYPE[s.type] || TYPE.uitleg;
      const f = faseOf(s);
      const first = i === 0 || faseOf(lesson.stappen[i - 1]) !== f;
      const state = done.has(i) ? 'done' : i === current ? 'now' : i <= open ? 'open' : 'locked';
      return `<li class="les-node is-${state} ${i === current ? 'is-current' : ''} ${first ? 'is-fase-start' : ''}" style="--f: var(${FASES[f].kleur})">
        ${first ? `<span class="les-node__fase">${FASES[f].label}</span>` : ''}
        <button type="button" data-i="${i}" ${state === 'locked' ? 'disabled' : ''} aria-label="Stap ${i + 1}: ${esc(s.titel)}${done.has(i) ? ' (klaar)' : ''}">
          <span class="les-node__dot">${done.has(i) ? icon('check', { size: 18 }) : icon(t.ic, { size: 18 })}</span>
          <span class="les-node__txt">${esc(s.titel)}</span>
        </button></li>`;
    }).join('') + `<li class="les-node les-node--end is-${open >= total ? 'open' : 'locked'} ${current === total ? 'is-current' : ''}">
        <button type="button" data-i="${total}" ${open >= total ? '' : 'disabled'} aria-label="Klaar: exit-ticket">
          <span class="les-node__dot">${icon('trophy', { size: 18 })}</span><span class="les-node__txt">Klaar</span>
        </button></li>`;
    routeEl.style.setProperty('--pct', `${(done.size / total) * 100}%`);
    routeEl.querySelector('.is-current')?.scrollIntoView?.({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  };
  routeEl.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-i]'); if (!b || b.disabled) return;
    go(Number(b.dataset.i));
  });

  async function go(i) {
    if (cleanupStep) { try { await cleanupStep(); } catch { /* */ } cleanupStep = null; }
    current = i;
    paintRoute();
    stepEl.classList.remove('is-in'); void stepEl.offsetWidth; stepEl.classList.add('is-in');
    if (i >= total) { renderFinish(); return; }
    const s = lesson.stappen[i];
    const t = TYPE[s.type] || TYPE.uitleg;
    stepEl.innerHTML = `
      <div class="les-step__top">
        <span class="les-step__n" style="color: var(${FASES[faseOf(s)].kleur})">${FASES[faseOf(s)].label} · stap ${i + 1} van ${total}</span>
        <span class="les-step__type">${s.minuten ? `${icon('timer', { size: 16 })} ${s.minuten} min` : ''}</span>
      </div>
      <h2>${esc(s.titel)}</h2>
      ${s.opdracht ? `<p class="les-step__task">${esc(s.opdracht)}</p>` : ''}
      <div class="les-step__body"></div>
      <div class="les-step__foot">
        ${i > 0 ? `<button type="button" class="btn btn--ghost" data-act="prev">${icon('arrow-left', { size: 18 })} Vorige</button>` : '<span></span>'}
        <button type="button" class="btn btn--primary btn--lg" data-act="next" ${done.has(i) ? '' : 'disabled'}>${i === total - 1 ? 'Les afronden' : 'Volgende stap'} ${icon('arrow-right', { size: 18 })}</button>
      </div>`;
    const next = stepEl.querySelector('[data-act="next"]');
    stepEl.querySelector('[data-act="prev"]')?.addEventListener('click', () => go(i - 1));
    next.addEventListener('click', () => { if (!next.disabled) go(i + 1); });
    const complete = async () => {
      if (!alive) return;
      next.disabled = false;
      next.classList.add('is-ready');
      if (done.has(i)) return;
      done.add(i);
      paintRoute();
      await save();
    };
    const body = stepEl.querySelector('.les-step__body');
    const renderer = STEPS[s.type] || STEPS.uitleg;
    cleanupStep = (await renderer(body, s, { complete, lessonId, index: i, already: done.has(i) })) || null;
    save();
  }

  function renderFinish() {
    const games = suggestGames(lesson);
    stepEl.innerHTML = `
      <div class="les-finish">
        <div class="les-finish__badge">${icon('trophy', { size: 40 })}</div>
        <h2>Les klaar. Sterk werk!</h2>
        <p>Nog één ding: het exit-ticket. Dat duurt nog geen minuut. Daarna gaat de arcade voor je open.</p>
        <a class="btn btn--primary btn--lg" href="#/exit/${esc(lessonId)}">${icon('clipboard-check', { size: 20 })} Naar het exit-ticket</a>
        ${games.length ? `<h3>Of oefen verder met een game uit de les</h3>
        <div class="les-finish__games">${games.map((m) => `
          <a class="les-game" href="#/module/${m.id}">${coverSVG(m.id)}<span>${esc(m.titel)}</span></a>`).join('')}</div>` : ''}
        <h3>Zin in een uitdaging?</h3>
        <div class="les-extra">${(lesson.extra || [{ titel: 'De Datatoren', tekst: 'Elke etage een andere puzzel, en elke etage is moeilijker. Hoe hoog kom jij?', naar: '#/module/datatoren' }]).map((x) => `
          <a class="les-extra__item" href="${esc(x.naar)}"><b>${esc(x.titel)}</b><span>${esc(x.tekst)}</span>${icon('arrow-right', { size: 18 })}</a>`).join('')}</div>
      </div>`;
    feedback.burst(stepEl.querySelector('.les-finish__badge'), { count: 40 });
    audio.play('levelup');
  }

  paintRoute();
  go(current);

  return async () => {
    alive = false;
    if (cleanupStep) await cleanupStep();
  };
}

function centerOf(el) {
  const b = el.getBoundingClientRect();
  return { x: b.left + b.width / 2, y: b.top + Math.min(b.height / 2, 200) };
}

/** Games die bij de leerdoelen van de les passen, live eerst. */
function suggestGames(lesson) {
  const doelen = new Set(lesson.leerdoelen || []);
  const used = new Set(lesson.stappen.filter((s) => s.type === 'module').map((s) => s.module));
  return MODULES.filter((m) => m.status !== 'gepland')
    .map((m) => ({ m, score: m.leerdoelen.filter((d) => doelen.has(d)).length + (used.has(m.id) ? 1 : 0) }))
    .sort((a, b) => b.score - a.score).slice(0, 3).map((x) => x.m);
}

// ====================================================================== staptypes
// Elke renderer krijgt (body, stap, { complete, already }) en mag een opruimfunctie teruggeven.

const STEPS = {
  // ---------------------------------------------------------------- sorteer
  sorteer(body, s, { complete, already }) {
    let order = shuffleUntilWrong(s.stappen.map((_, i) => i), s.juisteVolgorde);
    if (already) order = [...s.juisteVolgorde];
    body.innerHTML = `
      <ol class="sorter" aria-label="Stappen. Tik twee stappen om ze te wisselen, of sleep ze."></ol>
      <button type="button" class="btn btn--primary" data-act="check">${icon('check', { size: 18 })} Check mijn volgorde</button>`;
    const list = body.querySelector('.sorter');
    let tapped = null;
    const paint = () => {
      list.innerHTML = order.map((idx, pos) => `
        <li class="sort-item" draggable="true" data-pos="${pos}" tabindex="0" aria-label="Stap ${pos + 1}: ${esc(s.stappen[idx])}. Gebruik pijltjes om te verplaatsen.">
          <span class="sort-item__n">${pos + 1}</span><span>${esc(s.stappen[idx])}</span><span class="sort-item__grip" aria-hidden="true"><i></i><i></i><i></i></span>
        </li>`).join('');
    };
    const move = (from, to) => {
      if (to < 0 || to >= order.length || from === to) return;
      const [x] = order.splice(from, 1); order.splice(to, 0, x); paint();
      list.querySelector(`[data-pos="${to}"]`)?.focus();
    };
    let dragFrom = null;
    list.addEventListener('dragstart', (e) => { dragFrom = Number(e.target.closest('.sort-item')?.dataset.pos); e.dataTransfer.effectAllowed = 'move'; });
    list.addEventListener('dragover', (e) => e.preventDefault());
    list.addEventListener('drop', (e) => { e.preventDefault(); const t = e.target.closest('.sort-item'); if (t && dragFrom != null) move(dragFrom, Number(t.dataset.pos)); dragFrom = null; });
    list.addEventListener('keydown', (e) => {
      const it = e.target.closest('.sort-item'); if (!it) return;
      const pos = Number(it.dataset.pos);
      if (e.key === 'ArrowUp') { e.preventDefault(); move(pos, pos - 1); }
      if (e.key === 'ArrowDown') { e.preventDefault(); move(pos, pos + 1); }
    });
    list.addEventListener('click', (e) => {
      const it = e.target.closest('.sort-item'); if (!it) return;
      const pos = Number(it.dataset.pos);
      if (tapped == null) { tapped = pos; it.classList.add('picked'); return; }
      const a = tapped; tapped = null;
      if (a !== pos) { [order[a], order[pos]] = [order[pos], order[a]]; audio.play('click'); }
      paint();
    });
    body.querySelector('[data-act="check"]').addEventListener('click', (e) => {
      const ok = order.every((v, i) => v === s.juisteVolgorde[i]);
      if (ok) {
        audio.play('goed'); feedback.burst(e.currentTarget);
        feedback.coach(s.feedbackGoed, { type: 'goed', ms: 7000 });
        list.querySelectorAll('.sort-item').forEach((n) => n.classList.add('ok'));
        complete();
      } else {
        audio.play('fout');
        const firstWrong = order.findIndex((v, i) => v !== s.juisteVolgorde[i]);
        list.querySelector(`[data-pos="${firstWrong}"]`)?.classList.add('wrong');
        feedback.hint(s.feedbackHint);
      }
    });
    paint();
  },

  // ---------------------------------------------------------------- bakjes
  bakjes(body, s, { complete, already }) {
    const left = already ? [] : shuffle(s.items.map((_, i) => i));
    const placed = s.bakken.map((_, b) => (already ? s.items.map((it, i) => (it.bak === b ? i : -1)).filter((i) => i >= 0) : []));
    let picked = null;
    body.innerHTML = `
      <div class="bk-pool" aria-label="Nog in te delen"></div>
      <div class="bk-bins">${s.bakken.map((b, i) => `
        <button type="button" class="bk-bin" data-b="${i}"><span class="bk-bin__label">${esc(b)}</span><span class="bk-bin__items"></span></button>`).join('')}</div>
      <p class="bk-end" hidden></p>`;
    const pool = body.querySelector('.bk-pool');
    const bins = [...body.querySelectorAll('.bk-bin')];
    const end = body.querySelector('.bk-end');
    const paint = () => {
      pool.innerHTML = left.map((i) => `<button type="button" class="bk-card ${picked === i ? 'is-picked' : ''}" draggable="true" data-i="${i}">${esc(s.items[i].tekst)}</button>`).join('')
        || '<p class="bk-pool__done">Alles ligt op zijn plek.</p>';
      bins.forEach((bin, b) => {
        bin.querySelector('.bk-bin__items').innerHTML = placed[b].map((i) => `<span class="bk-chip">${esc(s.items[i].tekst)}</span>`).join('');
        bin.classList.toggle('is-target', picked != null);
      });
      if (!left.length) { end.hidden = false; end.textContent = s.afsluiter || ''; }
    };
    const drop = (i, b, at) => {
      const it = s.items[i];
      if (it.bak === b) {
        left.splice(left.indexOf(i), 1); placed[b].push(i); picked = null;
        audio.play('goed');
        feedback.coach(it.uitleg, { type: 'goed', ms: 4500 });
        paint();
        if (!left.length) { feedback.burst(at); complete(); }
      } else {
        audio.play('fout');
        bins[b].classList.add('is-wrong'); setTimeout(() => bins[b].classList.remove('is-wrong'), 450);
        feedback.hint(s.hint || `Nog niet. Lees "${it.tekst}" nog eens en kijk naar de namen van de vakken.`);
        picked = null; paint();
      }
    };
    pool.addEventListener('click', (e) => {
      const c = e.target.closest('.bk-card'); if (!c) return;
      picked = Number(c.dataset.i) === picked ? null : Number(c.dataset.i);
      audio.play('click'); paint();
    });
    pool.addEventListener('dragstart', (e) => { const c = e.target.closest('.bk-card'); if (c) { picked = Number(c.dataset.i); e.dataTransfer.setData('text/plain', c.dataset.i); } });
    bins.forEach((bin, b) => {
      bin.addEventListener('click', () => { if (picked != null) drop(picked, b, bin); else feedback.hint('Tik eerst op een kaartje en dan op het vak waar het hoort.'); });
      bin.addEventListener('dragover', (e) => e.preventDefault());
      bin.addEventListener('drop', (e) => { e.preventDefault(); if (picked != null) drop(picked, b, bin); });
    });
    paint();
    if (already) complete();
  },

  // ---------------------------------------------------------------- uitleg
  uitleg(body, s, { complete }) {
    let k = 0;
    const cleanups = [];
    const paint = () => {
      cleanups.splice(0).forEach((f) => f());
      const c = s.kaarten[k];
      body.innerHTML = `
        <div class="ux-card">
          <h3>${esc(c.kop)}</h3>
          <p>${esc(c.tekst)}</p>
          ${c.visual ? '<div class="ux-visual"></div>' : ''}
        </div>
        <div class="ux-nav">
          <div class="ux-dots">${s.kaarten.map((_, i) => `<i class="${i === k ? 'on' : i < k ? 'seen' : ''}"></i>`).join('')}</div>
          ${k > 0 ? `<button type="button" class="btn btn--ghost" data-k="${k - 1}">${icon('arrow-left', { size: 18 })}</button>` : ''}
          ${k < s.kaarten.length - 1 ? `<button type="button" class="btn" data-k="${k + 1}">Verder ${icon('chevron-right', { size: 18 })}</button>` : ''}
        </div>`;
      body.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => { k = Number(b.dataset.k); audio.play('click'); paint(); }));
      if (c.visual && VISUALS[c.visual]) cleanups.push(VISUALS[c.visual](body.querySelector('.ux-visual')) || (() => {}));
      if (k === s.kaarten.length - 1) complete();
    };
    paint();
    return () => cleanups.forEach((f) => f());
  },

  // ---------------------------------------------------------------- koppel
  koppel(body, s, { complete, already }) {
    const right = shuffle(s.paren.map((_, i) => i));
    const matched = new Set(already ? s.paren.map((_, i) => i) : []);
    let pick = null;
    body.innerHTML = `<div class="kp"><div class="kp-col kp-col--l"></div><div class="kp-col kp-col--r"></div></div>`;
    const L = body.querySelector('.kp-col--l');
    const R = body.querySelector('.kp-col--r');
    const paint = () => {
      L.innerHTML = s.paren.map((p, i) => `<button type="button" class="kp-item kp-item--term ${matched.has(i) ? 'is-done' : ''} ${pick === i ? 'is-picked' : ''}" data-l="${i}" ${matched.has(i) ? 'disabled' : ''}>${esc(p.begrip)}</button>`).join('');
      R.innerHTML = right.map((i) => `<button type="button" class="kp-item ${matched.has(i) ? 'is-done' : ''}" data-r="${i}" ${matched.has(i) ? 'disabled' : ''}>${matched.has(i) ? `<b>${esc(s.paren[i].begrip)}</b> ` : ''}${esc(s.paren[i].uitleg)}</button>`).join('');
    };
    L.addEventListener('click', (e) => {
      const b = e.target.closest('[data-l]'); if (!b) return;
      pick = Number(b.dataset.l); audio.play('click'); paint();
    });
    R.addEventListener('click', (e) => {
      const b = e.target.closest('[data-r]'); if (!b) return;
      if (pick == null) { feedback.hint('Tik eerst links op een begrip, dan rechts op de uitleg.'); return; }
      const r = Number(b.dataset.r);
      if (r === pick) {
        matched.add(r); audio.play('goed');
        pick = null; paint();
        if (matched.size === s.paren.length) { feedback.burst(body.querySelector('.kp')); complete(); }
      } else {
        audio.play('fout');
        b.classList.add('is-wrong'); setTimeout(() => b.classList.remove('is-wrong'), 450);
        feedback.hint(`Dat is de uitleg van iets anders. Wat doet een ${s.paren[pick].begrip.toLowerCase()} precies? Lees de zinnen nog eens rustig.`);
      }
    });
    paint();
    if (already) complete();
  },

  // ---------------------------------------------------------------- module (game in de les)
  async module(body, s, { complete, already }) {
    const m = moduleById.get(s.module);
    if (!m || m.status === 'gepland') { body.innerHTML = '<div class="empty">Deze game komt binnenkort.</div>'; complete(); return null; }
    body.innerHTML = `<div class="les-game-stage"></div>
      ${already ? '<p class="les-note">Deze stap heb je al gehaald. Nog een keer spelen mag altijd.</p>' : ''}`;
    try {
      const mod = await mountModule(m.id, {
        root: body.querySelector('.les-game-stage'),
        level: s.niveau || 'starter',
        ctx: {
          audio, feedback,
          store: moduleStore(m.id),
        },
      });
      mod.onComplete(async (result) => { await recordResult(m.id, s.niveau || 'starter', result); complete(); });
      await mod.start();
    } catch (e) {
      body.innerHTML = `<div class="empty">${esc(e.message)}</div>`;
      complete();
    }
    if (already) complete();
    return () => unmountActive();
  },

  // ---------------------------------------------------------------- zelfcheck
  zelfcheck(body, s, { complete, lessonId }) {
    const lesson = loadLesson(lessonId).catch(() => null);
    const key = `zelfcheck:${currentStudent()?.id}:${lessonId}`;
    const answers = store.get(key, {});
    const LEVELS = [{ v: 1, t: 'Nog niet' }, { v: 2, t: 'Een beetje' }, { v: 3, t: 'Ja, dat kan ik' }];
    const render = (doelen) => {
      body.innerHTML = `<div class="zc">${doelen.map((d, i) => `
        <div class="zc-row"><p>Ik kan ${esc(d)}</p>
          <div class="zc-opts" role="radiogroup" aria-label="${esc(d)}">${LEVELS.map((l) => `<button type="button" role="radio" class="zc-opt zc-opt--${l.v}" aria-checked="${answers[i] === l.v}" data-i="${i}" data-v="${l.v}">${l.t}</button>`).join('')}</div>
        </div>`).join('')}</div>`;
      body.addEventListener('click', (e) => {
        const b = e.target.closest('.zc-opt'); if (!b) return;
        answers[b.dataset.i] = Number(b.dataset.v);
        store.set(key, answers);
        b.parentElement.querySelectorAll('.zc-opt').forEach((o) => o.setAttribute('aria-checked', String(o === b)));
        audio.play('click');
        if (doelen.every((_, i) => answers[i])) {
          const laag = doelen.filter((_, i) => answers[i] === 1);
          feedback.coach(laag.length ? `Eerlijk, goed zo. Zet "${laag[0]}" straks in je exit-ticket, dan kan je docent je helpen.` : 'Mooi. Dan ben je klaar voor het exit-ticket.', { type: 'goed', ms: 7000 });
          complete();
        }
      });
      if (doelen.every((_, i) => answers[i])) complete();
    };
    Promise.resolve(lesson).then((l) => render(l?.doelen || []));
  },

  // ---------------------------------------------------------------- doe (opdracht op je eigen laptop)
  doe(body, s, { complete, lessonId, index, already }) {
    const key = `doe:${currentStudent()?.id}:${lessonId}:${index}`;
    const ticks = new Set(already ? s.checklist.map((_, i) => i) : store.get(key, []));
    body.innerHTML = `
      ${s.link ? `<a class="doe-link" href="${esc(s.link.url)}" target="_blank" rel="noopener noreferrer">${icon('globe', { size: 20 })}<span><b>${esc(s.link.label || s.link.url)}</b><small>Opent in een nieuw tabblad. Kom daarna hier terug.</small></span>${icon('arrow-right', { size: 18 })}</a>` : ''}
      <ol class="doe-list">${s.checklist.map((c, i) => `
        <li><button type="button" class="doe-item" role="checkbox" aria-checked="${ticks.has(i)}" data-i="${i}">
          <span class="doe-item__box">${icon('check', { size: 16 })}</span><span>${esc(c)}</span></button></li>`).join('')}</ol>
      ${s.tip ? `<p class="doe-tip">${icon('sparkles', { size: 16 })} ${esc(s.tip)}</p>` : ''}`;
    const check = () => { if (ticks.size === s.checklist.length) complete(); };
    body.querySelector('.doe-list').addEventListener('click', (e) => {
      const b = e.target.closest('.doe-item'); if (!b) return;
      const i = Number(b.dataset.i);
      if (ticks.has(i)) ticks.delete(i); else ticks.add(i);
      b.setAttribute('aria-checked', String(ticks.has(i)));
      store.set(key, [...ticks]);
      audio.play('click');
      if (ticks.size === s.checklist.length) { feedback.coach(s.klaar || 'Alles afgevinkt. Goed bezig.', { type: 'goed', ms: 5000 }); }
      check();
    });
    check();
  },

  // ---------------------------------------------------------------- speuren (echt of nep?)
  // In de tekst markeert [[woorden|uitleg]] een aanwijzing die je kunt aantikken.
  speuren(body, s, { complete, already }) {
    let k = 0;
    const solved = new Set(already ? s.berichten.map((_, i) => i) : []);
    const paint = () => {
      const b = s.berichten[k];
      const found = new Set();
      const clues = [];
      const tekst = esc(b.tekst).replace(/\[\[(.+?)\|(.+?)\]\]/g, (_, woorden, uitleg) => {
        clues.push(uitleg);
        return `<button type="button" class="sp-clue" data-c="${clues.length - 1}">${woorden}</button>`;
      });
      if (b.vanUitleg) clues.push(b.vanUitleg);
      const vanIdx = b.vanUitleg ? clues.length - 1 : -1;
      body.innerHTML = `
        <div class="sp-tabs">${s.berichten.map((_, i) => `<button type="button" class="sp-tab ${i === k ? 'on' : ''} ${solved.has(i) ? 'done' : ''}" data-k="${i}">${solved.has(i) ? icon('check', { size: 14 }) : ''} Bericht ${i + 1}</button>`).join('')}</div>
        <div class="sp-msg sp-msg--${esc(b.kanaal || 'sms')}">
          <div class="sp-msg__head">
            <span class="sp-msg__kanaal">${esc({ sms: 'Sms', mail: 'E-mail', whatsapp: 'WhatsApp', dm: 'Bericht', teams: 'Teams' }[b.kanaal] || 'Bericht')}</span>
            <span class="sp-msg__van">Van: ${vanIdx >= 0 ? `<button type="button" class="sp-clue" data-c="${vanIdx}">${esc(b.van)}</button>` : esc(b.van || '')}</span>
            ${b.onderwerp ? `<b class="sp-msg__onderwerp">${esc(b.onderwerp)}</b>` : ''}
          </div>
          <p class="sp-msg__body">${tekst}</p>
        </div>
        <p class="sp-hint">Tik op alles wat je verdacht vindt. Kies daarna: echt of nep?</p>
        <div class="sp-verdict">
          <button type="button" class="btn btn--lg sp-btn sp-btn--echt" data-v="echt">Echt</button>
          <button type="button" class="btn btn--lg sp-btn sp-btn--nep" data-v="nep">Nep</button>
        </div>`;
      body.querySelectorAll('.sp-tab').forEach((t) => t.addEventListener('click', () => { k = Number(t.dataset.k); paint(); }));
      body.querySelector('.sp-msg').addEventListener('click', (e) => {
        const c = e.target.closest('.sp-clue');
        if (!c) { if (e.target.closest('.sp-msg__body')) feedback.hint('Hier zie ik niets vreemds. Kijk naar de afzender, de link en de toon.'); return; }
        const i = Number(c.dataset.c);
        if (found.has(i)) return;
        found.add(i); c.classList.add('is-found'); audio.play('goed');
        feedback.coach(clues[i], { type: 'goed', ms: 5000 });
      });
      body.querySelectorAll('.sp-btn').forEach((btn) => btn.addEventListener('click', () => {
        const nep = btn.dataset.v === 'nep';
        if (nep !== Boolean(b.nep)) {
          audio.play('fout');
          btn.classList.add('is-wrong'); setTimeout(() => btn.classList.remove('is-wrong'), 450);
          feedback.hint(b.nep ? 'Kijk nog eens goed. Er zitten aanwijzingen in die op oplichting wijzen.' : 'Kijk nog eens. Ken je de afzender? Wordt er om geld, een code of haast gevraagd?');
          return;
        }
        body.querySelectorAll('.sp-clue').forEach((c) => c.classList.add('is-found'));
        audio.play('goed'); feedback.burst(btn);
        feedback.coach(b.uitleg, { type: 'goed', ms: 8000 });
        solved.add(k);
        if (solved.size === s.berichten.length) { complete(); paint(); return; }
        setTimeout(() => { k = s.berichten.findIndex((_, i) => !solved.has(i)); paint(); }, 1600);
      }));
    };
    paint();
    if (already) complete();
  },
};

/** Husselen, maar nooit al in de goede volgorde beginnen. */
function shuffleUntilWrong(arr, goed) {
  for (let t = 0; t < 20; t++) { const r = shuffle(arr); if (r.some((v, i) => v !== goed[i])) return r; }
  return [...arr].reverse();
}

// ====================================================================== visuals bij uitleg
const VISUALS = {
  /** Kraaktijd: hoe lang doet een computer over het raden van een wachtwoord? Niets wordt opgeslagen. */
  kraak(el) {
    const VAAK = ['123456', 'welkom123', 'qwerty', 'wachtwoord', 'password', 'p@ssw0rd!', 'p@ssw0rd', '12345678', 'voetbal', 'ajax', 'iloveyou', 'abc123', 'welkom', 'hallo123'];
    el.innerHTML = `
      <div class="kraak">
        <label class="kraak__label" for="kraak-in">Typ een voorbeeld. Gebruik nooit je echte wachtwoord.</label>
        <input id="kraak-in" class="field kraak__in" autocomplete="off" spellcheck="false" maxlength="60" placeholder="bijv. Sanne2013 of giraf-regen-pannenkoek-trampoline">
        <div class="kraak__meter"><i></i></div>
        <p class="kraak__out" aria-live="polite">Een computer probeert 10 miljard wachtwoorden per seconde.</p>
        <div class="kraak__try">${['welkom123', 'Sanne2013', 'P@ssw0rd!', 'Kx7#pQ2m', 'olifant-pizza-wolk-trampoline'].map((w) => `<button type="button" class="chip" data-w="${w}">${w}</button>`).join('')}</div>
      </div>`;
    const inp = el.querySelector('input');
    const bar = el.querySelector('.kraak__meter i');
    const out = el.querySelector('.kraak__out');
    const fmt = (sec) => {
      const pct = Math.min(100, 8 + Math.log10(sec + 1) * 5.5);
      if (sec < 1) return ['meteen', 2];
      const U = [['seconden', 1], ['minuten', 60], ['uur', 3600], ['dagen', 86400], ['jaar', 31536000], ['duizend jaar', 31536e6], ['miljoen jaar', 31536e9], ['miljard jaar', 31536e12]];
      let u = U[0];
      for (const x of U) if (sec >= x[1]) u = x;
      const v = sec / u[1];
      const n = v < 10 ? v.toFixed(1).replace('.', ',') : Math.round(v).toLocaleString('nl-NL');
      return [`ongeveer ${n} ${u[0]}`, pct];
    };
    const update = () => {
      const w = inp.value;
      if (!w) { bar.style.width = '0'; out.textContent = 'Een computer probeert 10 miljard wachtwoorden per seconde.'; return; }
      let tekst; let pct; let kleur;
      if (VAAK.includes(w.toLowerCase())) { tekst = 'Meteen gekraakt: dit staat in de lijst met meest gebruikte wachtwoorden.'; pct = 3; kleur = '--c-coral'; } else {
        let set = 0;
        if (/[a-z]/.test(w)) set += 26; if (/[A-Z]/.test(w)) set += 26; if (/\d/.test(w)) set += 10; if (/[^a-zA-Z0-9]/.test(w)) set += 33;
        // Een naam of woord met een jaartal erachter raden hackers eerst.
        const patroon = /^[A-Za-z]+\d{2,4}[!?.]?$/.test(w);
        const sec = patroon ? 2e5 / 1e10 * 50 : (set ** w.length) / 1e10;
        const [t, p] = fmt(sec);
        tekst = `Kraaktijd: ${t}.${patroon ? ' Naam of woord met een jaartal raden hackers als eerste.' : w.length >= 16 ? ' Lengte wint!' : ''}`;
        pct = p; kleur = pct < 35 ? '--c-coral' : pct < 60 ? '--c-amber' : '--c-volt';
      }
      bar.style.width = `${pct}%`; bar.style.background = `var(${kleur})`;
      out.textContent = tekst;
    };
    inp.addEventListener('input', update);
    el.querySelector('.kraak__try').addEventListener('click', (e) => { const b = e.target.closest('[data-w]'); if (b) { inp.value = b.dataset.w; update(); } });
    return () => { inp.value = ''; };
  },
  /** DNS: kies een naam, de DNS zoekt het nummer op. */
  dns(el) {
    const NAMEN = [
      ['google.nl', '142.250.179.163'], ['nos.nl', '23.48.210.40'], ['wikipedia.org', '185.15.59.224'], ['youtube.com', '142.250.185.206'],
    ];
    el.innerHTML = `
      <div class="dns">
        <div class="dns__names">${NAMEN.map(([n], i) => `<button type="button" class="dns__name" data-i="${i}">${n}</button>`).join('')}</div>
        <div class="dns__lane">
          <div class="dns__box"><span>${icon('house', { size: 18 })}</span>Jouw laptop</div>
          <div class="dns__wire"><i class="dns__msg"></i></div>
          <div class="dns__box dns__box--dns"><span>${icon('book-open', { size: 18 })}</span>DNS</div>
        </div>
        <p class="dns__out" aria-live="polite">Tik op een websitenaam.</p>
        <small class="dns__note">De nummers zijn voorbeelden. Grote websites hebben er vaak meer dan één.</small>
      </div>`;
    const out = el.querySelector('.dns__out');
    const msg = el.querySelector('.dns__msg');
    let t;
    el.querySelector('.dns__names').addEventListener('click', (e) => {
      const b = e.target.closest('.dns__name'); if (!b) return;
      const [naam, ip] = NAMEN[Number(b.dataset.i)];
      el.querySelectorAll('.dns__name').forEach((x) => x.classList.toggle('on', x === b));
      msg.textContent = naam; msg.className = 'dns__msg go';
      out.innerHTML = `Laptop vraagt: <b>waar woont ${naam}?</b>`;
      clearTimeout(t);
      t = setTimeout(() => {
        msg.textContent = ip; msg.className = 'dns__msg back';
        out.innerHTML = `DNS antwoordt: <b>${naam}</b> = <code>${ip}</code>`;
        audio.play('goed');
      }, 900);
    });
    return () => clearTimeout(t);
  },

  /** Pakketjes: een plaatje wordt in genummerde stukjes geknipt, reist en wordt weer heel. */
  pakketjes(el) {
    const N = 6;
    const pos = (i) => `--x:${(i % 3) * 50}%;--y:${Math.floor(i / 3) * 100}%`;
    el.innerHTML = `
      <div class="pk">
        <div class="pk__stage">
          <div class="pk__img pk__img--from">${Array.from({ length: N }, (_, i) => `<i style="${pos(i)}"><b>${i + 1}</b></i>`).join('')}</div>
          <div class="pk__img pk__img--to"></div>
        </div>
        <button type="button" class="btn" data-act="send">${icon('package-open', { size: 18 })} Verstuur de foto</button>
      </div>`;
    const from = el.querySelector('.pk__img--from');
    const to = el.querySelector('.pk__img--to');
    const btn = el.querySelector('[data-act="send"]');
    const timers = [];
    btn.addEventListener('click', () => {
      timers.splice(0).forEach(clearTimeout);
      to.innerHTML = '';
      from.classList.add('is-cut');
      btn.disabled = true;
      const order = shuffle([...Array(N).keys()]);
      order.forEach((n, k) => timers.push(setTimeout(() => {
        const tile = document.createElement('i');
        tile.style.cssText = pos(n);
        tile.dataset.n = n;
        tile.innerHTML = `<b>${n + 1}</b>`;
        tile.style.order = String(k);
        to.append(tile);
        audio.play('click');
      }, 350 + k * 320)));
      timers.push(setTimeout(() => {
        [...to.children].forEach((c) => { c.style.order = c.dataset.n; });
        to.classList.add('is-whole');
        from.classList.remove('is-cut');
        btn.disabled = false;
        feedback.coach('De pakketjes kwamen door elkaar binnen. Dankzij de volgnummers zet de ontvanger ze weer goed.', { type: 'goed', ms: 6000 });
      }, 350 + N * 320 + 500));
      to.classList.remove('is-whole');
    });
    return () => timers.forEach(clearTimeout);
  },
};
