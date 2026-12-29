// Exit-ticket: max. 60 seconden. Eén klik-score, één keuze wat je leerde, één korte vraag.
import { getSync } from '../core/sync-adapter.js';
import { currentStudent } from '../core/session.js';
import { settleBadges } from '../core/rewards.js';
import { flyCoins } from '../core/celebrate.js';
import { feedback } from '../core/feedback.js';
import { icon } from '../core/icons.js';
import { esc, guard } from '../core/ui.js';
import { go } from '../core/router.js';
import { loadLesson } from './lesson.js';
import { markExitDone } from '../arcade/gate.js';
import { classroomState } from '../core/classroom-live.js';

const MOODS = [
  { v: 1, label: 'Lastig', face: 'M8 16q4-3 8 0' },
  { v: 2, label: 'Ging wel', face: 'M8 15.5q4-1 8 0' },
  { v: 3, label: 'Oké', face: 'M8 15h8' },
  { v: 4, label: 'Goed', face: 'M8 14.5q4 2 8 0' },
  { v: 5, label: 'Top', face: 'M8 14q4 4 8 0' },
];
const face = (d) => `<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><circle cx="9" cy="10" r="1" fill="currentColor"/><circle cx="15" cy="10" r="1" fill="currentColor"/><path d="${d}"/></svg>`;

export async function renderExitTicket(root, lessonId) {
  const lesson = await loadLesson(lessonId).catch(() => null);
  const keuzes = (lesson?.exit || lesson?.fases?.exit)?.leerkeuzes || ['Ik heb iets nieuws geleerd', 'Ik heb iets gemaakt', 'Ik heb geoefend met wat ik al kon'];
  const vraag = (lesson?.exit || lesson?.fases?.exit)?.vraagVolgendeLes || 'Waar wil je volgende les meer uitleg over?';
  const pick = { mood: null, learned: null };
  const st = classroomState();
  const inLes = !(st.activeLesson === lessonId && st.lessonPhase === 'exit'); // is de exit-fase gestart, dan is de les zelf dicht

  root.innerHTML = `
    <section class="exit">
      <a class="back-link" href="${inLes ? `#/les/${esc(lessonId)}` : '#/'}">${icon('arrow-left', { size: 16 })} ${inLes ? 'Terug naar de les' : 'Start'}</a>
      <span class="eyebrow">Exit-ticket · ${esc(lesson?.titel || lessonId)}</span>
      <h1>Hoe ging het vandaag?</h1>
      <div class="moods" role="radiogroup" aria-label="Hoe ging het">
        ${MOODS.map((m) => `<button type="button" role="radio" aria-checked="false" class="mood" data-v="${m.v}">${face(m.face)}<span>${m.label}</span></button>`).join('')}
      </div>
      <h2 class="section-title">Wat heb je geleerd of gedaan?</h2>
      <div class="choices" role="radiogroup" aria-label="Wat heb je geleerd">
        ${keuzes.map((k, i) => `<button type="button" role="radio" aria-checked="false" class="choice" data-i="${i}">${esc(k)}</button>`).join('')}
      </div>
      <h2 class="section-title"><label for="needs">${esc(vraag)}</label></h2>
      <input id="needs" class="field" maxlength="200" placeholder="Bijvoorbeeld: hoe een als-dan-regel werkt" autocomplete="off">
      <p class="form-error" role="alert"></p>
      <button type="button" class="btn btn--primary btn--lg" data-act="send">${icon('clipboard-check', { size: 20 })} Inleveren</button>
    </section>`;

  const radio = (sel, key, attr) => root.querySelectorAll(sel).forEach((b) => b.addEventListener('click', () => {
    root.querySelectorAll(sel).forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    pick[key] = b.dataset[attr];
  }));
  radio('.mood', 'mood', 'v');
  radio('.choice', 'learned', 'i');

  guard(root.querySelector('[data-act="send"]'), async (e, btn) => {
    const err = root.querySelector('.form-error');
    if (!pick.mood) { err.textContent = 'Kies eerst hoe het ging. Eén klik is genoeg.'; return; }
    err.textContent = '';
    const sync = await getSync();
    const before = currentStudent();
    try {
      await sync.submitExitTicket({
        lessonId, mood: Number(pick.mood),
        learned: pick.learned != null ? keuzes[pick.learned] : '',
        needs: root.querySelector('#needs').value.trim(),
      });
    } catch {
      err.textContent = 'Inleveren lukte niet. Check je wifi en probeer het nog een keer.'; return;
    }
    markExitDone(before?.id, lessonId);
    feedback.burst(btn);
    const res = await settleBadges(before);
    const extra = (res?.after?.coins ?? 0) - (before?.coins ?? 0);
    if (extra > 0) flyCoins(extra, res.after.coins);
    feedback.coach(`Ingeleverd. Je docent leest mee en gebruikt dit voor de volgende les.${extra > 0 ? ` Je krijgt ${extra} munten.` : ''}`, { type: 'goed' });
    go('/arcade');
  });
}
