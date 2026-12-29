// Detailpagina van een module: wat leer je, kies je niveau, en start. Draait de module zelf
// via de module-loader en verwerkt het resultaat.

import { moduleById, NIVEAUS } from '../data/module-register.js';
import { coverSVG } from '../core/covers.js';
import { query } from '../core/router.js';
import { mountModule, unmountActive } from '../core/module-loader.js';
import { recordResult } from '../core/rewards.js';
import { feedback } from '../core/feedback.js';
import { audio } from '../core/audio.js';
import { moduleStore } from '../core/module-store.js';
import { BEROEPEN } from '../data/beroepen.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';
import { currentStudent } from '../core/session.js';

const NIVEAU_UITLEG = {
  starter: 'Rustig beginnen. Je leert hoe het werkt.',
  pro: 'Meer uitdaging. Nu moet je slimmer zijn.',
  master: 'Voor kenners. Lukt het met zo min mogelijk?',
  eindeloos: 'Steeds moeilijker. Hoe ver kom jij?',
};

export function renderModule(root, id, terug = false) {
  const m = moduleById.get(id);
  if (!m) { location.hash = '#/spellen'; return; }
  const student = currentStudent();
  const best = (lvl) => (student?.progress || []).find((p) => p.moduleId === id && p.level === lvl);
  const levels = NIVEAUS.filter((n) => m.niveaus.includes(n.id));
  const wanted = query().get('niveau');
  const suggest = levels.find((n) => n.id === wanted)
    || levels.find((n) => n.id !== 'eindeloos' && !(best(n.id)?.stars > 0)) || levels[0];

  root.innerHTML = `
    <a class="back-link" href="#/spellen">${icon('gamepad-2', { size: 16 })} Alle spellen</a>
    <section class="module-detail">
      <div class="mod-hero">
        <div class="mod-hero__cover">${coverSVG(m.id, { soon: m.status === 'gepland' })}</div>
        <div class="mod-hero__text">
          <h1>${esc(m.titel)}</h1>
          <p class="lead">${esc(m.pitch)}</p>
          <span class="mod-hero__meta">${icon('zap', { size: 16 })} ongeveer ${m.minuten} minuten per ronde</span>
        </div>
      </div>
      ${m.status === 'gepland' ? `
        <div class="building">
          ${icon('settings', { size: 20 })}
          <div><b>Deze game wordt nu gebouwd.</b><p>Nog even geduld. Kies zolang een andere game bij Spellen.</p></div>
        </div>` : `
      <h2 class="section-title">Kies je niveau</h2>
      <div class="levelpick" role="group" aria-label="Kies je niveau">
        ${levels.map((n) => {
          const b = best(n.id);
          const stars = [0, 1, 2].map((i) => `<i class="${b && b.stars > i ? 'on' : ''}"></i>`).join('');
          return `<button type="button" class="levelbtn ${n.id === suggest.id ? 'is-suggest' : ''}" data-level="${n.id}">
            ${n.id === suggest.id ? '<span class="levelbtn__tip">Aanrader</span>' : ''}
            <b>${n.label}</b><small>${NIVEAU_UITLEG[n.id] || ''}</small>
            <span class="stars" aria-label="${b?.stars || 0} van 3 sterren">${n.id === 'eindeloos' ? '' : stars}</span>
            <span class="levelbtn__go">${icon('arrow-right', { size: 18 })} Speel</span>
          </button>`;
        }).join('')}
      </div>`}
      <h2 class="section-title">Wat je hier leert</h2>
      <ul class="learn-list">
        ${(m.jijLeert || []).map((t) => `<li>${icon('check', { size: 18 })}<span>${esc(t)}</span></li>`).join('')}
      </ul>
    </section>
    <section class="stage" hidden>
      <div class="stage__bar">
        <button type="button" class="btn btn--ghost" data-act="leave">${icon('x', { size: 16 })} Stoppen</button>
        <b>${esc(m.titel)}</b><span class="stage__level"></span>
        <button type="button" class="btn btn--primary stage__next" data-act="next" hidden><span></span>${icon('arrow-right', { size: 18 })}</button>
      </div>
      <div class="stage__root"></div>
    </section>`;

  const stage = root.querySelector('.stage');
  const nextBtn = stage.querySelector('[data-act="next"]');
  const play = async (level) => {
    nextBtn.hidden = true;
    stage.querySelector('.stage__level').textContent = NIVEAUS.find((n) => n.id === level)?.label || level;
    try {
      stage.hidden = false;
      root.querySelector('.module-detail').hidden = true;
      document.body.classList.add('is-playing');
      document.body.dataset.niveau = level; // voor het lesoverzicht van de docent
      const mod = await mountModule(id, {
        root: stage.querySelector('.stage__root'),
        level,
        ctx: {
          audio, feedback,
          store: moduleStore(id),
        },
      });
      mod.onComplete(async (result) => {
        // Gehaald? Dan kun je meteen door, zonder terug te gaan naar deze pagina.
        const next = levels[levels.findIndex((n) => n.id === level) + 1];
        if (next && result.stars > 0) { nextBtn.hidden = false; nextBtn.dataset.level = next.id; nextBtn.querySelector('span').textContent = `Door naar ${next.label}`; }
        const hadKaart = (currentStudent()?.progress || []).some((p) => p.moduleId === id && p.stars > 0);
        await recordResult(id, level, result);
        const beroep = BEROEPEN[id];
        if (beroep && result.stars > 0 && !hadKaart) setTimeout(() => feedback.coach(`Nieuwe beroepenkaart: ${beroep.naam}. ${beroep.wat}`, { type: 'goed', ms: 8000 }), 1800);
      });
      await mod.start();
    } catch (e) {
      stage.hidden = true;
      root.querySelector('.module-detail').hidden = false;
      document.body.classList.remove('is-playing');
      feedback.coach(e.message, { type: 'fout' });
    }
  };
  root.querySelectorAll('.levelbtn').forEach((btn) => btn.addEventListener('click', () => play(btn.dataset.level)));
  nextBtn.addEventListener('click', () => play(nextBtn.dataset.level));

  stage.querySelector('[data-act="leave"]').addEventListener('click', async () => {
    await unmountActive();
    document.body.classList.remove('is-playing'); delete document.body.dataset.niveau;
    root.closest('main')?.scrollTo?.(0, 0);
    renderModule(root, id, true); // opnieuw tekenen met de nieuwe sterren
  });

  // Vanaf Start klik je op "Speel": dan begint het spel meteen, zonder nog eens een niveau te kiezen.
  if (!terug && query().get('start') === '1' && m.status !== 'gepland') play(suggest.id);

  return () => { document.body.classList.remove('is-playing'); delete document.body.dataset.niveau; return unmountActive(); };
}
