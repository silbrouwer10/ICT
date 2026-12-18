// Modus A: demo/offline. Alle data staat in localStorage van deze ene browser.
// Handig om lokaal te testen en te demonstreren: open de beheerpagina en de leerlingpagina
// in twee tabbladen, en pauze/geluidsslot werken live via het 'storage'-event.
// Niet bedoeld voor echt klasgebruik: elke browser heeft zijn eigen data.

import { store } from '../store.js';
import { mergeClassroomState } from '../sync-adapter.js';

const DB = 'demo-db';
const SESSION = 'demo-session';
const TEACHER = 'demo-teacher';
const DEMO_TEACHER_PASSWORD = 'demo'; // alleen voor modus A; in modus B logt de docent in via Supabase Auth

async function hashPin(pin) {
  const data = new TextEncoder().encode(`ictassen-demo:${pin}`);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const uid = () => crypto.randomUUID();

async function seed() {
  const classes = ['A1A', 'A1B+G1A', 'H1A', 'H1B'].map((code) => ({ id: uid(), code, name: code, status: 'active', schoolYear: '2026-2027' }));
  const demoNames = ['NeonVos', 'PixelUil', 'TurboLynx', 'GlitchPanda', 'SonarHaai', 'KomeetKat'];
  const students = [];
  for (const [i, pseudonym] of demoNames.entries()) {
    students.push({
      id: uid(), classId: classes[2].id, pseudonym, pinHash: await hashPin('123'),
      status: 'active', avatar: {}, xp: 0, badges: [], streakDays: 0, lastActive: null, failedLogins: 0, lockedUntil: 0, i,
    });
  }
  return {
    classes, students, progress: [], exitTickets: [],
    state: { global: { paused: false, pauseMessage: '', soundLocked: true, homeModeAllowed: false } },
  };
}

export async function createAdapter() {
  let db = store.get(DB);
  if (!db) { db = await seed(); store.set(DB, db); }
  const load = () => (db = store.get(DB) || db);
  const save = () => store.set(DB, db);

  const currentStudent = () => {
    load();
    const sid = store.get(SESSION);
    const s = db.students.find((x) => x.id === sid);
    const c = s && db.classes.find((x) => x.id === s.classId);
    return s && s.status === 'active' && c?.status === 'active' ? s : null;
  };
  const publicStudent = (s) => {
    const c = db.classes.find((x) => x.id === s.classId);
    return {
      id: s.id, pseudonym: s.pseudonym, classId: s.classId, classCode: c?.code,
      avatar: s.avatar, xp: s.xp, badges: s.badges, streakDays: s.streakDays,
      exitCount: db.exitTickets.filter((t) => t.studentId === s.id).length,
      progress: db.progress.filter((p) => p.studentId === s.id),
    };
  };
  const requireTeacher = () => { if (!store.get(TEACHER)) throw new Error('geen_docent'); };

  return {
    mode: 'local',

    // ---------------------------------------------------------------- leerling
    async publicClasses() {
      load();
      return db.classes.filter((c) => c.status === 'active').map((c) => c.code).sort();
    },
    async addBadges(badges) {
      const s = currentStudent();
      if (!s) throw new Error('sessie_ongeldig');
      s.badges = [...new Set([...s.badges, ...badges.filter((b) => /^[a-z0-9-]{2,40}$/.test(b))])];
      save();
      return s.badges;
    },
    async roster(classCode) {
      load();
      const c = db.classes.find((x) => x.code === classCode.toUpperCase() && x.status === 'active');
      return c ? db.students.filter((s) => s.classId === c.id && s.status === 'active').map((s) => s.pseudonym).sort() : [];
    },
    async login({ classCode, pseudonym, pin }) {
      load();
      const c = db.classes.find((x) => x.code === classCode.toUpperCase());
      if (!c || c.status !== 'active') return { ok: false, error: 'klas_niet_actief' };
      const s = db.students.find((x) => x.classId === c.id && x.pseudonym === pseudonym);
      if (!s) return { ok: false, error: 'onbekend' };
      if (s.status !== 'active') return { ok: false, error: 'geblokkeerd' };
      if (s.lockedUntil > Date.now()) return { ok: false, error: 'even_wachten' };
      if (s.pinHash !== (await hashPin(pin))) {
        s.failedLogins += 1;
        if (s.failedLogins >= 5) s.lockedUntil = Date.now() + 2 * 60 * 1000;
        save();
        return { ok: false, error: 'onjuiste_code' };
      }
      const today = new Date().toISOString().slice(0, 10);
      const yesterday = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
      s.streakDays = s.lastActive === yesterday ? s.streakDays + 1 : s.lastActive === today ? s.streakDays : 1;
      Object.assign(s, { failedLogins: 0, lockedUntil: 0, lastActive: today });
      save();
      store.set(SESSION, s.id);
      return { ok: true, student: publicStudent(s) };
    },
    async me() {
      const s = currentStudent();
      return s ? publicStudent(s) : null;
    },
    async logout() { store.remove(SESSION); },
    async saveProgress({ moduleId, level, score = 0, stars = 0, xp = 0, badges = [] }) {
      const s = currentStudent();
      if (!s) throw new Error('sessie_ongeldig');
      let p = db.progress.find((x) => x.studentId === s.id && x.moduleId === moduleId && x.level === level);
      if (!p) { p = { studentId: s.id, moduleId, level, bestScore: 0, stars: 0, attempts: 0, completedAt: null }; db.progress.push(p); }
      p.bestScore = Math.max(p.bestScore, score);
      p.stars = Math.max(p.stars, Math.min(3, stars));
      p.attempts += 1;
      if (stars > 0 && !p.completedAt) p.completedAt = new Date().toISOString();
      s.xp += Math.min(Math.max(0, xp), 250);
      s.badges = [...new Set([...s.badges, ...badges])];
      save();
      return { xp: s.xp, badges: s.badges };
    },
    async saveAvatar(avatar) {
      const s = currentStudent();
      if (!s) throw new Error('sessie_ongeldig');
      s.avatar = avatar; save();
    },
    async submitExitTicket({ lessonId, mood, learned = '', needs = '' }) {
      const s = currentStudent();
      if (!s) throw new Error('sessie_ongeldig');
      db.exitTickets = db.exitTickets.filter((t) => !(t.studentId === s.id && t.lessonId === lessonId));
      db.exitTickets.push({ id: uid(), studentId: s.id, classId: s.classId, lessonId, mood, learned: learned.slice(0, 200), needs: needs.slice(0, 200), createdAt: new Date().toISOString() });
      save();
    },

    // ---------------------------------------------------------------- live klasstatus
    async getClassroomState(classId) {
      load();
      return mergeClassroomState(db.state.global, classId ? db.state[classId] : null);
    },
    subscribeClassroomState(classId, cb) {
      return store.onExternalChange(DB, async () => cb(await this.getClassroomState(classId)));
    },

    // ---------------------------------------------------------------- docent
    async teacherLogin({ password }) {
      if (password !== DEMO_TEACHER_PASSWORD) return { ok: false, error: 'onjuist' };
      store.set(TEACHER, true);
      return { ok: true };
    },
    async teacherLogout() { store.remove(TEACHER); },
    async isTeacher() { return Boolean(store.get(TEACHER)); },
    async listClasses() { requireTeacher(); load(); return db.classes; },
    async createClass({ code, name, schoolYear }) {
      requireTeacher(); load();
      const c = { id: uid(), code: code.toUpperCase(), name: name || code, schoolYear, status: 'active' };
      db.classes.push(c); save(); return c;
    },
    async setClassStatus(classId, status) {
      requireTeacher(); load();
      const c = db.classes.find((x) => x.id === classId); if (c) { c.status = status; save(); }
    },
    async listStudents(classId) {
      requireTeacher(); load();
      return db.students.filter((s) => s.classId === classId).map(({ pinHash, ...rest }) => rest);
    },
    async addStudents(classId, rows) {
      requireTeacher(); load();
      let n = 0;
      for (const { pseudonym, pin } of rows) {
        const name = String(pseudonym || '').trim();
        if (!/^\d{3}$/.test(String(pin)) || name.length < 2 || db.students.some((s) => s.classId === classId && s.pseudonym === name)) continue;
        db.students.push({ id: uid(), classId, pseudonym: name, pinHash: await hashPin(pin), status: 'active', avatar: {}, xp: 0, badges: [], streakDays: 0, lastActive: null, failedLogins: 0, lockedUntil: 0 });
        n += 1;
      }
      save(); return n;
    },
    async setStudentStatus(studentId, status) {
      requireTeacher(); load();
      const s = db.students.find((x) => x.id === studentId); if (s) { s.status = status; save(); }
    },
    async resetPin(studentId, pin) {
      requireTeacher(); load();
      const s = db.students.find((x) => x.id === studentId);
      if (s && /^\d{3}$/.test(pin)) { s.pinHash = await hashPin(pin); s.failedLogins = 0; s.lockedUntil = 0; save(); }
    },
    async setClassroomState(classId, patch) {
      requireTeacher(); load();
      const key = classId || 'global';
      db.state[key] = { ...(db.state[key] || {}), ...patch, updatedAt: Date.now() };
      save();
    },
    async listExitTickets({ classId, lessonId } = {}) {
      requireTeacher(); load();
      return db.exitTickets.filter((t) => (!classId || t.classId === classId) && (!lessonId || t.lessonId === lessonId));
    },
    async exportAll() {
      requireTeacher(); load();
      return {
        classes: db.classes,
        students: db.students.map(({ pinHash, ...rest }) => rest),
        progress: db.progress,
        exitTickets: db.exitTickets,
      };
    },
  };
}
