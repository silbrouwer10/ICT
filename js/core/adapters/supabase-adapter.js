// Modus B: gratis Supabase-backend. Werkt samen met supabase/schema.sql.
//
// * Leerlingen hebben geen Supabase-account. Ze roepen alleen de student_*-functies aan met een
//   sessietoken dat in localStorage van hun eigen apparaat staat.
// * De docent logt in met Supabase Auth (e-mail + wachtwoord) en werkt via RLS direct op de tabellen.
// * Klasstatus komt binnen via Supabase Realtime; als dat wegvalt, pollt de adapter elke paar seconden.
// * Valt de wifi weg terwijl een leerling een spel of lesstap afrondt, dan gaat het resultaat in een
//   wachtrij op dit apparaat. Zodra er weer verbinding is, wordt het alsnog verstuurd.

import { store } from '../store.js';
import { mergeClassroomState } from '../sync-adapter.js';
import { createClient } from '../../vendor/supabase-js.js';

const TOKEN = 'session-token';
const WACHTRIJ = 'wachtrij';

const toStudent = (s) => s && ({
  id: s.id, pseudonym: s.pseudonym, classId: s.class_id, classCode: s.class_code,
  avatar: s.avatar, xp: s.xp, coins: s.coins ?? 0, inventory: s.inventory || [], badges: s.badges,
  streakDays: s.streak_days, exitCount: s.exit_count ?? 0,
  progress: (s.progress || []).map((p) => ({
    moduleId: p.module_id, level: p.level, bestScore: p.best_score, stars: p.stars, attempts: p.attempts, completedAt: p.completed_at,
  })),
  lessons: (s.lessons || []).map((l) => ({ lessonId: l.lesson_id, step: l.step, done: l.done || [] })),
});

export async function createAdapter(config) {
  const sb = createClient(config.supabase.url.replace(/\/(rest\/v1\/?)?$/, ''), config.supabase.anonKey, {
    // De docentsessie leeft alleen in dit tabblad. Tabblad dicht is uitgelogd, ook op een gedeelde computer.
    auth: { persistSession: true, storageKey: 'ictassen:docent-auth', storage: sessionStorage, detectSessionInUrl: false },
  });
  store.remove('docent-auth'); // van de vorige versie, die de sessie bleef bewaren
  let plaatjesAan = null;
  const token = () => store.get(TOKEN);
  const rpc = async (fn, args) => {
    const { data, error, status } = await sb.rpc(fn, args);
    if (error) {
      const err = new Error(error.message || 'netwerk');
      err.oud = error.code === 'PGRST202'; // functie bestaat nog niet: supabase/schema.sql is nog niet bijgewerkt
      err.code = error.code;
      err.offline = !status || status >= 500 || status === 429; // geen antwoord of server druk: later opnieuw
      throw err;
    }
    return data;
  };

  /** Staat supabase/feedback.sql nog niet (goed) in de database? Tabel of functie onbekend, of geen rechten. */
  const dicht = (e) => ['PGRST200', 'PGRST202', 'PGRST205', '42P01', '42501'].includes(e?.code);

  // ---------------------------------------------------------------- wachtrij bij slechte wifi
  let bezig = null;
  const wachtrij = () => store.get(WACHTRIJ, []);
  const verstuurWachtrij = () => {
    bezig ||= (async () => {
      while (wachtrij().length) {
        const [eerste] = wachtrij();
        try {
          await rpc(eerste.fn, eerste.args);
        } catch (e) {
          if (e.offline) return; // straks nog een keer
          // Sessie verlopen of ongeldige invoer: opnieuw proberen helpt niet.
          console.warn('[sync] niet opgeslagen:', e.message);
        }
        store.set(WACHTRIJ, wachtrij().slice(1));
      }
    })().finally(() => { bezig = null; });
    return bezig;
  };
  /** Stuurt op, of bewaart het voor later als er geen verbinding is. */
  const opslaan = async (fn, args) => {
    await verstuurWachtrij(); // volgorde bewaren
    try {
      if (wachtrij().length) throw Object.assign(new Error('netwerk'), { offline: true });
      return await rpc(fn, args);
    } catch (e) {
      if (!e.offline) throw e;
      store.set(WACHTRIJ, [...wachtrij(), { fn, args }].slice(-50));
      return { queued: true };
    }
  };
  addEventListener('online', verstuurWachtrij);
  setInterval(() => { if (wachtrij().length) verstuurWachtrij(); }, 10000);
  if (wachtrij().length) verstuurWachtrij();
  const must = ({ data, error }) => { if (error) throw new Error(error.message); return data; };

  /** Is er een tweede stap ingesteld, maar in deze sessie nog niet gezet? */
  async function tweedeStapNodig() {
    const { data } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
    return data?.nextLevel === 'aal2' && data.currentLevel !== 'aal2';
  }

  async function stateRows(classId) {
    const q = sb.from('classroom_state').select('*');
    const rows = must(await (classId ? q.or(`class_id.is.null,class_id.eq.${classId}`) : q.is('class_id', null)));
    return mergeClassroomState(rows.find((r) => r.class_id === null), rows.find((r) => r.class_id === classId));
  }

  return {
    mode: 'supabase',

    // ---------------------------------------------------------------- leerling
    async publicClasses() {
      const rows = await rpc('public_classes', {});
      return rows.map((r) => r.code);
    },
    async addBadges(badges) {
      return rpc('student_add_badges', { p_token: token(), p_badges: badges });
    },
    async loginConfig() {
      try { plaatjesAan = Boolean((await rpc('login_config', {})).plaatjes); } catch (e) { plaatjesAan = e.oud ? false : null; }
      return { plaatjes: plaatjesAan ?? true };
    },
    async login({ code, plaatjes }) {
      try {
        const res = await rpc('student_login', { p_code: String(code), ...(plaatjes && { p_symbols: plaatjes }) });
        if (res.error) return { ok: false, error: res.error };
        store.set(TOKEN, res.token);
        return { ok: true, student: toStudent(res.student) };
      } catch {
        return { ok: false, error: 'netwerk' };
      }
    },
    async me() {
      if (!token()) return null;
      if (wachtrij().length) await verstuurWachtrij(); // eerst wat er nog lag, dan klopt de stand
      try {
        return toStudent(await rpc('student_me', { p_token: token() }));
      } catch (e) {
        if (!String(e.message).includes('sessie_ongeldig')) throw e; // geen verbinding is iets anders dan uitgelogd
        store.remove(TOKEN);
        return null;
      }
    },
    async logout() {
      const t = token();
      await verstuurWachtrij();
      store.remove(TOKEN);
      if (t) await rpc('student_logout', { p_token: t }).catch(() => {});
    },
    async saveProgress({ moduleId, level, score = 0, stars = 0, xp = 0, badges = [] }) {
      return opslaan('student_save_progress', {
        p_token: token(), p_module: moduleId, p_level: level, p_score: score, p_stars: stars, p_xp_gain: xp, p_badges: badges,
      });
    },
    async myData() {
      const [data, feedback] = await Promise.all([rpc('student_my_data', { p_token: token() }), rpc('student_my_feedback', { p_token: token() }).catch((e) => { if (dicht(e)) return []; throw e; })]);
      return { ...data, feedback };
    },
    async sendFeedback({ soort, tekst, pagina, apparaat, docent = false }) {
      try {
        return await opslaan('send_feedback', { p_token: docent ? null : token() ?? null, p_soort: soort, p_tekst: tekst, p_pagina: pagina, p_apparaat: apparaat });
      } catch (e) { return { error: dicht(e) ? 'niet_beschikbaar' : 'mislukt' }; }
    },
    async saveAvatar(avatar) {
      await rpc('student_update_avatar', { p_token: token(), p_avatar: avatar });
    },
    async openLootbox() {
      return rpc('student_open_lootbox', { p_token: token() });
    },
    async submitExitTicket({ lessonId, mood, learned = '', needs = '' }) {
      await rpc('student_submit_exit_ticket', { p_token: token(), p_lesson: lessonId, p_mood: mood, p_learned: learned, p_needs: needs });
    },
    async arcadeRound() {
      return rpc('student_arcade_round', { p_token: token() });
    },
    async vote({ pollId, value }) { return rpc('student_vote', { p_token: token(), p_poll: pollId, p_waarde: Math.round(value) }); },
    async duelStart(spel) { try { return await rpc('student_duel_start', { p_token: token(), p_spel: spel }); } catch (e) { return { error: e.oud ? 'niet_beschikbaar' : 'netwerk' }; } },
    async duelState({ id, score = 0, klaar = false }) { return rpc('student_duel_state', { p_token: token(), p_id: id, p_score: score, p_klaar: klaar }); },
    async duelStop() { await rpc('student_duel_stop', { p_token: token() }).catch(() => {}); },
    async daily() { try { return await rpc('student_daily', { p_token: token() }); } catch { return null; } },
    async here({ plek, niveau = null, hulp = null }) { return rpc('student_here', { p_token: token(), p_plek: plek, p_niveau: niveau, p_hulp: hulp }); },
    async myLinks() { return rpc('student_links', { p_token: token() }); },
    async classStars() { return rpc('student_class_stars', { p_token: token() }); },
    async saveLessonStep({ lessonId, step, done = [] }) {
      return opslaan('student_lesson_step', { p_token: token(), p_lesson: lessonId, p_step: step, p_done: done });
    },

    // ---------------------------------------------------------------- live klasstatus
    getClassroomState: stateRows,
    subscribeClassroomState(classId, cb) {
      let gestopt = false; let straks = null; let poll = null; let nr = 0;
      const push = async () => {
        const mijn = ++nr;
        const s = await stateRows(classId).catch(() => null);
        if (s && !gestopt && mijn === nr) cb(s); // een traag, ouder antwoord telt niet meer
      };
      const plan = (live) => { clearInterval(poll); poll = setInterval(push, live ? config.pollBackupMs : config.pollIntervalMs); };
      plan(false);
      const channel = sb.channel(`classroom-${classId || 'global'}-${Math.random().toString(36).slice(2, 8)}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'classroom_state' }, (e) => {
          const van = (e.new?.class_id ?? e.old?.class_id) || null;
          if (classId && van && van !== classId) return; // wijziging voor een andere klas
          clearTimeout(straks); straks = setTimeout(push, 60);
        })
        .subscribe((status) => { if (gestopt) return; plan(status === 'SUBSCRIBED'); if (status === 'SUBSCRIBED') push(); });
      // Laptop weer open of tabblad weer in beeld: meteen de laatste stand ophalen.
      const terug = () => { if (!document.hidden) push(); };
      document.addEventListener('visibilitychange', terug);
      addEventListener('online', terug);
      return () => {
        gestopt = true; clearInterval(poll); clearTimeout(straks);
        document.removeEventListener('visibilitychange', terug); removeEventListener('online', terug);
        sb.removeChannel(channel);
      };
    },

    // ---------------------------------------------------------------- docent
    async teacherLogin({ email, password }) {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) {
        const code = error.code || '';
        return { ok: false, error: code === 'email_provider_disabled' ? 'inloggen_uit' : code === 'invalid_credentials' ? 'onjuist' : error.status === 429 ? 'even_wachten' : code ? 'onjuist' : 'netwerk' };
      }
      const { data } = await sb.from('teachers').select('user_id').maybeSingle();
      if (!data) { await sb.auth.signOut(); return { ok: false, error: 'geen_docent' }; }
      if (await tweedeStapNodig()) return { ok: false, error: 'tweede_stap' };
      this.log('login');
      return { ok: true };
    },
    async teacherVerify(code) {
      const { data } = await sb.auth.mfa.listFactors();
      const factor = data?.totp?.[0];
      if (!factor) return { ok: false, error: 'onjuist' };
      const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: factor.id, code });
      if (error) return { ok: false, error: error.status === 429 ? 'even_wachten' : error.status ? 'code_onjuist' : 'netwerk' };
      this.log('login');
      return { ok: true };
    },
    async teacherLogout() { await sb.auth.signOut({ scope: 'local' }); },
    async isTeacher() {
      const { data } = await sb.auth.getSession();
      if (!data.session || await tweedeStapNodig()) return false;
      const res = await sb.from('teachers').select('user_id').maybeSingle();
      return Boolean(res.data);
    },

    // ---------------------------------------------------------------- docent: beveiliging
    async mfaStatus() { const { data } = await sb.auth.mfa.listFactors(); return { aan: Boolean(data?.totp?.length), factorId: data?.totp?.[0]?.id || null }; },
    async mfaStart() {
      // Een eerdere poging die niet is afgemaakt, zit anders in de weg.
      const { data: lijst } = await sb.auth.mfa.listFactors();
      for (const x of (lijst?.all || []).filter((y) => y.status !== 'verified')) await sb.auth.mfa.unenroll({ factorId: x.id });
      const d = must(await sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: `ICTassen ${Date.now()}`, issuer: 'ICTassen' }));
      return { factorId: d.id, qr: d.totp.qr_code, geheim: d.totp.secret };
    },
    async mfaConfirm(factorId, code) {
      const { error } = await sb.auth.mfa.challengeAndVerify({ factorId, code });
      if (!error) this.log('mfa_aan');
      return { ok: !error };
    },
    async mfaStop() {
      const { factorId } = await this.mfaStatus();
      await rpc('teacher_log', { p_event: 'mfa_uit' }).catch(() => {});
      must(await sb.auth.mfa.unenroll({ factorId }));
      await sb.auth.refreshSession();
    },
    async changePassword(password) {
      const { error } = await sb.auth.updateUser({ password });
      return error ? { ok: false, error: error.code === 'same_password' ? 'Dit is je huidige wachtwoord. Kies een nieuw.' : error.code === 'weak_password' ? 'Dit wachtwoord is te makkelijk te raden.' : 'Wijzigen lukte niet. Log uit, log opnieuw in en probeer het nog een keer.' } : { ok: true };
    },
    async securityStatus() {
      try {
        const s = await rpc('teacher_security_status', {});
        return { plaatjes: s.require_symbols, foutenUur: s.fouten_uur, sessies: s.sessies, gearchiveerd: s.gearchiveerd };
      } catch (e) { if (e.oud) return null; throw e; }
    },
    async setPlaatjes(aan) { must(await sb.from('platform_settings').update({ require_symbols: aan, updated_at: new Date().toISOString() }).eq('id', true)); },
    async auditLog() { return must(await sb.from('audit_log').select('at, action, detail').order('at', { ascending: false }).limit(60)); },
    async logoutStudents(classId) { return rpc('teacher_logout_students', { p_class_id: classId || null }); },
    async clearWaits() { return rpc('teacher_clear_waits', {}); },
    log(event) { return rpc('teacher_log', { p_event: event }).catch(() => {}); },
    async listClasses() { return must(await sb.from('classes').select('*').order('code')); },
    async createClass({ code, name, schoolYear }) {
      return must(await sb.from('classes').insert({ code: code.toUpperCase(), name, school_year: schoolYear }).select().single());
    },
    async setClassStatus(classId, status) { must(await sb.from('classes').update({ status }).eq('id', classId)); },
    async listStudents(classId) {
      return must(await sb.from('students')
        .select('*')
        .eq('class_id', classId).order('pseudonym'));
    },
    async addStudents(classId, rows) {
      const res = await rpc('teacher_add_students', { p_class_id: classId, p_rows: rows.map((r) => ({ pseudonym: r.pseudonym })) });
      return (res || []).map((r) => ({ pseudonym: r.pseudonym, loginCode: r.login_code, loginSymbols: r.login_symbols }));
    },
    async setStudentStatus(studentId, status) { must(await sb.from('students').update({ status }).eq('id', studentId)); },
    async deleteStudent(studentId) { must(await sb.from('students').delete().eq('id', studentId)); },
    async deleteStudents(ids) { for (let i = 0; i < ids.length; i += 50) must(await sb.from('students').delete().in('id', ids.slice(i, i + 50))); },
    async updateClass(classId, { schoolYear }) { must(await sb.from('classes').update({ school_year: schoolYear }).eq('id', classId)); },
    async moveStudents({ ids, classId, nieuweCodes = true, wisTickets = true, wisLessen = false }) {
      const res = await rpc('teacher_move_students', { p_ids: ids, p_class_id: classId, p_nieuwe_codes: nieuweCodes, p_wis_tickets: wisTickets, p_wis_lessen: wisLessen });
      return res.map((r) => ({ pseudonym: r.pseudonym, loginCode: r.login_code, loginSymbols: r.login_symbols }));
    },
    async follow(classId, minuten) { return rpc('teacher_follow', { p_class_id: classId, p_minutes: minuten }); },
    async live(classId, lessonId) { return rpc('teacher_live', { p_class_id: classId, p_lesson: lessonId || null }); },
    async handDown(studentId) { await rpc('teacher_hand_down', { p_student_id: studentId }); },
    async deleteClass(classId) { must(await sb.from('classes').delete().eq('id', classId)); },
    async resetCode(studentId) { return rpc('teacher_reset_code', { p_student_id: studentId }); },
    async setClassroomState(classId, patch) {
      const row = {
        ...(patch.paused !== undefined && { paused: patch.paused }),
        ...(patch.pauseMessage !== undefined && { pause_message: patch.pauseMessage }),
        ...(patch.soundLocked !== undefined && { sound_locked: patch.soundLocked }),
        ...(patch.homeModeAllowed !== undefined && { home_mode_allowed: patch.homeModeAllowed }),
        ...(patch.activeLesson !== undefined && { active_lesson: patch.activeLesson }),
        ...(patch.lessonPhase !== undefined && { lesson_phase: patch.lessonPhase }),
        ...(patch.arcadeUntil !== undefined && { arcade_until: patch.arcadeUntil }),
        ...(patch.poll !== undefined && { poll: patch.poll }),
        ...(patch.duelsOpen !== undefined && { duels_open: patch.duelsOpen }),
        ...(patch.goal !== undefined && { goal: patch.goal }),
        updated_at: new Date().toISOString(),
      };
      if (!classId) { // alle klassen: ook de klassen met een eigen stand
        const geraakt = must(await sb.from('classroom_state').update(row).gt('id', 0).select('class_id'));
        if (!geraakt.some((r) => r.class_id === null)) must(await sb.from('classroom_state').insert({ class_id: null, ...row }));
        return;
      }
      const eigen = must(await sb.from('classroom_state').update(row).eq('class_id', classId).select('id'));
      if (eigen.length) return;
      // Eerste keer iets voor deze klas: begin met wat er nu voor alle klassen geldt.
      const [{ id: _id, goal: _doel, follow_until: _volg, ...globaal } = {}] = must(await sb.from('classroom_state').select('*').is('class_id', null));
      must(await sb.from('classroom_state').insert({ ...globaal, ...row, class_id: classId }));
    },
    async listLinks() {
      const rows = must(await sb.from('shared_links').select('*').order('created_at', { ascending: false }).limit(200));
      return rows.map((r) => ({ id: r.id, classId: r.class_id, url: r.url, titel: r.titel, tot: r.tot, at: r.created_at }));
    },
    async shareLink({ classId = null, url, titel, tot = null }) {
      const { id } = must(await sb.from('shared_links').insert({ class_id: classId, url, titel, tot }).select('id').single());
      // Dezelfde link stond er al voor deze klas? De nieuwe komt ervoor in de plaats.
      const q = sb.from('shared_links').delete().eq('url', url).neq('id', id);
      must(await (classId ? q.eq('class_id', classId) : q.is('class_id', null)));
    },
    async endLink(id) { must(await sb.from('shared_links').update({ tot: new Date().toISOString() }).eq('id', id)); },
    async deleteLinks(ids) { must(await sb.from('shared_links').delete().in('id', ids)); },
    async pollVotes(classId, pollId) {
      let q = sb.from('poll_votes').select('waarde').eq('poll_id', pollId);
      if (classId) q = q.eq('class_id', classId);
      return must(await q).map((r) => r.waarde);
    },
    async clearVotes(classId) {
      const q = sb.from('poll_votes').delete();
      must(await (classId ? q.eq('class_id', classId) : q.gte('waarde', 0)));
    },
    async classStarsFor(classId) { return rpc('teacher_class_stars', { p_class_id: classId }); },
    async pausedClasses() {
      const [rows, klassen] = await Promise.all([sb.from('classroom_state').select('class_id, paused'), sb.from('classes').select('id')]);
      const stand = new Map(must(rows).map((r) => [r.class_id, r.paused]));
      return must(klassen).filter((c) => stand.get(c.id) ?? stand.get(null)).map((c) => c.id);
    },
    async listExitTickets({ classId, lessonId } = {}) {
      let q = sb.from('exit_tickets').select('id, lesson_id, mood, learned, needs, created_at, class_id, students(pseudonym)').order('created_at', { ascending: false });
      if (classId) q = q.eq('class_id', classId);
      if (lessonId) q = q.eq('lesson_id', lessonId);
      return must(await q);
    },
    async listFeedback() {
      const { data, error } = await sb.from('feedback').select('id, bron, soort, tekst, pagina, apparaat, klaar, created_at, students(pseudonym, classes(code))').order('created_at', { ascending: false }).limit(1000);
      if (error) { if (dicht(error)) return null; throw new Error(error.message); }
      const grens = Date.now() - 365 * 864e5; // ouder dan een jaar: wordt gewist bij de volgende inzending
      return data.filter((r) => new Date(r.created_at) > grens).map(({ students: s, created_at: createdAt, ...r }) => ({ ...r, createdAt, pseudonym: s?.pseudonym || null, classCode: s?.classes?.code || null }));
    },
    async countFeedback() {
      const { count, error } = await sb.from('feedback').select('id', { count: 'exact', head: true }).eq('klaar', false);
      return error ? 0 : count || 0;
    },
    async setFeedbackDone(id, klaar) { must(await sb.from('feedback').update({ klaar }).eq('id', id)); },
    async deleteFeedback(id) { must(await sb.from('feedback').delete().eq('id', id)); },
    async exportAll() {
      // Supabase geeft maximaal 1000 rijen per keer. Met vier klassen zit je daar zo overheen.
      const alles = async (tabel, kolommen, ...volgorde) => {
        const uit = [];
        for (let van = 0; ; van += 1000) {
          let q = sb.from(tabel).select(kolommen);
          for (const k of volgorde) q = q.order(k);
          const deel = must(await q.range(van, van + 999));
          uit.push(...deel);
          if (deel.length < 1000) return uit;
        }
      };
      const [classes, students, progress, exitTickets, lessonProgress] = await Promise.all([
        alles('classes', '*', 'code'),
        alles('students', 'id, class_id, pseudonym, status, avatar, xp, coins, inventory, badges, streak_days, last_active, created_at', 'id'),
        alles('progress', '*', 'student_id', 'module_id', 'level'),
        alles('exit_tickets', '*', 'id'),
        alles('lesson_progress', '*', 'student_id', 'lesson_id'),
      ]);
      return { classes, students, progress, exitTickets, lessonProgress };
    },
  };
}
