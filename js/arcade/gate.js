// Wanneer mag de arcade open? Zo blijft de les de baas en de arcade een beloning.
//
//   1. Speeltijd van de docent (arcadeUntil in de klasstatus): open en gratis.
//   2. Een les is actief: dicht, tot je de lesroute af hebt (of de docent de exit-fase heeft gestart)
//      én je exit-ticket hebt ingeleverd. Daarna open, een rondje kost munten.
//   3. Geen les actief (thuis, vrij ontdekken): open, een rondje kost munten.
//
// De munten worden op de server afgeschreven (student_arcade_round), dus gratis spelen buiten
// speeltijd kan niet. Het slot zelf is een vriendelijke drempel in de app.

import { arcadeFreeNow } from '../core/sync-adapter.js';
import { ARCADE_PRIJS } from '../core/catalog.js';
import { LESSEN } from '../data/lessen/index.js';
import { store } from '../core/store.js';

const exitKey = (sid, lessonId) => `exit-done:${sid}:${lessonId}`;

export function markExitDone(studentId, lessonId) {
  if (studentId && lessonId) store.set(exitKey(studentId, lessonId), Date.now());
}

export function lessonStatus(student, lessonId) {
  const les = LESSEN.find((l) => l.id === lessonId);
  const row = (student?.lessons || []).find((l) => l.lessonId === lessonId);
  const done = row?.done?.length || 0;
  const total = les?.stappen || 0;
  return { les, done, total, routeDone: total > 0 && done >= total, exitDone: Boolean(store.get(exitKey(student?.id, lessonId))) };
}

/**
 * @returns {{open: boolean, free: boolean, price: number, until?: string, reason?: string, lesson?: object}}
 */
export function arcadeAccess(state, student) {
  if (arcadeFreeNow(state)) return { open: true, free: true, price: 0, until: state.arcadeUntil };
  if (state?.activeLesson) {
    const ls = lessonStatus(student, state.activeLesson);
    const routeOk = ls.routeDone || state.lessonPhase === 'exit';
    if (!routeOk || !ls.exitDone) return { open: false, free: false, price: ARCADE_PRIJS, reason: 'les', lesson: ls, lessonId: state.activeLesson };
  }
  return { open: true, free: false, price: ARCADE_PRIJS };
}
