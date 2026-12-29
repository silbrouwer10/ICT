// Export als JSON (alles) of CSV (exit-tickets, voortgang). Nooit met codes of hashes.
import { icon } from '../core/icons.js';
import { guard, download } from '../core/ui.js';
import { moduleById } from '../data/module-register.js';
import { f, toCSV } from './util.js';

export function renderExport(root, sync, toast) {
  root.innerHTML = `
    <div class="adm-grid2">
      <section class="adm-card">
        <h2>Exit-tickets (CSV)</h2>
        <p class="adm-muted">Per regel: klas, les, schuilnaam, gevoel, wat geleerd, wat nodig, tijd. Opent in Excel.</p>
        <button class="btn btn--primary" data-x="tickets">${icon('clipboard-check', { size: 18 })} Download CSV</button>
      </section>
      <section class="adm-card">
        <h2>Voortgang (CSV)</h2>
        <p class="adm-muted">Per schuilnaam, module en niveau: beste score, sterren, pogingen.</p>
        <button class="btn btn--primary" data-x="progress">${icon('trophy', { size: 18 })} Download CSV</button>
      </section>
      <section class="adm-card">
        <h2>Alles (JSON)</h2>
        <p class="adm-muted">Klassen, schuilnamen, voortgang, exit-tickets en feedback. Handig als back-up aan het eind van het schooljaar.</p>
        <button class="btn" data-x="json">${icon('layout-grid', { size: 18 })} Download JSON</button>
      </section>
    </div>
    <p class="adm-note">${icon('shield-check', { size: 14 })} Exports bevatten schuilnamen, geen echte namen en geen codes. Bewaar ze op een beveiligde schoolomgeving.</p>`;

  const stamp = () => new Date().toISOString().slice(0, 10);
  const prep = async () => {
    const d = await sync.exportAll();
    sync.log('export');
    const cls = new Map(d.classes.map((c) => [c.id, c.code]));
    const stu = new Map(d.students.map((s) => [s.id, s]));
    return { d, cls, stu };
  };

  guard(root.querySelector('[data-x="tickets"]'), async () => {
    const { d, cls, stu } = await prep();
    download(`export-exit-tickets-${stamp()}.csv`, toCSV(d.exitTickets, [
      { label: 'klas', get: (t) => cls.get(f(t, 'classId')) },
      { label: 'les', get: (t) => f(t, 'lessonId') },
      { label: 'schuilnaam', get: (t) => stu.get(f(t, 'studentId'))?.pseudonym },
      { label: 'gevoel (1-5)', get: (t) => t.mood },
      { label: 'geleerd', get: (t) => t.learned },
      { label: 'nodig', get: (t) => t.needs },
      { label: 'tijd', get: (t) => f(t, 'createdAt') },
    ]), 'text/csv');
    toast(`${d.exitTickets.length} exit-tickets geëxporteerd.`);
  });
  guard(root.querySelector('[data-x="progress"]'), async () => {
    const { d, cls, stu } = await prep();
    download(`export-voortgang-${stamp()}.csv`, toCSV(d.progress, [
      { label: 'klas', get: (p) => cls.get(f(stu.get(f(p, 'studentId')), 'classId')) },
      { label: 'schuilnaam', get: (p) => stu.get(f(p, 'studentId'))?.pseudonym },
      { label: 'module', get: (p) => moduleById.get(f(p, 'moduleId'))?.titel || f(p, 'moduleId') },
      { label: 'niveau', get: (p) => p.level },
      { label: 'beste score', get: (p) => f(p, 'bestScore') },
      { label: 'sterren', get: (p) => p.stars },
      { label: 'pogingen', get: (p) => p.attempts },
      { label: 'gehaald op', get: (p) => f(p, 'completedAt') },
    ]), 'text/csv');
    toast(`${d.progress.length} regels voortgang geëxporteerd.`);
  });
  guard(root.querySelector('[data-x="json"]'), async () => {
    const { d } = await prep(); const feedback = (await sync.listFeedback().catch(() => null)) || [];
    download(`export-ictassen-${stamp()}.json`, JSON.stringify({ geexporteerd: new Date().toISOString(), ...d, feedback }, null, 2), 'application/json');
  });
}
