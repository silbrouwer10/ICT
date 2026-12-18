// Hub: alle modules als kaarten, te filteren op wat je vet vindt (hobby), wat je wilt leren (wens)
// en op kerndoel. In Fase 2 komen hier XP, avatar, streak en de les-modus bij.

import { MODULES, NIVEAUS } from '../data/module-register.js';
import { HOBBYS, hobbyById } from '../data/hobbys.js';
import { LEERWENSEN } from '../data/leerwensen.js';
import { KERNDOELEN } from '../data/leerdoelen.js';
import { filterModules, countBy, kerndoelenVan } from '../core/filter-engine.js';
import { icon } from '../core/icons.js';

const TYPE_LABEL = { game: 'Game', simulatie: 'Simulatie', 'web-missie': 'Web-Missie', puzzel: 'Puzzel' };
const STATUS_LABEL = { gepland: 'In aanbouw', beta: 'Beta', live: 'Live' };
const ACCENTS = ['--c-violet', '--c-cyan', '--c-volt', '--c-coral', '--c-amber'];

export function renderHub(root) {
  const filters = { hobby: null, wens: null, kerndoel: null };

  root.innerHTML = `
    <section class="hero">
      <span class="eyebrow">Brugklas · Digitale geletterdheid</span>
      <h1>Hack, bouw en ontdek <em>hoe de digitale wereld werkt.</em></h1>
      <p>Geen toetsjes. Games, simulaties en missies op het echte internet. Kies wat jij vet vindt.</p>
    </section>
    <div class="filters" role="group" aria-label="Filter op hobby" data-field="hobby"></div>
    <div class="filters" role="group" aria-label="Filter op wat je wilt leren" data-field="wens"></div>
    <div class="filters" role="group" aria-label="Filter op kerndoel" data-field="kerndoel"></div>
    <div class="grid" aria-live="polite"></div>`;

  const grid = root.querySelector('.grid');
  const groups = {
    hobby: { items: HOBBYS.map((h) => ({ id: h.id, label: h.label, ic: h.icoon })), counts: countBy(MODULES, 'hobbys') },
    wens: { items: LEERWENSEN.map((w) => ({ id: w.id, label: w.label })), counts: countBy(MODULES, 'wensen') },
    kerndoel: {
      items: KERNDOELEN.map((k) => ({ id: k.code, label: `${k.code} ${k.naam}` })),
      counts: new Map(KERNDOELEN.map((k) => [k.code, MODULES.filter((m) => kerndoelenVan(m).includes(k.code)).length])),
    },
  };

  for (const [field, g] of Object.entries(groups)) {
    const bar = root.querySelector(`[data-field="${field}"]`);
    bar.innerHTML = g.items
      .filter((it) => g.counts.get(it.id))
      .map((it) => `<button class="chip" type="button" aria-pressed="false" data-id="${it.id}">${it.ic ? icon(it.ic, { size: 16 }) : ''}${it.label}<span class="count">${g.counts.get(it.id)}</span></button>`)
      .join('');
    bar.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      filters[field] = filters[field] === chip.dataset.id ? null : chip.dataset.id;
      bar.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.id === filters[field])));
      draw();
    });
  }

  // Muisgloed op kaarten (één listener voor het hele grid).
  grid.addEventListener('pointermove', (e) => {
    const card = e.target.closest('.card');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  });

  function draw() {
    const list = filterModules(MODULES, filters);
    if (!list.length) {
      grid.innerHTML = '<div class="empty">Nog niks met deze combinatie. Haal een filter weg, of kom later terug: er komen steeds nieuwe games bij.</div>';
      return;
    }
    grid.innerHTML = list.map((m, i) => {
      const accent = `var(${hobbyById.get(m.hobbys[0])?.kleur || ACCENTS[i % ACCENTS.length]})`;
      const levels = NIVEAUS.map((n) => `<span class="${m.niveaus.includes(n.id) ? 'on' : ''}" title="${n.label}"></span>`).join('');
      return `
        <article class="card" style="--accent:${accent}; --i:${i}" aria-labelledby="t-${m.id}">
          <div class="card__icon">${icon(m.icoon, { size: 24 })}</div>
          <div>
            <h3 id="t-${m.id}">${m.titel}</h3>
          </div>
          <p>${m.pitch}</p>
          <div class="card__meta">
            <span class="tag">${TYPE_LABEL[m.type]}</span>
            <span class="tag">${m.minuten} min</span>
            ${kerndoelenVan(m).map((k) => `<span class="tag">${k}</span>`).join('')}
            <span class="tag tag--status">${STATUS_LABEL[m.status]}</span>
          </div>
          <div class="levels" aria-label="Niveaus: ${m.niveaus.join(', ')}">${levels}</div>
        </article>`;
    }).join('');
  }
  draw();
}
