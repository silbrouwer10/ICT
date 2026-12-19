// Hub: alle modules als kaarten, te filteren op wat je vet vindt (hobby), wat je wilt leren (wens)
// en op kerndoel. Bovenaan staan je figuur, XP, munten, streak en de les-modus.

import { MODULES, NIVEAUS } from '../data/module-register.js';
import { HOBBYS, hobbyById } from '../data/hobbys.js';
import { LEERWENSEN } from '../data/leerwensen.js';
import { KERNDOELEN } from '../data/leerdoelen.js';
import { filterModules, countBy, kerndoelenVan } from '../core/filter-engine.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';
import { avatarSVG } from '../core/avatar.js';
import { LOOTBOX_PRIJS } from '../core/catalog.js';
import { levelInfo, BADGES } from '../core/xp.js';
import { classroomState } from '../core/classroom-live.js';

const TYPE_LABEL = { game: 'Game', simulatie: 'Simulatie', 'web-missie': 'Web-Missie', puzzel: 'Puzzel' };
const STATUS_LABEL = { gepland: 'In aanbouw', beta: 'Beta', live: 'Live' };
const ACCENTS = ['--c-violet', '--c-cyan', '--c-volt', '--c-coral', '--c-amber'];

function playerCard(student) {
  const lv = levelInfo(student.xp);
  const done = new Set((student.progress || []).filter((p) => p.stars > 0).map((p) => p.moduleId)).size;
  const badges = (student.badges || []).filter((b) => BADGES[b]);
  return `
    <section class="player">
      <a class="player__avatar" href="#/avatar" aria-label="Naar je kluis">${avatarSVG(student.avatar, { size: 104 })}<span>${icon('sparkles', { size: 14 })}</span></a>
      <div class="player__main">
        <span class="eyebrow">Welkom terug</span>
        <h1>${esc(student.pseudonym)}</h1>
        <div class="xpbar" role="progressbar" aria-label="XP tot volgend level" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(lv.progress * 100)}">
          <div class="xpbar__fill" style="--p:${lv.progress}"></div>
        </div>
        <div class="player__stats">
          <span><b>Level ${lv.level}</b> · ${student.xp - lv.from} / ${lv.to - lv.from} XP</span>
          <span>${icon('flame', { size: 16 })} ${student.streakDays || 0} ${student.streakDays === 1 ? 'dag' : 'dagen'} op rij</span>
          <span>${icon('trophy', { size: 16 })} ${done} ${done === 1 ? 'missie' : 'missies'} gehaald</span>
          <span class="player__coins">${icon('coins', { size: 16 })} <b>${student.coins || 0}</b> munten</span>
        </div>
        <div class="player__actions">
          <a class="btn" href="#/avatar">${icon('palette', { size: 18 })} Kluis</a>
          <a class="btn ${(student.coins || 0) >= LOOTBOX_PRIJS ? 'btn--primary is-ready' : ''}" href="#/lootbox">${icon('gift', { size: 18 })} Lootbox${(student.coins || 0) >= LOOTBOX_PRIJS ? ' openen' : ''}</a>
        </div>
      </div>
      <div class="player__badges" aria-label="Badges">
        ${badges.length
          ? badges.map((b) => `<span class="badge" style="--accent:var(${BADGES[b].kleur})" title="${esc(BADGES[b].label)}: ${esc(BADGES[b].uitleg)}">${icon(BADGES[b].icoon, { size: 18 })}</span>`).join('')
          : '<span class="player__nobadge">Je eerste badge wacht op je.</span>'}
      </div>
    </section>`;
}

function lessonBanner() {
  const st = classroomState();
  if (!st.activeLesson) return '';
  const fase = { start: 'Start', kern: 'Ontdekken', pauze: 'Pauze', exit: 'Exit-ticket' }[st.lessonPhase] || 'Les';
  const target = st.lessonPhase === 'exit' ? `#/exit/${st.activeLesson}` : `#/les/${st.activeLesson}`;
  return `
    <a class="lesson-banner" href="${target}">
      <span class="lesson-banner__pulse"></span>
      <span><b>Les-modus</b> · ${esc(fase)}</span>
      <span class="lesson-banner__go">${st.lessonPhase === 'exit' ? 'Exit-ticket invullen' : 'Naar de les'} ${icon('arrow-right', { size: 16 })}</span>
    </a>`;
}

export function renderHub(root, student) {
  const filters = { hobby: null, wens: null, kerndoel: null };

  root.innerHTML = `
    ${lessonBanner()}
    ${playerCard(student)}
    <h2 class="section-title">Kies je missie</h2>
    <p class="filter-label">Wat vind jij vet?</p>
    <div class="filters" role="group" aria-label="Filter op hobby" data-field="hobby"></div>
    <p class="filter-label">Wat wil je leren?</p>
    <div class="filters" role="group" aria-label="Filter op wat je wilt leren" data-field="wens"></div>
    <details class="filter-more"><summary>Filter op kerndoel</summary>
    <div class="filters" role="group" aria-label="Filter op kerndoel" data-field="kerndoel"></div></details>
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
        <a class="card" href="#/module/${m.id}" style="--accent:${accent}; --i:${i}" aria-labelledby="t-${m.id}">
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
        </a>`;
    }).join('');
  }
  draw();
}
