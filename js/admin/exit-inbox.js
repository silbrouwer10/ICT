// Exit-ticket inbox en voortgang: wie heeft ingeleverd, hoe ging het, wie loopt vast, wat is er nodig.
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';
import { LESSEN } from '../data/lessen/index.js';
import { moduleById } from '../data/module-register.js';
import { f, fmtDate } from './util.js';
import { startKlas, onthoudKlas } from './klaskeuze.js';

const lesNaam = (id) => { const l = LESSEN.find((x) => x.id === id); return l ? `Les ${Number(id.replace(/\D/g, ''))} · ${l.titel}` : id; };
const MOOD = ['', 'Lastig', 'Ging wel', 'Oké', 'Goed', 'Top'];

export async function renderInbox(root, sync) {
  const data = await sync.exportAll();
  const classes = data.classes.filter((c) => c.status !== 'archived');
  const lessonIds = [...new Set([...LESSEN.map((l) => l.id), ...data.exitTickets.map((t) => f(t, 'lessonId'))])].sort();
  let cls = await startKlas(classes, async (id) => data.students.filter((s) => f(s, 'classId') === id)) || '';
  // Begin bij de les die nu loopt, anders bij de les met het nieuwste ticket.
  const newest = [...data.exitTickets].sort((a, b) => String(f(b, 'createdAt')).localeCompare(String(f(a, 'createdAt'))))[0];
  let les = (await sync.getClassroomState(cls || null))?.activeLesson || (newest && f(newest, 'lessonId')) || lessonIds[0] || '';

  const draw = () => {
    const students = data.students.filter((s) => f(s, 'classId') === cls && s.status === 'active');
    const byId = new Map(data.students.map((s) => [s.id, s]));
    const tickets = data.exitTickets.filter((t) => f(t, 'classId') === cls && f(t, 'lessonId') === les)
      .sort((a, b) => String(f(b, 'createdAt')).localeCompare(String(f(a, 'createdAt'))));
    const done = new Set(tickets.map((t) => f(t, 'studentId')));
    const missing = students.filter((s) => !done.has(s.id));
    const dist = [1, 2, 3, 4, 5].map((m) => tickets.filter((t) => Number(t.mood) === m).length);
    const avg = tickets.length ? tickets.reduce((a, t) => a + Number(t.mood), 0) / tickets.length : 0;
    const learned = countBy(tickets.map((t) => t.learned).filter(Boolean));
    const needs = tickets.filter((t) => (t.needs || '').trim());
    const stuck = data.progress
      .filter((p) => (f(p, 'attempts') || 0) >= 3 && !(p.stars > 0) && students.some((s) => s.id === f(p, 'studentId')))
      .map((p) => ({ naam: byId.get(f(p, 'studentId'))?.pseudonym, module: moduleById.get(f(p, 'moduleId'))?.titel || f(p, 'moduleId'), level: p.level, pogingen: f(p, 'attempts') }));
    const max = Math.max(1, ...dist);

    root.innerHTML = `
      <div class="adm-row adm-filters">
        <select class="field" data-f="cls">${classes.map((c) => `<option value="${esc(c.id)}" ${c.id === cls ? 'selected' : ''}>${esc(c.code)}</option>`).join('')}</select>
        <select class="field" data-f="les">${lessonIds.map((l) => `<option value="${esc(l)}" ${l === les ? 'selected' : ''}>${esc(lesNaam(l))}</option>`).join('')}</select>
        <button class="btn btn--ghost" data-act="refresh">${icon('rotate-ccw', { size: 16 })} Vernieuwen</button>
      </div>
      <div class="adm-kpis">
        <div class="adm-kpi"><b>${tickets.length}<small>/${students.length}</small></b><span>ingeleverd</span></div>
        <div class="adm-kpi"><b>${avg ? avg.toFixed(1) : '—'}</b><span>gemiddeld gevoel (1–5)</span></div>
        <div class="adm-kpi"><b>${needs.length}</b><span>vragen om uitleg</span></div>
        <div class="adm-kpi"><b>${stuck.length}</b><span>keer vastgelopen</span></div>
      </div>
      <div class="adm-grid2">
        <section class="adm-card">
          <h2>Hoe ging het?</h2>
          <div class="adm-bars">${dist.map((n, i) => `
            <div class="adm-bar"><span>${MOOD[i + 1]}</span><i style="--w:${n / max}; --c:var(${['--c-coral', '--c-amber', '--c-cyan', '--c-violet', '--c-volt'][i]})"></i><b>${n}</b></div>`).join('')}
          </div>
          <h3>Wat ze leerden</h3>
          <ul class="adm-list">${learned.map(([t, n]) => `<li><span>${esc(t)}</span><b>${n}</b></li>`).join('') || '<li class="adm-muted">Nog niets.</li>'}</ul>
        </section>
        <section class="adm-card">
          <h2>Wat hebben ze nodig?</h2>
          <ul class="adm-needs">${needs.map((t) => `<li><b>${esc(byId.get(f(t, 'studentId'))?.pseudonym || '?')}</b><span>${esc(t.needs)}</span><small>${esc(MOOD[t.mood])} · ${fmtDate(f(t, 'createdAt'))}</small></li>`).join('') || '<li class="adm-muted">Nog geen vragen.</li>'}</ul>
        </section>
        <section class="adm-card">
          <h2>Nog niet ingeleverd</h2>
          <div class="adm-tags">${missing.map((s) => `<span class="tag">${esc(s.pseudonym)}</span>`).join('') || `<span class="adm-muted">${students.length ? 'Iedereen heeft ingeleverd.' : 'Nog geen leerlingen in deze klas.'}</span>`}</div>
        </section>
        <section class="adm-card">
          <h2>Loopt vast</h2>
          <p class="adm-muted">Drie of meer pogingen op een level, nog zonder ster.</p>
          <ul class="adm-list">${stuck.map((s) => `<li><span><b>${esc(s.naam)}</b> · ${esc(s.module)} (${esc(s.level)})</span><b>${s.pogingen}x</b></li>`).join('') || '<li class="adm-muted">Niemand loopt vast.</li>'}</ul>
        </section>
      </div>`;
    root.querySelector('[data-f="cls"]').addEventListener('change', (e) => { cls = e.target.value; onthoudKlas(cls); draw(); });
    root.querySelector('[data-f="les"]').addEventListener('change', (e) => { les = e.target.value; draw(); });
    root.querySelector('[data-act="refresh"]').addEventListener('click', () => renderInbox(root, sync));
  };
  draw();
}

function countBy(list) {
  const m = new Map();
  list.forEach((x) => m.set(x, (m.get(x) || 0) + 1));
  return [...m].sort((a, b) => b[1] - a[1]);
}
