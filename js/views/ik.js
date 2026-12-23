// Prestaties: je badges (ook de nog niet gehaalde, met hoe je ze haalt), je level-pad en je statistieken.

import { BADGES, levelInfo, xpForLevel } from '../core/xp.js';
import { avatarSVG } from '../core/avatar.js';
import { MODULES } from '../data/module-register.js';
import { BEROEPEN } from '../data/beroepen.js';
import { ITEMS } from '../core/catalog.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';

export function renderIk(root, student) {
  const lv = levelInfo(student.xp);
  const have = new Set(student.badges || []);
  const prog = student.progress || [];
  const stars = prog.reduce((s, p) => s + (p.stars || 0), 0);
  const spelIds = new Set(MODULES.map((m) => m.id));
  const gespeeld = new Set(prog.map((p) => p.moduleId).filter((id) => spelIds.has(id))).size;
  const unlocks = ITEMS.filter((i) => i.level).reduce((m, i) => m.set(i.level, [...(m.get(i.level) || []), i]), new Map());
  const pad = Array.from({ length: 6 }, (_, k) => lv.level - 1 + k).filter((n) => n >= 1);

  // Beroepenkaarten: verzameld als je een ster hebt bij het spel. De kaart met de meeste sterren past het best.
  const perSpel = prog.reduce((m, p) => m.set(p.moduleId, (m.get(p.moduleId) || 0) + (p.stars || 0)), new Map());
  const kaarten = MODULES.filter((m) => m.status !== 'gepland' && BEROEPEN[m.id]).map((m) => ({ m, b: BEROEPEN[m.id], n: perSpel.get(m.id) || 0 })).sort((a, b) => b.n - a.n);
  const top = kaarten[0]?.n > 0 ? kaarten[0].m.id : null;

  root.innerHTML = `
    <header class="ik-head">
      <div class="ik-head__fig">${avatarSVG(student.avatar, { size: 132 })}</div>
      <div>
        <span class="eyebrow">Prestaties</span>
        <h1>${esc(student.pseudonym)}</h1>
        <p class="ik-head__sub">Level ${lv.level} · ${student.xp} XP in totaal</p>
      </div>
    </header>

    <section class="ik-stats">
      <div><b>${stars}</b><small>sterren</small></div>
      <div><b>${gespeeld}</b><small>van ${MODULES.filter((m) => m.status !== 'gepland').length} games gespeeld</small></div>
      <div><b>${student.streakDays || 0}</b><small>${student.streakDays === 1 ? 'dag' : 'dagen'} op rij</small></div>
      <div><b>${student.exitCount || 0}</b><small>exit-tickets</small></div>
    </section>

    <h2 class="section-title">Badges <small>${[...have].filter((b) => BADGES[b]).length} van ${Object.keys(BADGES).length}</small></h2>
    <div class="badge-grid">
      ${Object.entries(BADGES).map(([id, b], i) => `
        <div class="badge-card ${have.has(id) ? 'is-on' : ''}" style="--accent:var(${b.kleur}); --i:${i}">
          <span class="badge-card__icon">${icon(have.has(id) ? b.icoon : 'lock', { size: 26 })}</span>
          <b>${esc(b.label)}</b>
          <small>${esc(b.uitleg)}</small>
        </div>`).join('')}
    </div>

    <h2 class="section-title">Beroepen achter de spellen <small>${kaarten.filter((k) => k.n).length} van ${kaarten.length}</small></h2>
    <div class="job-grid">
      ${kaarten.map(({ m, b, n }) => (n ? `
        <article class="job-card is-on"><span class="job-card__icon">${icon(m.icoon, { size: 24 })}</span>
          ${m.id === top ? '<em>Past nu het best bij jou</em>' : ''}<b>${esc(b.naam)}</b><p>${esc(b.wat)}</p><small>${esc(b.dag)}</small></article>` : `
        <a class="job-card" href="#/module/${m.id}"><span class="job-card__icon">${icon('lock', { size: 22 })}</span><b>Nog geheim</b><small>Haal een ster bij ${esc(m.titel)}</small></a>`)).join('')}
    </div>

    <h2 class="section-title">Jouw level-pad</h2>
    <ol class="level-path">
      ${pad.map((n) => {
        const status = n < lv.level ? 'done' : n === lv.level ? 'now' : 'next';
        const items = unlocks.get(n) || [];
        return `<li class="level-path__step is-${status}">
          <span class="level-path__dot">${status === 'done' ? icon('check', { size: 16 }) : n}</span>
          <div><b>Level ${n}</b><small>${xpForLevel(n)} XP${items.length ? ` · ${items.map((i) => esc(i.naam)).join(', ')}` : ''}</small></div>
        </li>`;
      }).join('')}
    </ol>`;
}
