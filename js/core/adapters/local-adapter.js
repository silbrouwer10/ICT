// Modus A: demo/offline. Alle data staat in localStorage van deze ene browser.
// Handig om lokaal te testen en te demonstreren: open de beheerpagina en de leerlingpagina
// in twee tabbladen, en pauze/geluidsslot werken live via het 'storage'-event.
// Niet bedoeld voor echt klasgebruik: elke browser heeft zijn eigen data.

import { store } from '../store.js';
import { mergeClassroomState, arcadeFreeNow } from '../sync-adapter.js';
import { LOOTBOX_PRIJS, ARCADE_PRIJS, rollLootbox, itemById, isUnlocked } from '../catalog.js';
import { levelInfo } from '../xp.js';

const DB = 'demo-db';
const SESSION = 'demo-session';
const TEACHER = 'demo-teacher';
const DEMO_TEACHER_PASSWORD = 'demo'; // alleen voor modus A; in modus B logt de docent in via Supabase Auth

const uid = () => crypto.randomUUID();
const DEMO_NAMES = ['NeonVos', 'PixelUil', 'TurboLynx', 'GlitchPanda', 'SonarHaai', 'KomeetKat'];

const newStudent = (classId, pseudonym, loginCode) => ({
  id: uid(), classId, pseudonym, loginCode, status: 'active', avatar: {}, xp: 0, coins: 0, inventory: [],
  badges: [], streakDays: 0, lastActive: null,
});

function seed() {
  const classes = ['A1A', 'A1B+G1A', 'H1A', 'H1B'].map((code) => ({ id: uid(), code, name: code, status: 'active', schoolYear: '2026-2027' }));
  // Demo-codes 101 t/m 106, zodat je ze makkelijk onthoudt bij het uitproberen.
  const students = DEMO_NAMES.map((n, i) => newStudent(classes[2].id, n, String(101 + i)));
  return {
    classes, students, progress: [], exitTickets: [], loginFailures: [],
    state: { global: { paused: false, pauseMessage: '', soundLocked: true, homeModeAllowed: false } },
  };
}

/** Demo-database van de eerste versie (met pins) omzetten naar codes, munten en inventaris. */
function migrate(db) {
  db.loginFailures ||= [];
  for (const s of db.students) {
    delete s.pinHash; delete s.failedLogins; delete s.lockedUntil; delete s.i;
    s.coins ??= 0;
    s.inventory ??= [];
    if (!s.loginCode) {
      const demo = DEMO_NAMES.indexOf(s.pseudonym);
      s.loginCode = demo >= 0 && !db.students.some((o) => o.loginCode === String(101 + demo)) ? String(101 + demo) : freeCode(db);
    }
  }
  return db;
}

function freeCode(db) {
  const used = new Set(db.students.filter((s) => s.status !== 'archived').map((s) => s.loginCode));
  if (used.size >= 900) throw new Error('geen_codes_meer');
  let c;
  do { c = String(100 + Math.floor(Math.random() * 900)); } while (used.has(c));
  return c;
}

export async function createAdapter() {
  let db = store.get(DB);
  db = db ? migrate(db) : seed();
  store.set(DB, db);
  const load = () => { db = store.get(DB) || db; db.lessonProgress ||= []; return db; };
  db.lessonProgress ||= [];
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
      avatar: s.avatar, xp: s.xp, coins: s.coins, inventory: s.inventory, badges: s.badges, streakDays: s.streakDays,
      exitCount: db.exitTickets.filter((t) => t.studentId === s.id).length,
      progress: db.progress.filter((p) => p.studentId === s.id),
      lessons: db.lessonProgress.filter((l) => l.studentId === s.id).map(({ lessonId, step, done }) => ({ lessonId, step, done })),
    };
  };
  const requireTeacher = () => { if (!store.get(TEACHER)) throw new Error('geen_docent'); };

  const sterrenVan = (classId) => {
    const wie = new Set(db.students.filter((s) => s.classId === classId && s.status === 'active').map((s) => s.id));
    return db.progress.filter((p) => wie.has(p.studentId)).reduce((n, p) => n + p.stars, 0);
  };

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
    async login({ code }) {
      load();
      const now = Date.now();
      db.loginFailures = db.loginFailures.filter((t) => t > now - 10 * 60 * 1000);
      if (db.loginFailures.length >= 40) return { ok: false, error: 'even_wachten' };
      const s = /^\d{3}$/.test(String(code).trim()) && db.students.find((x) => x.loginCode === String(code).trim() && x.status !== 'archived');
      if (!s) { db.loginFailures.push(now); save(); return { ok: false, error: 'onjuiste_code' }; }
      if (s.status !== 'active') return { ok: false, error: 'geblokkeerd' };
      if (db.classes.find((x) => x.id === s.classId)?.status !== 'active') return { ok: false, error: 'klas_niet_actief' };
      const today = new Date().toISOString().slice(0, 10);
      const yesterday = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
      s.streakDays = s.lastActive === yesterday ? s.streakDays + 1 : s.lastActive === today ? s.streakDays : 1;
      s.lastActive = today;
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
      const gain = Math.min(Math.max(0, xp), 250);
      s.xp += gain;
      s.coins += gain;
      s.badges = [...new Set([...s.badges, ...badges])];
      save();
      return { xp: s.xp, coins: s.coins, badges: s.badges };
    },
    async saveAvatar(avatar) {
      const s = currentStudent();
      if (!s) throw new Error('sessie_ongeldig');
      const owner = { level: levelInfo(s.xp).level, inventory: s.inventory };
      for (const [slot, id] of Object.entries(avatar || {})) {
        const item = itemById.get(id);
        if (!item || item.slot !== slot) throw new Error('avatar_ongeldig');
        if (!isUnlocked(item, owner)) throw new Error('item_niet_vrij');
      }
      s.avatar = avatar; save();
    },
    async openLootbox() {
      const s = currentStudent();
      if (!s) throw new Error('sessie_ongeldig');
      if (s.coins < LOOTBOX_PRIJS) return { error: 'te_weinig_munten', coins: s.coins };
      const res = rollLootbox(s.inventory);
      if (res.duplicate) { s.coins -= LOOTBOX_PRIJS / 2; save(); return { duplicate: true, refund: LOOTBOX_PRIJS / 2, coins: s.coins, inventory: s.inventory }; }
      s.coins -= LOOTBOX_PRIJS;
      s.inventory = [...s.inventory, res.item];
      save();
      return { ...res, coins: s.coins, inventory: s.inventory };
    },
    async submitExitTicket({ lessonId, mood, learned = '', needs = '' }) {
      const s = currentStudent();
      if (!s) throw new Error('sessie_ongeldig');
      const first = !db.exitTickets.some((t) => t.studentId === s.id && t.lessonId === lessonId);
      if (first) s.coins += 25; // bedankje voor de eerste keer per les
      db.exitTickets = db.exitTickets.filter((t) => !(t.studentId === s.id && t.lessonId === lessonId));
      db.exitTickets.push({ id: uid(), studentId: s.id, classId: s.classId, lessonId, mood, learned: learned.slice(0, 200), needs: needs.slice(0, 200), createdAt: new Date().toISOString() });
      save();
    },
    async arcadeRound() {
      const s = currentStudent();
      if (!s) throw new Error('sessie_ongeldig');
      if (arcadeFreeNow(mergeClassroomState(db.state.global, db.state[s.classId]))) return { free: true, coins: s.coins };
      if (s.coins < ARCADE_PRIJS) return { error: 'te_weinig_munten', coins: s.coins };
      s.coins -= ARCADE_PRIJS; save();
      return { free: false, coins: s.coins };
    },
    async vote({ pollId, value }) {
      const s = currentStudent();
      if (!s) throw new Error('sessie_ongeldig');
      if (mergeClassroomState(db.state.global, db.state[s.classId]).poll?.id !== pollId) return { error: 'stelling_dicht' };
      db.votes = (db.votes || []).filter((v) => !(v.pollId === pollId && v.studentId === s.id));
      db.votes.push({ pollId, studentId: s.id, classId: s.classId, waarde: Math.min(100, Math.max(0, Math.round(value))) });
      save();
      return { ok: true };
    },
    async classStars() {
      const s = currentStudent();
      if (!s) throw new Error('sessie_ongeldig');
      return sterrenVan(s.classId);
    },
    async saveLessonStep({ lessonId, step, done = [] }) {
      const s = currentStudent();
      if (!s) throw new Error('sessie_ongeldig');
      if (!/^les-\d{2}$/.test(lessonId)) throw new Error('onbekende_les');
      let row = db.lessonProgress.find((l) => l.studentId === s.id && l.lessonId === lessonId);
      if (!row) { row = { studentId: s.id, classId: s.classId, lessonId, step: 0, done: [] }; db.lessonProgress.push(row); }
      const before = row.done.length;
      row.done = [...new Set([...row.done, ...done.filter((d) => Number.isInteger(d) && d >= 0 && d <= 29)])].sort((a, b) => a - b);
      row.step = Math.min(Math.max(Number(step) || 0, 0), 29);
      row.updatedAt = new Date().toISOString();
      const gain = 10 * (row.done.length - before);
      s.xp += gain; s.coins += gain;
      save();
      return { xp: s.xp, coins: s.coins, done: row.done };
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
      return db.students.filter((s) => s.classId === classId);
    },
    async addStudents(classId, rows) {
      requireTeacher(); load();
      const added = [];
      for (const { pseudonym } of rows) {
        const name = String(pseudonym || '').trim();
        if (name.length < 2 || name.length > 24 || db.students.some((s) => s.classId === classId && s.pseudonym === name)) continue;
        const st = newStudent(classId, name, freeCode(db));
        db.students.push(st);
        added.push({ pseudonym: name, loginCode: st.loginCode });
      }
      save(); return added;
    },
    async setStudentStatus(studentId, status) {
      requireTeacher(); load();
      const s = db.students.find((x) => x.id === studentId);
      if (!s) return;
      // Terug uit het archief terwijl de code al door een ander gebruikt wordt: nieuwe code.
      if (status !== 'archived' && db.students.some((o) => o.id !== s.id && o.status !== 'archived' && o.loginCode === s.loginCode)) {
        s.loginCode = freeCode(db);
      }
      s.status = status; save();
    },
    async resetCode(studentId) {
      requireTeacher(); load();
      const s = db.students.find((x) => x.id === studentId);
      if (!s) return null;
      s.loginCode = freeCode(db); save();
      return s.loginCode;
    },
    async setClassroomState(classId, patch) {
      requireTeacher(); load();
      if (classId) db.state[classId] = { ...(db.state[classId] || db.state.global), ...patch };
      else for (const key of Object.keys(db.state)) db.state[key] = { ...db.state[key], ...patch };
      save();
    },
    async pollVotes(classId, pollId) {
      requireTeacher(); load();
      return (db.votes || []).filter((v) => v.pollId === pollId && (!classId || v.classId === classId)).map((v) => v.waarde);
    },
    async clearVotes(classId) { requireTeacher(); load(); db.votes = classId ? (db.votes || []).filter((v) => v.classId !== classId) : []; save(); },
    async classStarsFor(classId) { requireTeacher(); load(); return sterrenVan(classId); },
    async pausedClasses() {
      requireTeacher(); load();
      return db.classes.filter((c) => mergeClassroomState(db.state.global, db.state[c.id]).paused).map((c) => c.id);
    },
    async deleteStudent(studentId) {
      requireTeacher(); load();
      for (const k of ['progress', 'exitTickets', 'lessonProgress', 'votes']) db[k] = (db[k] || []).filter((r) => r.studentId !== studentId);
      db.students = db.students.filter((s) => s.id !== studentId); save();
    },
    async deleteClass(classId) {
      requireTeacher(); load();
      const weg = new Set(db.students.filter((s) => s.classId === classId).map((s) => s.id));
      for (const k of ['progress', 'exitTickets', 'lessonProgress', 'votes']) db[k] = (db[k] || []).filter((r) => !weg.has(r.studentId));
      db.students = db.students.filter((s) => s.classId !== classId);
      db.classes = db.classes.filter((c) => c.id !== classId);
      delete db.state[classId]; save();
    },
    async listExitTickets({ classId, lessonId } = {}) {
      requireTeacher(); load();
      return db.exitTickets.filter((t) => (!classId || t.classId === classId) && (!lessonId || t.lessonId === lessonId));
    },
    async exportAll() {
      requireTeacher(); load();
      return {
        classes: db.classes,
        students: db.students.map(({ loginCode, ...rest }) => rest),
        progress: db.progress,
        exitTickets: db.exitTickets,
        lessonProgress: db.lessonProgress,
      };
    },
  };
}
