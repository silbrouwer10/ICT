// Voortgang per klas: hoever is elke leerling met de lessen, en welke spellen zijn gehaald?
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';
import { avatarSVG } from '../core/avatar.js';
import { levelInfo } from '../core/xp.js';
import { LESSEN } from '../data/lessen/index.js';
import { MODULES } from '../data/module-register.js';
import { MISSIES, missieKey } from '../data/missies.js';
import { MAKERS, makerKey } from '../data/makers.js';
import { VIDEOS, filmKey } from '../data/videos.js';
import { vaardigheden } from '../core/vaardig.js';
import { f } from './util.js';
import { startKlas, onthoudKlas } from './klaskeuze.js';

const nr = (id) => Number(id.replace(/\D/g, ''));

export async function renderVoortgang(root, sync) {
  const data = await sync.exportAll();
  const classes = data.classes.filter((c) => c.status !== 'archived');
  const spellen = MODULES.filter((m) => m.status !== 'gepland');
  const ontdek = [...MISSIES.map((m) => ({ id: missieKey(m.id), titel: m.titel })), ...MAKERS.map((m) => ({ id: makerKey(m.id), titel: m.titel })), ...VIDEOS.map((v) => ({ id: filmKey(v.id), titel: `Film: ${v.titel}` }))].map((m) => ({ ...m, niveaus: ['starter'] }));
  let games = spellen;
  const bij = (lijst) => lijst.reduce((m, r) => { const k = f(r, 'studentId'); if (!m.has(k)) m.set(k, []); m.get(k).push(r); return m; }, new Map());
  const lessen = bij(data.lessonProgress || []); const tickets = bij(data.exitTickets); const spel = bij(data.progress);
  let cls = await startKlas(classes, async (id) => data.students.filter((s) => f(s, 'classId') === id)) || ''; let wat = 'lessen'; let open = null;

  const lesVan = (s, l) => {
    const rij = (lessen.get(s.id) || []).find((r) => f(r, 'lessonId') === l.id);
    return { klaar: Math.min(1, (rij?.done?.length || 0) / (l.stappen || 1)), ticket: (tickets.get(s.id) || []).some((t) => f(t, 'lessonId') === l.id) };
  };
  const spelVan = (s, m) => {
    const p = (spel.get(s.id) || []).filter((r) => f(r, 'moduleId') === m.id);
    return { sterren: p.reduce((a, r) => a + (r.stars || 0), 0), max: m.niveaus.filter((n) => n !== 'eindeloos').length * 3, gespeeld: p.length > 0 };
  };

  /** Per leerling en kerndoel: hoeveel is er al laten zien? */
  const doelTabel = (students) => {
    const rijen = students.map((s) => ({ s, v: vaardigheden(spel.get(s.id) || []) })); const kop = vaardigheden([]);
    return `<div class="vg-scroll"><table class="vg vg--doel"><thead><tr><th>Schuilnaam</th>${kop.map((k) => `<th title="${esc(k.naam)}"><span>${k.code}</span><small>${esc(k.kort)}</small></th>`).join('')}</tr></thead>
      <tbody>${rijen.map(({ s, v }) => `<tr><th scope="row"><span class="vg-naam">${avatarSVG(s.avatar, { size: 26 })}<b>${esc(s.pseudonym)}</b></span></th>${v.map((x) => { const t = `${x.naam}: ${x.niveau}, ${x.sterren} sterren`; return `<td><i class="vg-cel ${x.deel >= 1 ? 'is-vol' : ''}" style="--v:${x.deel}" title="${esc(t)}" role="img" aria-label="${esc(t)}"></i></td>`; }).join('')}</tr>`).join('')}</tbody>
      <tfoot><tr><th scope="row">Goed op weg of verder</th>${kop.map((_, i) => `<td>${rijen.filter((r) => r.v[i].deel >= 0.5).length || ''}</td>`).join('')}</tr></tfoot></table></div>
      <p class="adm-muted">Een vakje loopt vol met sterren uit spellen, web-missies, Maaklab en films bij dat kerndoel. Twaalf sterren is vol. Het is een indruk van wat iemand heeft geoefend, geen cijfer.</p>`;
  };

  const draw = () => {
    const students = data.students.filter((s) => f(s, 'classId') === cls && s.status === 'active').sort((a, b) => a.pseudonym.localeCompare(b.pseudonym));
    const kop = wat === 'lessen'
      ? LESSEN.map((l) => `<th title="${esc(l.titel)}"><span>${nr(l.id)}</span></th>`).join('')
      : games.map((m) => `<th class="vg-schuin" title="${esc(m.titel)}"><span>${esc(m.titel)}</span></th>`).join('');
    const cel = (s) => (wat === 'lessen'
      ? LESSEN.map((l) => {
        const v = lesVan(s, l);
        const tekst = `Les ${nr(l.id)}: ${Math.round(v.klaar * 100)} procent${v.ticket ? ', exit-ticket ingeleverd' : ''}`;
        return `<td><i class="vg-cel ${v.klaar >= 1 ? 'is-vol' : ''}" style="--v:${v.klaar}" title="${tekst}" role="img" aria-label="${tekst}">${v.ticket ? icon('check', { size: 14 }) : ''}</i></td>`;
      }).join('')
      : games.map((m) => {
        const v = spelVan(s, m); const tekst = `${m.titel}: ${v.gespeeld ? `${v.sterren} van ${v.max} sterren` : 'nog niet gespeeld'}`;
        return `<td><i class="vg-cel ${v.sterren >= v.max ? 'is-vol' : ''}" style="--v:${v.sterren / v.max}" title="${esc(tekst)}" role="img" aria-label="${esc(tekst)}">${v.gespeeld ? v.sterren : ''}</i></td>`;
      }).join(''));
    const gemiddeld = wat === 'lessen'
      ? LESSEN.map((l) => students.filter((s) => lesVan(s, l).klaar >= 1).length)
      : games.map((m) => students.filter((s) => spelVan(s, m).gespeeld).length);

    root.innerHTML = `
      <div class="adm-row adm-filters">
        <select class="field" data-f="cls" aria-label="Klas">${classes.map((c) => `<option value="${esc(c.id)}" ${c.id === cls ? 'selected' : ''}>${esc(c.code)}</option>`).join('')}</select>
        <div class="adm-scope" role="group" aria-label="Wat wil je zien" style="margin:0">
          <button type="button" class="chip" data-wat="lessen" aria-pressed="${wat === 'lessen'}">Lessen</button>
          <button type="button" class="chip" data-wat="spellen" aria-pressed="${wat === 'spellen'}">Spellen</button>
          <button type="button" class="chip" data-wat="ontdek" aria-pressed="${wat === 'ontdek'}">Missies en maken</button>
          <button type="button" class="chip" data-wat="doelen" aria-pressed="${wat === 'doelen'}">Leerdoelen</button>
        </div>
        <button class="btn btn--ghost" data-act="refresh">${icon('rotate-ccw', { size: 16 })} Vernieuwen</button>
      </div>
      <section class="adm-card">
        ${students.length && wat === 'doelen' ? doelTabel(students) : students.length ? `
        <div class="vg-scroll"><table class="vg">
          <thead><tr><th>Schuilnaam</th><th title="Level">Lv</th>${kop}</tr></thead>
          <tbody>${students.map((s) => `
            <tr class="${open === s.id ? 'is-open' : ''}"><th scope="row"><button type="button" class="vg-naam" data-s="${esc(s.id)}" aria-expanded="${open === s.id}">${avatarSVG(s.avatar, { size: 26 })}<b>${esc(s.pseudonym)}</b></button></th><td>${levelInfo(s.xp || 0).level}</td>${cel(s)}</tr>
            ${open === s.id ? `<tr class="vg-detail"><td colspan="99">${detail(s)}</td></tr>` : ''}`).join('')}</tbody>
          <tfoot><tr><th scope="row">${wat === 'lessen' ? 'Hele les klaar' : 'Gespeeld door'}</th><td></td>${gemiddeld.map((n) => `<td>${n || ''}</td>`).join('')}</tr></tfoot>
        </table></div>
        <p class="adm-muted">${wat === 'lessen' ? 'Hoe voller het vakje, hoe verder in de les. Een vinkje betekent: exit-ticket ingeleverd.' : 'Het getal is het aantal sterren. Drie per niveau.'} Klik op een schuilnaam voor meer.</p>`
        : '<p class="adm-muted">Nog geen leerlingen in deze klas. Voeg ze toe onder Klassen.</p>'}
      </section>`;
    root.querySelector('[data-f="cls"]').addEventListener('change', (e) => { cls = e.target.value; onthoudKlas(cls); open = null; draw(); });
    root.querySelectorAll('[data-wat]').forEach((b) => b.addEventListener('click', () => { wat = b.dataset.wat; games = wat === 'ontdek' ? ontdek : spellen; draw(); }));
    root.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => { open = open === b.dataset.s ? null : b.dataset.s; draw(); root.querySelector(`[data-s="${b.dataset.s}"]`)?.focus(); }));
    root.querySelector('[data-act="refresh"]').addEventListener('click', () => renderVoortgang(root, sync));
  };

  function detail(s) {
    const t = [...(tickets.get(s.id) || [])].sort((a, b) => f(b, 'lessonId').localeCompare(f(a, 'lessonId'))).slice(0, 4);
    const moeilijk = (spel.get(s.id) || []).filter((p) => (p.attempts || 0) >= 3 && !(p.stars > 0));
    const sterk = [...spellen, ...ontdek].map((m) => [m, spelVan(s, m).sterren]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 3);
    return `<div class="vg-blok">
      <div><span>Laatste exit-tickets</span>${t.map((x) => `<p><b>Les ${nr(f(x, 'lessonId'))}</b> ${['', 'Lastig', 'Ging wel', 'Oké', 'Goed', 'Top'][x.mood]}${x.needs ? `. Vraag: ${esc(x.needs)}` : ''}</p>`).join('') || '<p>Nog geen.</p>'}</div>
      <div><span>Gaat goed</span>${sterk.map(([m, n]) => `<p><b>${esc(m.titel)}</b> ${n} ${n === 1 ? 'ster' : 'sterren'}</p>`).join('') || '<p>Nog geen sterren.</p>'}</div>
      <div><span>Lukt nog niet</span>${moeilijk.map((p) => `<p><b>${esc([...spellen, ...ontdek].find((m) => m.id === f(p, 'moduleId'))?.titel || f(p, 'moduleId'))}</b> ${esc(p.level)}, ${p.attempts} pogingen</p>`).join('') || '<p>Niets opvallends.</p>'}</div></div>`;
  }
  draw();
}
