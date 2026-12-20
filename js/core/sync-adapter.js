// Uitwisselbare sync-adapter.
// De rest van de app praat ALLEEN met dit object; welke backend erachter zit, bepaalt config.js.
//
// Contract (elke adapter implementeert dit, alle methodes zijn async):
//
//   Leerling
//     publicClasses()                            -> string[]  actieve klascodes
//     login({ code })                            -> { ok: true, student } | { ok: false, error }   code = 3 cijfers
//     openLootbox()                              -> { item, rarity, coins, inventory } | { duplicate, refund, coins } | { error }
//     me()                                       -> student | null   (null = sessie verlopen of geblokkeerd)
//     logout()
//     saveProgress({ moduleId, level, score, stars, xp, badges })  -> { xp, coins, badges }   munten = XP-winst
//     saveAvatar(avatar)
//     addBadges(badges[])                        -> string[]  alle badges na toekennen
//     submitExitTicket({ lessonId, mood, learned, needs })
//     saveLessonStep({ lessonId, step, done[] })  -> { xp, coins, done }   10 XP per nieuwe stap
//     arcadeRound()                              -> { free, coins } | { error: 'te_weinig_munten', coins }   15 munten, gratis tijdens speeltijd
//
//   Live klasstatus (leerling en docent)
//     getClassroomState(classId)                 -> { paused, pauseMessage, soundLocked, homeModeAllowed, activeLesson, lessonPhase, arcadeUntil }
//     subscribeClassroomState(classId, cb)       -> unsubscribe()
//
//   Docent (Fase 2: beheerderspaneel)
//     teacherLogin({ email, password }) / teacherLogout() / isTeacher()
//     listClasses() / createClass({ code, name, schoolYear }) / setClassStatus(classId, status)
//     listStudents(classId)                      -> rijen incl. loginCode/login_code
//     addStudents(classId, rows[{ pseudonym }])  -> [{ pseudonym, loginCode }]  de code kiest de backend
//     setStudentStatus(studentId, status) / resetCode(studentId) -> nieuwe code
//     setClassroomState(classId | null, patch)   null = alle klassen
//     listExitTickets({ classId?, lessonId? })
//     exportAll()                                -> { classes, students, progress, exitTickets } zonder inlogcodes
//
// Foutcodes bij login: onjuiste_code | geblokkeerd | klas_niet_actief | even_wachten | netwerk

import { CONFIG } from './config.js';

let adapterPromise = null;

/** Geeft de actieve adapter. Wordt één keer geladen. */
export function getSync() {
  if (!adapterPromise) {
    adapterPromise = (async () => {
      const useCloud = CONFIG.mode === 'supabase' && CONFIG.supabase.url && CONFIG.supabase.anonKey;
      if (CONFIG.mode === 'supabase' && !useCloud) {
        console.warn('[sync] mode=supabase maar url/anonKey ontbreken; val terug op demo-modus.');
      }
      const mod = useCloud
        ? await import('./adapters/supabase-adapter.js')
        : await import('./adapters/local-adapter.js');
      return mod.createAdapter(CONFIG);
    })();
  }
  return adapterPromise;
}

/** Normaliseert de klasstatus: per-klas-rij wint van de globale rij, veld voor veld waar gezet. */
/** Is er nu speeltijd? */
export const arcadeFreeNow = (state, now = Date.now()) => Boolean(state?.arcadeUntil) && new Date(state.arcadeUntil).getTime() > now;

export function mergeClassroomState(globalRow, classRow) {
  const base = {
    paused: false, pauseMessage: '', soundLocked: true, homeModeAllowed: false,
    activeLesson: null, lessonPhase: null, arcadeUntil: null,
  };
  const pick = (row) => row && {
    paused: row.paused, pauseMessage: row.pause_message ?? row.pauseMessage ?? '',
    soundLocked: row.sound_locked ?? row.soundLocked, homeModeAllowed: row.home_mode_allowed ?? row.homeModeAllowed,
    activeLesson: row.active_lesson ?? row.activeLesson ?? null, lessonPhase: row.lesson_phase ?? row.lessonPhase ?? null,
    arcadeUntil: row.arcade_until ?? row.arcadeUntil ?? null,
  };
  const g = pick(globalRow) || {};
  const c = pick(classRow) || {};
  return {
    ...base,
    ...strip(g),
    ...strip(c),
    // Pauze en geluidsslot: als de globale knop aan staat, geldt die altijd.
    paused: Boolean(g.paused || c.paused),
    soundLocked: Boolean(g.soundLocked ?? true) || Boolean(c.soundLocked),
    // Speeltijd: de langste van globaal en klas telt.
    arcadeUntil: [g.arcadeUntil, c.arcadeUntil].filter(Boolean).sort((a, b) => new Date(b) - new Date(a))[0] || null,
  };
}
function strip(o) {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null));
}
