// Modus B: gratis Supabase-backend. Werkt samen met supabase/schema.sql.
//
// * Leerlingen hebben geen Supabase-account. Ze roepen alleen de student_*-functies aan met een
//   sessietoken dat in localStorage van hun eigen apparaat staat.
// * De docent logt in met Supabase Auth (e-mail + wachtwoord) en werkt via RLS direct op de tabellen.
// * Klasstatus komt binnen via Supabase Realtime; als dat wegvalt, pollt de adapter elke paar seconden.

import { store } from '../store.js';
import { mergeClassroomState } from '../sync-adapter.js';

const SUPABASE_ESM = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
const TOKEN = 'session-token';

const toStudent = (s) => s && ({
  id: s.id, pseudonym: s.pseudonym, classId: s.class_id, classCode: s.class_code,
  avatar: s.avatar, xp: s.xp, coins: s.coins ?? 0, inventory: s.inventory || [], badges: s.badges,
  streakDays: s.streak_days, exitCount: s.exit_count ?? 0,
  progress: (s.progress || []).map((p) => ({
    moduleId: p.module_id, level: p.level, bestScore: p.best_score, stars: p.stars, attempts: p.attempts, completedAt: p.completed_at,
  })),
  lessons: (s.lessons || []).map((l) => ({ lessonId: l.lesson_id, step: l.step, done: l.done || [], help: Boolean(l.help) })),
});

export async function createAdapter(config) {
  const { createClient } = await import(SUPABASE_ESM);
  const sb = createClient(config.supabase.url, config.supabase.anonKey, {
    auth: { persistSession: true, storageKey: 'ictassen:docent-auth' },
  });
  const token = () => store.get(TOKEN);
  const rpc = async (fn, args) => {
    const { data, error } = await sb.rpc(fn, args);
    if (error) throw new Error(error.message || 'netwerk');
    return data;
  };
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
      try {
        return toStudent(await rpc('student_me', { p_token: token() }));
      } catch (e) {
        if (String(e.message).includes('sessie_ongeldig')) store.remove(TOKEN);
        return null;
      }
    },
    async logout() {
      const t = token();
      store.remove(TOKEN);
      if (t) await rpc('student_logout', { p_token: t }).catch(() => {});
    },
    async saveProgress({ moduleId, level, score = 0, stars = 0, xp = 0, badges = [] }) {
      return rpc('student_save_progress', {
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
    async saveLessonStep({ lessonId, step, done = [], help }) {
      return rpc('student_lesson_step', { p_token: token(), p_lesson: lessonId, p_step: step, p_done: done, p_help: help ?? null });
    },

    // ---------------------------------------------------------------- live klasstatus
    getClassroomState: stateRows,
    subscribeClassroomState(classId, cb) {
      const push = async () => { const s = await stateRows(classId).catch(() => null); if (s) cb(s); };
      const channel = sb.channel(`classroom-${classId || 'global'}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'classroom_state' }, push)
        .subscribe();
      const poll = setInterval(push, config.pollIntervalMs);
      return () => { clearInterval(poll); sb.removeChannel(channel); };
    },

    // ---------------------------------------------------------------- docent
    async teacherLogin({ email, password }) {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) return { ok: false, error: 'onjuist' };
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
    async resetCode(studentId) { return rpc('teacher_reset_code', { p_student_id: studentId }); },
    async setClassroomState(classId, patch) {
      const row = {
        ...(patch.paused !== undefined && { paused: patch.paused }),
        ...(patch.pauseMessage !== undefined && { pause_message: patch.pauseMessage }),
        ...(patch.soundLocked !== undefined && { sound_locked: patch.soundLocked }),
        ...(patch.homeModeAllowed !== undefined && { home_mode_allowed: patch.homeModeAllowed }),
        ...(patch.activeLesson !== undefined && { active_lesson: patch.activeLesson }),
        ...(patch.lessonPhase !== undefined && { lesson_phase: patch.lessonPhase }),
        updated_at: new Date().toISOString(),
      };
      const q = sb.from('classroom_state');
      const existing = must(await (classId ? q.select('id').eq('class_id', classId) : q.select('id').is('class_id', null)));
      if (existing.length) must(await sb.from('classroom_state').update(row).eq('id', existing[0].id));
      else must(await sb.from('classroom_state').insert({ class_id: classId, ...row }));
    },
    async listExitTickets({ classId, lessonId } = {}) {
      let q = sb.from('exit_tickets').select('id, lesson_id, mood, learned, needs, created_at, class_id, students(pseudonym)').order('created_at', { ascending: false });
      if (classId) q = q.eq('class_id', classId);
      if (lessonId) q = q.eq('lesson_id', lessonId);
      return must(await q);
    },
    async listLessonProgress({ classId, lessonId }) {
      const rows = must(await sb.from('lesson_progress').select('student_id, step, done, help_at, updated_at').eq('class_id', classId).eq('lesson_id', lessonId));
      return rows.map((r) => ({ studentId: r.student_id, step: r.step, done: r.done || [], helpAt: r.help_at, updatedAt: r.updated_at }));
    },
    async clearHelp(studentId, lessonId) {
      must(await sb.from('lesson_progress').update({ help_at: null }).eq('student_id', studentId).eq('lesson_id', lessonId));
    },
    subscribeLessonProgress(classId, cb) {
      const channel = sb.channel(`lesprog-${classId}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'lesson_progress', filter: `class_id=eq.${classId}` }, () => cb())
        .subscribe();
      const poll = setInterval(cb, Math.max(config.pollIntervalMs, 5000));
      return () => { clearInterval(poll); sb.removeChannel(channel); };
    },
    async exportAll() {
      const [classes, students, progress, exitTickets, lessonProgress] = await Promise.all([
        sb.from('classes').select('*'),
        sb.from('students').select('id, class_id, pseudonym, status, avatar, xp, coins, inventory, badges, streak_days, last_active, created_at'),
        sb.from('progress').select('*'),
        sb.from('exit_tickets').select('*'),
        sb.from('lesson_progress').select('*'),
      ]);
      return { classes: must(classes), students: must(students), progress: must(progress), exitTickets: must(exitTickets), lessonProgress: must(lessonProgress) };
    },
  };
}
