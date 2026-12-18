// Detailpagina van een module: wat leer je, kies je niveau, en start. Draait de module zelf
// via de module-loader en verwerkt het resultaat.

import { moduleById, NIVEAUS } from '../data/module-register.js';
import { leerdoelById, kerndoelByCode } from '../data/leerdoelen.js';
import { hobbyById } from '../data/hobbys.js';
import { mountModule, unmountActive } from '../core/module-loader.js';
import { recordResult } from '../core/rewards.js';
import { feedback } from '../core/feedback.js';
import { audio } from '../core/audio.js';
import { store } from '../core/store.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';
import { currentStudent } from '../core/session.js';

export function renderModule(root, id) {
  const m = moduleById.get(id);
  if (!m) { location.hash = '#/hub'; return; }
  const student = currentStudent();
  const accent = `var(${hobbyById.get(m.hobbys[0])?.kleur || '--c-violet'})`;
  const best = (lvl) => (student?.progress || []).find((p) => p.moduleId === id && p.level === lvl);

  root.innerHTML = `
    <a class="back-link" href="#/hub">${icon('house', { size: 16 })} Terug naar de hub</a>
    <section class="module-detail" style="--accent:${accent}">
      <div class="card__icon card__icon--lg">${icon(m.icoon, { size: 32 })}</div>
      <h1>${esc(m.titel)}</h1>
      <p class="lead">${esc(m.pitch)}</p>
      <div class="levelpick" role="group" aria-label="Kies je niveau">
        ${NIVEAUS.filter((n) => m.niveaus.includes(n.id)).map((n) => {
          const b = best(n.id);
          const stars = [0, 1, 2].map((i) => `<i class="${b && b.stars > i ? 'on' : ''}"></i>`).join('');
          return `<button type="button" class="levelbtn" data-level="${n.id}"><b>${n.label}</b><span class="stars" aria-label="${b?.stars || 0} van 3 sterren">${stars}</span></button>`;
        }).join('')}
      </div>
      ${m.status === 'gepland' ? `
        <div class="building">
          ${icon('settings', { size: 20 })}
          <div><b>Deze missie wordt nu gebouwd.</b><p>Nog even geduld. Kijk ondertussen wat je gaat leren, of probeer een andere missie.</p></div>
        </div>` : ''}
      <h2 class="section-title">Wat je hier leert</h2>
      <ul class="goals">
        ${m.leerdoelen.map((lid) => {
          const d = leerdoelById.get(lid);
          return `<li><span class="tag">${esc(d.kerndoel)}</span><span>${esc(d.omschrijving.charAt(0).toUpperCase() + d.omschrijving.slice(1))}</span><small>${esc(kerndoelByCode.get(d.kerndoel)?.naam || '')}</small></li>`;
        }).join('')}
      </ul>
    </section>
    <section class="stage" hidden>
      <div class="stage__bar">
        <button type="button" class="btn btn--ghost" data-act="leave">${icon('arrow-right', { size: 16 })} Ander niveau</button>
        <b>${esc(m.titel)}</b><span class="stage__level"></span>
      </div>
      <div class="stage__root"></div>
    </section>`;

  const stage = root.querySelector('.stage');
  root.querySelectorAll('.levelbtn').forEach((btn) => btn.addEventListener('click', async () => {
    if (m.status === 'gepland') { feedback.hint('Deze missie is nog in aanbouw. Kies er een andere in de hub.'); return; }
    const level = btn.dataset.level;
    stage.querySelector('.stage__level').textContent = NIVEAUS.find((n) => n.id === level)?.label || level;
    try {
      stage.hidden = false;
      root.querySelector('.module-detail').hidden = true;
      const mod = await mountModule(id, {
        root: stage.querySelector('.stage__root'),
        level,
        ctx: {
          audio, feedback,
          store: { get: (k, f) => store.get(`mod:${id}:${k}`, f), set: (k, v) => store.set(`mod:${id}:${k}`, v) },
        },
      });
      mod.onComplete(async (result) => { await recordResult(id, level, result); });
      await mod.start();
    } catch (e) {
      stage.hidden = true;
      root.querySelector('.module-detail').hidden = false;
      feedback.coach(e.message, { type: 'fout' });
    }
  }));

  stage.querySelector('[data-act="leave"]').addEventListener('click', async () => {
    await unmountActive();
    renderModule(root, id); // opnieuw tekenen met de nieuwe sterren
  });

  return () => unmountActive();
}
