// Spellen: alle games als echte game-kaarten met cover. Eén rij filters op wat je vet vindt.
// Games die nog gebouwd worden staan apart onder "Komt eraan", zodat je nooit op een lege game klikt.

import { MODULES, NIVEAUS } from '../data/module-register.js';
import { HOBBYS } from '../data/hobbys.js';
import { filterModules, countBy } from '../core/filter-engine.js';
import { coverSVG } from '../core/covers.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';
import { store } from '../core/store.js';

const TYPE_LABEL = { game: 'Game', simulatie: 'Simulatie', 'web-missie': 'Web-missie', puzzel: 'Puzzel' };

function starsFor(student, m) {
  const prog = (student.progress || []).filter((p) => p.moduleId === m.id);
  return NIVEAUS.filter((n) => m.niveaus.includes(n.id) && n.id !== 'eindeloos').map((n) => {
    const s = prog.find((p) => p.level === n.id)?.stars || 0;
    return `<span class="lvl" title="${n.label}: ${s} van 3 sterren"><small>${n.label[0]}</small>${[0, 1, 2].map((i) => `<i class="${s > i ? 'on' : ''}"></i>`).join('')}</span>`;
  }).join('');
}

export function renderSpeelhal(root, student) {
  const saved = store.get('speelhal-filter', {});
  const filters = { hobby: saved.hobby || null };
  const hobbyCount = countBy(MODULES.filter((m) => m.status !== 'gepland'), 'hobbys');

  root.innerHTML = `
    <header class="page-head">
      <h1>Spellen</h1>
    </header>
    <a class="duel-banner" href="#/duel">${icon('users', { size: 28 })}<span><b>Duel</b><small>60 seconden puzzelen tegen een klasgenoot. Jullie zien alleen elkaars schuilnaam.</small></span>${icon('arrow-right', { size: 22 })}</a>
    <div class="filter-row" role="group" aria-label="Wat vind jij vet?" data-field="hobby">
      <button type="button" class="chip" data-id="">Alles</button>
      ${HOBBYS.filter((h) => hobbyCount.get(h.id)).map((h) => `<button type="button" class="chip" data-id="${h.id}">${icon(h.icoon, { size: 16 })} ${esc(h.label)}</button>`).join('')}
    </div>
    <div class="games" aria-live="polite"></div>
    <p class="soon-line"></p>`;

  const games = root.querySelector('.games');
  const soon = root.querySelector('.soon-line');

  const draw = () => {
    root.querySelectorAll('[data-field]').forEach((bar) => bar.querySelectorAll('.chip').forEach((c) =>
      c.setAttribute('aria-pressed', String((filters[bar.dataset.field] || '') === c.dataset.id))));
    const list = filterModules(MODULES, filters);
    const live = list.filter((m) => m.status !== 'gepland');
    const later = list.filter((m) => m.status === 'gepland');
    games.innerHTML = live.map((m, i) => `
      <a class="game" href="#/module/${m.id}" style="--i:${Math.min(i, 9)}">
        <div class="game__cover">${coverSVG(m.id)}<span class="game__type">${TYPE_LABEL[m.type]}</span></div>
        <div class="game__body">
          <h3>${esc(m.titel)}</h3>
          <p>${esc(m.pitch)}</p>
          <div class="game__meta"><span>${icon('zap', { size: 14 })} ${m.minuten} min</span><span class="game__stars">${starsFor(student, m)}</span></div>
        </div>
        <span class="game__play" aria-hidden="true">${icon('arrow-right', { size: 22 })}</span>
      </a>`).join('') || '<div class="empty">Met dit filter is er nog geen game. Kies <b>Alles</b>.</div>';
    soon.textContent = later.length ? `We bouwen nog aan: ${later.map((m) => m.titel).join(', ')}.` : '';
  };

  root.querySelectorAll('[data-field]').forEach((bar) => bar.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip'); if (!chip) return;
    const f = bar.dataset.field;
    filters[f] = chip.dataset.id && filters[f] !== chip.dataset.id ? chip.dataset.id : null;
    store.set('speelhal-filter', filters);
    draw();
  }));
  draw();
}
