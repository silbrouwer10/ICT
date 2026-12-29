// Spellen: alle games op één pagina. Zoeken op naam, of alleen zien wat bij een hobby past.
// Wat je al begon staat vooraan, dan wat nieuw is, en wat je helemaal af hebt staat achteraan.

import { MODULES, NIVEAUS } from '../data/module-register.js';
import { HOBBYS } from '../data/hobbys.js';
import { filterModules, countBy } from '../core/filter-engine.js';
import { coverSVG } from '../core/covers.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';
import { store } from '../core/store.js';
import { spelKop } from './spelkop.js';

/** Hoever ben je met dit spel? Eén regel in gewone woorden. */
function stand(student, m) {
  const prog = (student.progress || []).filter((p) => p.moduleId === m.id);
  const max = m.niveaus.filter((n) => n !== 'eindeloos').length * 3;
  const n = NIVEAUS.filter((l) => l.id !== 'eindeloos' && m.niveaus.includes(l.id))
    .reduce((s, l) => s + (prog.find((p) => p.level === l.id)?.stars || 0), 0);
  if (!prog.length) return { rang: 1, k: 'nieuw', t: (student.progress || []).length ? 'Nieuw' : '' };
  if (max > 0 && n >= max) return { rang: 2, k: 'af', t: 'Alle sterren' };
  return { rang: 0, k: 'bezig', t: max ? `${n} van ${max} sterren` : 'Gespeeld' };
}

export function renderSpeelhal(root, student) {
  const spellen = MODULES.filter((m) => m.status !== 'gepland').map((m) => ({ m, s: stand(student, m) }));
  const aantal = countBy(spellen.map((x) => x.m), 'hobbys');
  const hobbys = HOBBYS.filter((h) => aantal.get(h.id));
  const bewaard = store.get('speelhal-filter', {}).hobby;
  const filters = { hobby: hobbys.some((h) => h.id === bewaard) ? bewaard : '', zoek: '' };

  root.innerHTML = `${spelKop('spellen')}
    <div class="zoekrij">
      <label class="zoek">${icon('search', { size: 20 })}<span class="visually-hidden">Zoek een spel</span><input type="search" class="field" data-f="zoek" placeholder="Zoek een spel" autocomplete="off" maxlength="40"></label>
      <select class="field" data-f="hobby" aria-label="Laat spellen zien die passen bij"><option value="">Alle hobby's</option>${hobbys.map((h) => `<option value="${h.id}" ${h.id === filters.hobby ? 'selected' : ''}>${esc(h.label)}</option>`).join('')}</select>
    </div>
    <p class="visually-hidden" role="status"></p>
    <div class="games"></div>`;
  const games = root.querySelector('.games');

  const draw = () => {
    const past = new Set(filterModules(spellen.map((x) => x.m), filters));
    const lijst = spellen.filter((x) => past.has(x.m)).sort((a, b) => a.s.rang - b.s.rang);
    root.querySelector('[role=status]').textContent = `${lijst.length} ${lijst.length === 1 ? 'spel' : 'spellen'}`;
    games.innerHTML = lijst.map(({ m, s }, i) => `
      <a class="game" href="#/module/${m.id}" style="--i:${Math.min(i, 9)}">
        <div class="game__cover">${coverSVG(m.id)}</div>
        <div class="game__body">
          <h2>${esc(m.titel)}</h2>
          <p>${esc(m.pitch)}</p>
          <div class="game__meta">${s.t ? `<span class="game__stand game__stand--${s.k}">${s.k === 'nieuw' ? '' : icon(s.k === 'af' ? 'check' : 'sparkles', { size: 14 })} ${s.t}</span>` : ''}<span>${m.minuten} min</span></div>
        </div>
      </a>`).join('') || '<div class="empty"><p>Geen spel gevonden.</p><button type="button" class="btn" data-act="alles">Laat alle spellen zien</button></div>';
  };

  const veld = (n) => root.querySelector(`[data-f="${n}"]`);
  veld('zoek').addEventListener('input', (e) => { filters.zoek = e.target.value; draw(); });
  veld('hobby').addEventListener('change', (e) => { filters.hobby = e.target.value; store.set('speelhal-filter', { hobby: filters.hobby }); draw(); });
  games.addEventListener('click', (e) => {
    if (!e.target.closest('[data-act="alles"]')) return;
    filters.zoek = ''; filters.hobby = ''; veld('zoek').value = ''; veld('hobby').value = ''; store.set('speelhal-filter', {}); draw(); veld('zoek').focus();
  });
  draw();
}
