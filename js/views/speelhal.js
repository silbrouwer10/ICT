// Spellen: alle games als echte game-kaarten met cover. Eén rij filters op wat je vet vindt.
// Games die nog gebouwd worden staan apart onder "Komt eraan", zodat je nooit op een lege game klikt.

import { MODULES, NIVEAUS } from '../data/module-register.js';
import { HOBBYS } from '../data/hobbys.js';
import { LEERWENSEN } from '../data/leerwensen.js';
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
  const filters = { hobby: saved.hobby || null, wens: saved.wens || null };
  const hobbyCount = countBy(MODULES, 'hobbys');
  const wensCount = countBy(MODULES, 'wensen');

  root.innerHTML = `
    <header class="page-head">
      <span class="eyebrow">Speelhal</span>
      <h1>Spellen</h1>
      <p>Kies een game. Elke game heeft niveaus: begin bij Starter en werk je omhoog.</p>
    </header>
    <div class="filter-row" role="group" aria-label="Wat vind jij vet?" data-field="hobby">
      <button type="button" class="chip" data-id="">${icon('layout-grid', { size: 16 })} Alles</button>
      ${HOBBYS.filter((h) => hobbyCount.get(h.id)).map((h) => `<button type="button" class="chip" data-id="${h.id}">${icon(h.icoon, { size: 16 })} ${esc(h.label)}</button>`).join('')}
    </div>
    <details class="filter-more" ${filters.wens ? 'open' : ''}><summary>${icon('funnel', { size: 16 })} Wat wil je leren?</summary>
      <div class="filter-row filter-row--wrap" role="group" aria-label="Wat wil je leren?" data-field="wens">
        ${LEERWENSEN.filter((w) => wensCount.get(w.id)).map((w) => `<button type="button" class="chip" data-id="${w.id}">${esc(w.label)}</button>`).join('')}
      </div>
    </details>
    <div class="games" aria-live="polite"></div>
    <h2 class="section-title section-title--soon">${icon('settings', { size: 18 })} Komt eraan</h2>
    <div class="games games--soon"></div>`;

  const games = root.querySelector('.games');
  const soon = root.querySelector('.games--soon');

  const draw = () => {
    root.querySelectorAll('[data-field]').forEach((bar) => bar.querySelectorAll('.chip').forEach((c) =>
      c.setAttribute('aria-pressed', String((filters[bar.dataset.field] || '') === c.dataset.id))));
    const list = filterModules(MODULES, filters);
    const live = list.filter((m) => m.status !== 'gepland');
    const later = list.filter((m) => m.status === 'gepland');
    games.innerHTML = live.map((m, i) => `
      <a class="game" href="#/module/${m.id}" style="--i:${i}">
        <div class="game__cover">${coverSVG(m.id)}<span class="game__type">${TYPE_LABEL[m.type]}</span></div>
        <div class="game__body">
          <h3>${esc(m.titel)}</h3>
          <p>${esc(m.pitch)}</p>
          <div class="game__meta"><span>${icon('zap', { size: 14 })} ${m.minuten} min</span><span class="game__stars">${starsFor(student, m)}</span></div>
        </div>
        <span class="game__play" aria-hidden="true">${icon('arrow-right', { size: 22 })}</span>
      </a>`).join('') || '<div class="empty">Met dit filter is er nog geen game om te spelen. Kies <b>Alles</b> of kijk wat eraan komt.</div>';
    soon.innerHTML = later.map((m) => `
      <div class="game game--soon" aria-label="${esc(m.titel)}, komt eraan">
        <div class="game__cover">${coverSVG(m.id, { soon: true })}<span class="game__type">Binnenkort</span></div>
        <div class="game__body"><h3>${esc(m.titel)}</h3><p>${esc(m.pitch)}</p></div>
      </div>`).join('');
    root.querySelector('.section-title--soon').hidden = !later.length;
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
