// Les-modus. Leest /js/data/lessen/<id>.json en toont de fase die de docent heeft gekozen.
// Start: interactieve activatie (sleep-de-stappen). Kern: de missies van vandaag. Exit: exit-ticket.

import { moduleById } from '../data/module-register.js';
import { classroomState } from '../core/classroom-live.js';
import { feedback } from '../core/feedback.js';
import { audio } from '../core/audio.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';

const cache = new Map();
export async function loadLesson(id) {
  if (!/^les-\d{2}$/.test(id)) throw new Error('Onbekende les');
  if (!cache.has(id)) {
    cache.set(id, fetch(new URL(`../data/lessen/${id}.json`, import.meta.url)).then((r) => {
      if (!r.ok) throw new Error('Les niet gevonden');
      return r.json();
    }));
  }
  return cache.get(id);
}

export async function renderLesson(root, lessonId) {
  let lesson;
  try { lesson = await loadLesson(lessonId); } catch { root.innerHTML = '<div class="empty">Deze les bestaat (nog) niet.</div>'; return; }
  const phase = classroomState().activeLesson === lessonId ? classroomState().lessonPhase || 'start' : 'start';
  if (phase === 'exit') { location.hash = `#/exit/${lessonId}`; return; }

  const steps = ['start', 'kern', 'exit'];
  root.innerHTML = `
    <a class="back-link" href="#/hub">${icon('house', { size: 16 })} Hub</a>
    <section class="lesson">
      <span class="eyebrow">Les-modus</span>
      <h1>${esc(lesson.titel)}</h1>
      <ol class="phases">${steps.map((s) => `<li class="${s === phase ? 'on' : ''}">${{ start: 'Start', kern: 'Ontdekken', exit: 'Exit-ticket' }[s]}</li>`).join('')}</ol>
      <div class="lesson__body"></div>
    </section>`;
  const body = root.querySelector('.lesson__body');
  if (phase === 'kern' || phase === 'pauze') renderKern(body, lesson);
  else renderStart(body, lesson);
}

function renderKern(body, lesson) {
  const items = lesson.fases.kern.modules.map(({ id, niveau }) => ({ m: moduleById.get(id), niveau })).filter((x) => x.m);
  body.innerHTML = `
    <p class="lead">Dit zijn de missies van vandaag. Klaar? Ga daarna vrij ontdekken in de hub.</p>
    <div class="grid">${items.map(({ m, niveau }) => `
      <a class="card" href="#/module/${m.id}">
        <div class="card__icon">${icon(m.icoon, { size: 24 })}</div>
        <h3>${esc(m.titel)}</h3><p>${esc(m.pitch)}</p>
        <div class="card__meta"><span class="tag">Start op ${esc(niveau)}</span></div>
      </a>`).join('')}</div>`;
}

/** Start-activiteit "herken de fout": sleep de stappen in de goede volgorde (ook met pijltoetsen). */
function renderStart(body, lesson) {
  const s = lesson.fases.start;
  let order = s.stappen.map((_, i) => i);
  body.innerHTML = `
    <p class="lead">${esc(s.opdracht)}</p>
    <ol class="sorter" aria-label="Stappen, sleep om te ordenen"></ol>
    <button type="button" class="btn btn--primary" data-act="check">${icon('check', { size: 18 })} Check mijn volgorde</button>`;
  const list = body.querySelector('.sorter');

  const paint = () => {
    list.innerHTML = order.map((idx, pos) => `
      <li class="sort-item" draggable="true" data-pos="${pos}" tabindex="0" aria-label="Stap ${pos + 1}: ${esc(s.stappen[idx])}. Gebruik pijltjes om te verplaatsen.">
        <span class="sort-item__n">${pos + 1}</span><span>${esc(s.stappen[idx])}</span><span class="sort-item__grip" aria-hidden="true">⋮⋮</span>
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
  // Touch (tablets/Chromebooks): tik twee stappen om ze te wisselen.
  let tapped = null;
  list.addEventListener('click', (e) => {
    const it = e.target.closest('.sort-item'); if (!it) return;
    const pos = Number(it.dataset.pos);
    if (tapped == null) { tapped = pos; it.classList.add('picked'); return; }
    const a = tapped; tapped = null;
    if (a !== pos) { [order[a], order[pos]] = [order[pos], order[a]]; paint(); } else paint();
  });

  body.querySelector('[data-act="check"]').addEventListener('click', (e) => {
    const ok = order.every((v, i) => v === s.juisteVolgorde[i]);
    if (ok) { audio.play('goed'); feedback.burst(e.currentTarget); feedback.coach(s.feedbackGoed, { type: 'goed', ms: 7000 }); }
    else {
      audio.play('fout');
      const firstWrong = order.findIndex((v, i) => v !== s.juisteVolgorde[i]);
      list.querySelector(`[data-pos="${firstWrong}"]`)?.classList.add('wrong');
      feedback.hint(s.feedbackHint);
    }
  });
  paint();
}
