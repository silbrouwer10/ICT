// Lesstof: welke spellen en lessen horen bij welk kerndoel? Alleen voor de docent.
import { MODULES } from '../data/module-register.js';
import { LESSEN } from '../data/lessen/index.js';
import { loadLesson } from '../data/lessen/load.js';
import { LEERDOELEN, kerndoelByCode } from '../data/leerdoelen.js';
import { BEROEPEN } from '../data/beroepen.js';
import { esc } from '../core/ui.js';

export async function renderLesstof(root) {
  const lessen = (await Promise.all(LESSEN.map((l) => loadLesson(l.id).then((d) => ({ ...l, leerdoelen: d.leerdoelen || [] })).catch(() => null)))).filter(Boolean);
  const games = MODULES.filter((m) => m.status !== 'gepland');
  const perDoel = LEERDOELEN.map((d) => ({
    d,
    games: games.filter((m) => m.leerdoelen.includes(d.id)),
    lessen: lessen.filter((l) => l.leerdoelen.includes(d.id)),
    kaarten: d.id === '23B-5' ? Object.keys(BEROEPEN).length : 0, // zitten bij alle spellen, zie Prestaties
  }));
  const gedekt = perDoel.filter((x) => x.games.length || x.lessen.length || x.kaarten).length;
  const groepen = [...new Set(LEERDOELEN.map((d) => d.kerndoel))];

  root.innerHTML = `
    <div class="adm-kpis">
      <div class="adm-kpi"><b>${lessen.length}</b><span>lessen</span></div>
      <div class="adm-kpi"><b>${games.length}</b><span>spellen</span></div>
      <div class="adm-kpi"><b>${gedekt}<small>/${LEERDOELEN.length}</small></b><span>leerdoelen komen aan bod</span></div>
    </div>
    ${groepen.map((k) => {
      const rows = perDoel.filter((x) => x.d.kerndoel === k);
      return `<section class="adm-card adm-stof">
        <h2>${esc(k)} <small>${esc(kerndoelByCode.get(k)?.naam || '')}</small></h2>
        <ul class="adm-stof__list">${rows.map(({ d, games: g, lessen: l, kaarten }) => `
          <li class="${g.length || l.length || kaarten ? '' : 'is-leeg'}">
            <span class="adm-stof__doel">${esc(d.omschrijving.charAt(0).toUpperCase() + d.omschrijving.slice(1))}</span>
            <span class="adm-tags">
              ${g.map((m) => `<span class="tag tag--game">${esc(m.titel)}</span>`).join('')}
              ${l.map((x) => `<span class="tag">Les ${Number(x.id.slice(4))}</span>`).join('')}
              ${kaarten ? '<span class="tag tag--game">Beroepenkaarten bij elk spel</span>' : ''}
              ${g.length || l.length || kaarten ? '' : '<span class="adm-muted">Nog niets</span>'}
            </span>
          </li>`).join('')}</ul>
      </section>`;
    }).join('')}`;
}
