// Uitwisselbare sync-adapter.
// De rest van de app praat ALLEEN met dit object; welke backend erachter zit, bepaalt config.js.
//
// Contract (elke adapter implementeert dit, alle methodes zijn async):
//
//   Leerling
//     publicClasses()                            -> string[]  actieve klascodes
//     loginConfig()                              -> { plaatjes: boolean }   moeten er na de code twee plaatjes komen?
//     login({ code, plaatjes })                  -> { ok: true, student } | { ok: false, error }   code = 3 cijfers, plaatjes = 'kat-raket'
//     myData()                                   -> alles wat er over deze leerling is opgeslagen (recht op inzage)
//     openLootbox()                              -> { item, rarity, coins, inventory } | { duplicate, refund, coins } | { error }
//     me()                                       -> student | null   (null = sessie verlopen of geblokkeerd; gooit bij geen verbinding)
//     logout()
//     saveProgress({ moduleId, level, score, stars, xp, badges })  -> { xp, coins, badges }   munten = XP-winst
//                                                   of { queued: true } als er geen verbinding is (wordt later verstuurd)
//     saveAvatar(avatar)
//     addBadges(badges[])                        -> string[]  alle badges na toekennen
//     submitExitTicket({ lessonId, mood, learned, needs })
//     saveLessonStep({ lessonId, step, done[] })  -> { xp, coins, done }   10 XP per nieuwe stap
//     arcadeRound()                              -> { free, coins } | { error: 'te_weinig_munten', coins }   15 munten, gratis tijdens speeltijd
//
//   Live klasstatus (leerling en docent)
//     getClassroomState(classId)                 -> { paused, pauseMessage, soundLocked, homeModeAllowed, activeLesson, lessonPhase, arcadeUntil,
//                                                     poll: { id, vraag, links, rechts } | null, goal: { start, doel, tekst } | null }
//     subscribeClassroomState(classId, cb)       -> unsubscribe()
//
//   Samen met de klas
//     vote({ pollId, value })                    -> { ok } | { error: 'stelling_dicht' }   value 0 t/m 100
//     classStars()                               -> number   sterren van de hele klas samen
//     pollVotes(classId | null, pollId)          -> number[]   (docent) alleen de waarden, geen namen
//     clearVotes(classId | null)                 (docent)
//     classStarsFor(classId)                     -> number   (docent)
//
//   Links van de docent
//     myLinks()                                  -> [{ id, url, titel, tot }]   wat er nu voor deze leerling klaarstaat
//     listLinks()                                -> [{ id, classId | null, url, titel, tot | null, at }]   (docent) nieuwste eerst
//     shareLink({ classId | null, url, titel, tot | null })   (docent) null = alle klassen / blijft staan
//     endLink(id) / deleteLinks(ids[])           (docent) weghalen bij leerlingen / wissen uit de lijst
//
//   Duels, dagmissies en het lesoverzicht
//     duelStart(spel)                            -> duel | { error }   spel = puzzelsoort of 'alles'; wacht op of vindt een klasgenoot
//     duelState({ id, score, klaar })            -> duel { id, spel, seed, status, nu, start, mijn, tegen: { naam, figuur, score, klaar } | null }
//     duelStop()
//     daily()                                    -> { missies: [{ id, n, doel, klaar }], verdiend, xp, coins } | null
//     here({ plek, niveau, hulp? })              -> { volgt, hulp }   bewaart alleen iets als de docent de klas volgt
//     follow(classId, minuten)                   (docent) 0 = stop en wis
//     live(classId, lessonId)                    -> { nu, tot, leerlingen[] }   (docent)
//     handDown(studentId)                        (docent)
//
//   Feedback over het platform (supabase/feedback.sql)
//     sendFeedback({ soort, tekst, pagina, apparaat, docent? }) -> { ok } | { queued } | { error: 'te_kort' | 'te_veel' | 'niet_beschikbaar' | 'mislukt' }
//                                                   werkt ook zonder inlog; soort = idee | kapot | lastig | leuk
//     listFeedback()                             -> [{ id, bron, soort, tekst, pagina, apparaat, klaar, createdAt, pseudonym, classCode }]   (docent)
//                                                   of null: feedback.sql staat nog niet in de database
//     countFeedback() / setFeedbackDone(id, klaar) / deleteFeedback(id)   (docent)
//
//   Docent (Fase 2: beheerderspaneel)
//     teacherLogin({ email, password })          -> { ok } | { ok: false, error }   error 'tweede_stap': vraag de code uit de app
//     teacherVerify(code) / teacherLogout() / isTeacher()
//     mfaStatus() / mfaStart() -> { factorId, qr, geheim } / mfaConfirm(factorId, code) / mfaStop() / changePassword(nieuw)
//     securityStatus()                           -> { plaatjes, foutenUur, sessies, gearchiveerd } | null (database nog niet bijgewerkt)
//     setPlaatjes(aan) / auditLog() / logoutStudents(classId?) / clearWaits() / log('export' | 'codes')
//     listClasses() / createClass({ code, name, schoolYear }) / setClassStatus(classId, status)
//     listStudents(classId)                      -> rijen incl. loginCode/login_code
//     addStudents(classId, rows[{ pseudonym }])  -> [{ pseudonym, loginCode, loginSymbols }]  de backend kiest code en plaatjes
//     setStudentStatus(studentId, status) / resetCode(studentId) -> nieuwe code
//     deleteStudent(studentId) / deleteClass(classId)   definitief, inclusief voortgang en exit-tickets
//     moveStudents({ ids, classId, nieuweCodes, wisTickets, wisLessen }) -> [{ pseudonym, loginCode, loginSymbols }]   nieuw schooljaar
//     deleteStudents(ids[]) / updateClass(classId, { schoolYear })
//     setClassroomState(classId | null, patch)   null = echt alle klassen, ook klassen met een eigen stand
//     pausedClasses()                            -> classId[]  klassen die nu op pauze staan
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

/** Is er nu speeltijd? */
export const arcadeFreeNow = (state, now = Date.now()) => Boolean(state?.arcadeUntil) && new Date(state.arcadeUntil).getTime() > now;

/**
 * Normaliseert de klasstatus. Heeft een klas een eigen rij, dan geldt die helemaal. Anders geldt de
 * globale rij. Dat werkt omdat "Alle klassen" in het beheerpaneel ook alle klasrijen bijwerkt.
 */
export function mergeClassroomState(globalRow, classRow) {
  const row = classRow || globalRow || {};
  return {
    paused: Boolean(row.paused),
    pauseMessage: row.pause_message ?? row.pauseMessage ?? '',
    soundLocked: row.sound_locked ?? row.soundLocked ?? true,
    homeModeAllowed: Boolean(row.home_mode_allowed ?? row.homeModeAllowed),
    activeLesson: row.active_lesson ?? row.activeLesson ?? null,
    lessonPhase: row.lesson_phase ?? row.lessonPhase ?? null,
    arcadeUntil: row.arcade_until ?? row.arcadeUntil ?? null,
    poll: row.poll ?? null,
    goal: row.goal ?? null,
    followUntil: row.follow_until ?? row.followUntil ?? null,
    // Wanneer er voor het laatst een link is gedeeld of weggehaald. Staat altijd op de rij voor alle klassen.
    linksAt: globalRow?.links_at ?? globalRow?.linksAt ?? null,
    linksKan: Boolean(globalRow) && ('links_at' in globalRow || !('pause_message' in globalRow)),
    duelsOpen: row.duels_open ?? row.duelsOpen ?? true,
    // Kent de database stelling en klasdoel al? Zo niet (schema.sql nog niet bijgewerkt), dan verbergt het beheerpaneel ze.
    samen: 'poll' in row || !('pause_message' in row),
  };
}
