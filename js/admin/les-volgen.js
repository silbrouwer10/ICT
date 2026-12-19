// Les volgen: live per klas zien waar elke leerling in de les is, wie zijn hand opsteekt en wie stilvalt.
// Bedoeld voor op de docentlaptop tijdens de les, zodat je gericht kunt rondlopen.
import { icon } from '../core/icons.js';
import { avatarSVG } from '../core/avatar.js';
import { esc, guard } from '../core/ui.js';
import { LESSEN } from '../data/lessen/index.js';
import { loadLesson } from '../data/lessen/load.js';
import { f } from './util.js';

const STIL_NA_MIN = 5;
const TYPE_LABEL = { sorteer: 'Sorteren', bakjes: 'Indelen', uitleg: 'Ontdekken', koppel: 'Koppelen', module: 'Game', zelfcheck: 'Terugkijken' };

export async function renderLesVolgen(root, sync, toast) {
  const classes = (await sync.listClasses()).filter((c) => c.status === 'active');
  if (!classes.length) { root.innerHTML = '<div class="empty">Er zijn nog geen actieve klassen. Maak er een aan bij Klassen.</div>'; return null; }
  const global = await sync.getClassroomState(null);
  let classId = classes[0].id;
  let lessonId = global.activeLesson || LESSEN[0]?.id;
  let stop = null; let tick = null; let busy = false; let queued = false;

  root.innerHTML = `
    <div class="lv-bar">
      <div class="adm-scope" role="group" aria-label="Klas">
        ${classes.map((c, i) => `<button type="button" class="chip" data-class="${esc(c.id)}" aria-pressed="${i === 0}">${esc(c.code)}</button>`).join('')}
      </div>
      <select class="field lv-lesson" aria-label="Les">${LESSEN.map((l) => `<option value="${l.id}">${esc(l.id)} · ${esc(l.titel)}</option>`).join('')}</select>
    </div>
    <div class="lv-sum"></div>
    <div class="lv-steps" aria-label="Hoeveel leerlingen zijn bij welke stap"></div>
    <div class="lv-grid" aria-live="polite"></div>
    <p class="adm-muted lv-legend">${icon('hand', { size: 16 })} hand opgestoken · <span class="lv-dot lv-dot--stil"></span> al ${STIL_NA_MIN} minuten niets gedaan · <span class="lv-dot lv-dot--klaar"></span> klaar met de les. Ververst vanzelf.</p>`;

  const $ = (s) => root.querySelector(s);
  $('.lv-lesson').value = lessonId;

  async function paint() {
    if (busy) { queued = true; return; }
    busy = true;
    try {
      const [students, rows, lesson] = await Promise.all([
        sync.listStudents(classId),
        sync.listLessonProgress({ classId, lessonId }),
        loadLesson(lessonId).catch(() => null),
      ]);
      const stappen = lesson?.stappen || [];
      const total = stappen.length || 1;
      const byId = new Map(rows.map((r) => [r.studentId, r]));
      const actief = students.filter((s) => f(s, 'status') === 'active');
      const now = Date.now();
      const info = actief.map((s) => {
        const r = byId.get(s.id);
        const done = r?.done?.length || 0;
        const klaar = r && done >= total;
        const help = r?.helpAt ? now - new Date(r.helpAt).getTime() : null;
        const stil = r && !klaar && now - new Date(r.updatedAt).getTime() > STIL_NA_MIN * 60000;
        return { s, r, done, klaar, help, stil };
      }).sort((a, b) => (b.help ?? -1) - (a.help ?? -1) || Number(b.stil) - Number(a.stil) || a.done - b.done || f(a.s, 'pseudonym').localeCompare(f(b.s, 'pseudonym')));

      const begonnen = info.filter((x) => x.r).length;
      const handen = info.filter((x) => x.help != null).length;
      const klaar = info.filter((x) => x.klaar).length;
      $('.lv-sum').innerHTML = `
        <div class="lv-stat"><b>${begonnen}/${actief.length}</b><span>begonnen</span></div>
        <div class="lv-stat ${handen ? 'is-hot' : ''}"><b>${handen}</b><span>${handen === 1 ? 'hand omhoog' : 'handen omhoog'}</span></div>
        <div class="lv-stat"><b>${info.filter((x) => x.stil).length}</b><span>stilgevallen</span></div>
        <div class="lv-stat"><b>${klaar}</b><span>klaar</span></div>`;

      const perStap = stappen.map((_, i) => info.filter((x) => x.r && !x.klaar && x.r.step === i).length);
      const max = Math.max(1, ...perStap);
      $('.lv-steps').innerHTML = stappen.map((st, i) => `
        <div class="lv-step" title="${esc(st.titel)}"><i style="--h:${(perStap[i] / max) * 100}%"></i><b>${perStap[i] || ''}</b><small>${i + 1}. ${esc(TYPE_LABEL[st.type] || st.type)}</small></div>`).join('');

      $('.lv-grid').innerHTML = info.map(({ s, r, done, klaar: k, help, stil }) => {
        const st = r ? stappen[r.step] : null;
        const status = help != null ? 'help' : k ? 'klaar' : stil ? 'stil' : r ? 'bezig' : 'niet';
        return `<article class="lv-card is-${status}">
          <div class="lv-card__top">${avatarSVG(f(s, 'avatar'), { size: 40 })}<b>${esc(f(s, 'pseudonym'))}</b>
            ${help != null ? `<span class="lv-hand">${icon('hand', { size: 16 })} ${help < 60000 ? 'nu' : `${Math.round(help / 60000)} min`}</span>` : ''}</div>
          <p class="lv-card__where">${!r ? 'Nog niet begonnen' : k ? 'Klaar met de les' : `Stap ${r.step + 1}: ${esc(st?.titel || '')}`}</p>
          <div class="lv-prog"><i style="width:${(done / total) * 100}%"></i></div>
          ${help != null ? `<button type="button" class="btn btn--small" data-helped="${esc(s.id)}">${icon('check', { size: 16 })} Geholpen</button>` : ''}
        </article>`;
      }).join('') || '<div class="empty">Geen actieve leerlingen in deze klas.</div>';
      root.querySelectorAll('[data-helped]').forEach((b) => guard(b, async () => {
        await sync.clearHelp(b.dataset.helped, lessonId);
        toast('Hand weer omlaag.');
        paint();
      }));
    } catch (e) {
      $('.lv-grid').innerHTML = `<div class="empty">Kon de voortgang niet laden: ${esc(e.message)}</div>`;
    } finally {
      busy = false;
      if (queued) { queued = false; paint(); }
    }
  }

  const subscribe = () => { stop?.(); stop = sync.subscribeLessonProgress(classId, paint); };

  $('.adm-scope').addEventListener('click', (e) => {
    const b = e.target.closest('[data-class]'); if (!b) return;
    classId = b.dataset.class;
    root.querySelectorAll('[data-class]').forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
    subscribe(); paint();
  });
  $('.lv-lesson').addEventListener('change', (e) => { lessonId = e.target.value; paint(); });

  subscribe();
  tick = setInterval(paint, 20000);
  await paint();
  return () => { stop?.(); clearInterval(tick); };
}
