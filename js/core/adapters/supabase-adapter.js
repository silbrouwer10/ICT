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
    auth: { persistSession: true, storageKey: 'ictassen:docent-auth' },
  });
  const token = () => store.get(TOKEN);
  const rpc = async (fn, args) => {
    const { data, error, status } = await sb.rpc(fn, args);
    if (error) {
      const err = new Error(error.message || 'netwerk');
      err.offline = !status || status >= 500 || status === 429; // geen antwoord of server druk: later opnieuw
      throw err;
    }
    return data;
  };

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
    async login({ code }) {
      try {
        const res = await rpc('student_login', { p_code: String(code) });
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
      return { ok: true };
    },
    async teacherLogout() { await sb.auth.signOut(); },
    async isTeacher() {
      const { data } = await sb.auth.getSession();
      if (!data.session) return false;
      const res = await sb.from('teachers').select('user_id').maybeSingle();
      return Boolean(res.data);
    },
    async listClasses() { return must(await sb.from('classes').select('*').order('code')); },
    async createClass({ code, name, schoolYear }) {
      return must(await sb.from('classes').insert({ code: code.toUpperCase(), name, school_year: schoolYear }).select().single());
    },
    async setClassStatus(classId, status) { must(await sb.from('classes').update({ status }).eq('id', classId)); },
    async listStudents(classId) {
      return must(await sb.from('students')
        .select('id, class_id, pseudonym, login_code, status, avatar, xp, coins, inventory, badges, streak_days, last_active')
        .eq('class_id', classId).order('pseudonym'));
    },
    async addStudents(classId, rows) {
      const res = await rpc('teacher_add_students', { p_class_id: classId, p_rows: rows.map((r) => ({ pseudonym: r.pseudonym })) });
      return (res || []).map((r) => ({ pseudonym: r.pseudonym, loginCode: r.login_code }));
    },
    async setStudentStatus(studentId, status) { must(await sb.from('students').update({ status }).eq('id', studentId)); },
    async deleteStudent(studentId) { must(await sb.from('students').delete().eq('id', studentId)); },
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
      const [{ id: _id, goal: _doel, ...globaal } = {}] = must(await sb.from('classroom_state').select('*').is('class_id', null));
      must(await sb.from('classroom_state').insert({ ...globaal, ...row, class_id: classId }));
    },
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
