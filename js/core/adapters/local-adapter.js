// Modus A: demo/offline. Alle data staat in localStorage van deze ene browser.
// Handig om lokaal te testen en te demonstreren: open de beheerpagina en de leerlingpagina
// in twee tabbladen, en pauze/geluidsslot werken live via het 'storage'-event.
// Niet bedoeld voor echt klasgebruik: elke browser heeft zijn eigen data.

import { store } from '../store.js';
import { mergeClassroomState, arcadeFreeNow } from '../sync-adapter.js';
import { LOOTBOX_PRIJS, ARCADE_PRIJS, rollLootbox, itemById, isUnlocked } from '../catalog.js';
import { levelInfo } from '../xp.js';
import { nieuwPaar } from '../plaatjes.js';
import { missiesVan } from '../../data/dagmissies.js';

const DB = 'demo-db';
const SESSION = 'demo-session';
const TEACHER = 'demo-teacher';
const DEMO_TEACHER_PASSWORD = 'demo'; // alleen voor modus A; in modus B logt de docent in via Supabase Auth

const uid = () => crypto.randomUUID();
const DEMO_NAMES = ['NeonVos', 'PixelUil', 'TurboLynx', 'GlitchPanda', 'SonarHaai', 'KomeetKat'];

const newStudent = (classId, pseudonym, loginCode, loginSymbols = nieuwPaar()) => ({
  id: uid(), classId, pseudonym, loginCode, loginSymbols, status: 'active', avatar: {}, xp: 0, coins: 0, inventory: [],
  badges: [], streakDays: 0, lastActive: null,
});

function seed() {
  const classes = ['A1A', 'A1B+G1A', 'H1A', 'H1B'].map((code) => ({ id: uid(), code, name: code, status: 'active', schoolYear: '2026-2027' }));
  // Demo-codes 101 t/m 106, zodat je ze makkelijk onthoudt bij het uitproberen.
  const students = DEMO_NAMES.map((n, i) => newStudent(classes[2].id, n, String(101 + i), 'kat-raket'));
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
    s.loginSymbols ||= DEMO_NAMES.includes(s.pseudonym) ? 'kat-raket' : nieuwPaar();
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

  const linksGewijzigd = () => { db.state.global.linksAt = new Date().toISOString(); save(); };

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
    async loginConfig() { load(); return { plaatjes: db.plaatjes !== false }; },
    async login({ code, plaatjes }) {
      load();
      const now = Date.now();
      db.loginFailures = db.loginFailures.filter((t) => t > now - 10 * 60 * 1000);
      if (db.loginFailures.length >= 40) return { ok: false, error: 'even_wachten' };
      const s = /^\d{3}$/.test(String(code).trim()) && db.students.find((x) => x.loginCode === String(code).trim() && x.status !== 'archived' && (db.plaatjes === false || x.loginSymbols === plaatjes));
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
      p.updatedAt = new Date().toISOString();
      if (stars > 0 && !p.completedAt) p.completedAt = new Date().toISOString();
      const gain = Math.min(Math.max(0, xp), 250);
      s.xp += gain;
      s.coins += gain;
      s.badges = [...new Set([...s.badges, ...badges])];
      save();
      return { xp: s.xp, coins: s.coins, badges: s.badges };
    },
    async myData() {
      const s = currentStudent();
      if (!s) throw new Error('sessie_ongeldig');
      const p = publicStudent(s);
      return { schuilnaam: s.pseudonym, klas: p.classCode, laatst_actief: s.lastActive, dagen_op_rij: s.streakDays, xp: s.xp, munten: s.coins, badges: s.badges, figuur: s.avatar, items: s.inventory,
        spellen: p.progress.map((x) => ({ id: x.moduleId, niveau: x.level, beste_score: x.bestScore, sterren: x.stars, pogingen: x.attempts })),
        lessen: p.lessons.map((l) => ({ les: l.lessonId, stappen_klaar: l.done.length })),
        exit_tickets: db.exitTickets.filter((t) => t.studentId === s.id).map((t) => ({ les: t.lessonId, gevoel: t.mood, geleerd: t.learned, vraag: t.needs, ingeleverd: t.createdAt })),
        feedback: (db.feedback || []).filter((x) => x.studentId === s.id).map((x) => ({ soort: x.soort, tekst: x.tekst, pagina: x.pagina, apparaat: x.apparaat, verstuurd: x.createdAt })),
        ingelogde_apparaten: 1 };
    },
    async sendFeedback({ soort, tekst, pagina, apparaat, docent = false }) {
      const s = docent ? null : currentStudent(); load(); db.feedback ||= [];
      const schoon = String(tekst || '').replace(/[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+/g, '[e-mail weggehaald]').replace(/(\+|\b0)[\s().-]{0,2}\d([\s().-]{0,2}\d){7,13}/g, '[nummer weggehaald]').trim().slice(0, 500);
      if (schoon.length < 3) return { error: 'te_kort' };
      if (s && db.feedback.filter((x) => x.studentId === s.id && Date.now() - new Date(x.createdAt) < 864e5).length >= 10) return { error: 'te_veel' };
      db.feedback.push({ id: uid(), studentId: s?.id || null, bron: s ? 'leerling' : docent ? 'docent' : 'bezoeker', soort, tekst: schoon, pagina, apparaat, klaar: false, createdAt: new Date().toISOString() });
      save(); return { ok: true };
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
    // Duels hebben twee ingelogde leerlingen nodig. In één browser kan dat niet: daar speel je tegen de computer.
    async duelStart() { return { error: 'niet_beschikbaar' }; },
    async duelState() { return { error: 'duel_weg' }; },
    async duelStop() {},
    async daily() {
      const s = currentStudent();
      if (!s) return null;
      const vandaag = new Date().toISOString().slice(0, 10); const isNu = (t) => String(t || '').slice(0, 10) === vandaag;
      const p = db.progress.filter((x) => x.studentId === s.id); const nu = p.filter((x) => isNu(x.updatedAt)); const af = p.filter((x) => isNu(x.completedAt));
      const tel = {
        spellen: new Set(nu.filter((x) => !/^(missie|maak|film|duel)-/.test(x.moduleId)).map((x) => x.moduleId)).size, nieuw: af.length, sterren: af.reduce((n, x) => n + x.stars, 0),
        eindeloos: nu.filter((x) => x.level === 'eindeloos' && x.moduleId !== 'duel-oefen').length,
        ontdek: nu.filter((x) => /^(missie|maak|film)-/.test(x.moduleId)).length, pro: nu.filter((x) => x.stars > 0 && ['pro', 'master'].includes(x.level)).length,
        duel: nu.filter((x) => x.moduleId === 'duel-oefen').length, toren: nu.filter((x) => x.moduleId === 'datatoren').length,
      };
      if (s.dailyDay !== vandaag) { s.dailyDay = vandaag; s.dailyDone = []; }
      let verdiend = 0;
      const missies = missiesVan(vandaag).map((id) => {
        const doel = Number(id.at(-1)); const n = Math.min(doel, tel[id.slice(0, -1)]);
        if (n >= doel && !s.dailyDone.includes(id)) { s.dailyDone.push(id); verdiend += 25 + (s.dailyDone.length === 3 ? 40 : 0); }
        return { id, n, doel, klaar: s.dailyDone.includes(id) };
      });
      s.xp += verdiend; s.coins += verdiend; save();
      return { missies, verdiend, xp: s.xp, coins: s.coins };
    },
    async here({ plek, niveau = null, hulp = null }) {
      const s = currentStudent();
      if (!s) throw new Error('sessie_ongeldig');
      db.now ||= {};
      if (!(new Date(db.state[s.classId]?.followUntil || 0) > new Date())) { delete db.now[s.id]; return { volgt: false }; }
      const was = db.now[s.id]; const t = new Date().toISOString();
      db.now[s.id] = { plek, niveau, hulp: hulp ?? was?.hulp ?? false, sinds: was && was.plek === plek && was.niveau === niveau ? was.sinds : t, gezien: t };
      save();
      return { volgt: true, hulp: db.now[s.id].hulp };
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

    async myLinks() {
      const s = currentStudent(); if (!s) throw new Error('sessie_ongeldig');
      return (db.links || []).filter((l) => (!l.classId || l.classId === s.classId) && (!l.tot || new Date(l.tot) > Date.now())).map(({ id, url, titel, tot }) => ({ id, url, titel, tot }));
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
    async teacherVerify() { return { ok: true }; },
    // Beveiliging: in de oefenmodus is er geen echt account. Alleen de plaatjes en het logboek werken.
    async mfaStatus() { return { aan: false, demo: true }; },
    async securityStatus() { requireTeacher(); load(); return { plaatjes: db.plaatjes !== false, foutenUur: db.loginFailures.length, sessies: store.get(SESSION) ? 1 : 0, gearchiveerd: db.classes.filter((c) => c.status === 'archived').length }; },
    async setPlaatjes(aan) { requireTeacher(); load(); db.plaatjes = Boolean(aan); save(); this.log(`Geheime plaatjes ${aan ? 'aangezet' : 'uitgezet'}`); },
    async auditLog() { requireTeacher(); load(); return db.log || []; },
    async logoutStudents() { requireTeacher(); store.remove(SESSION); this.log('Leerlingen uitgelogd'); return 1; },
    async clearWaits() { requireTeacher(); load(); db.loginFailures = []; save(); return 0; },
    log(event) { load(); db.log = [{ at: new Date().toISOString(), action: { login: 'Ingelogd in beheer', export: 'Gegevens geëxporteerd', codes: 'Codes gedownload of geprint' }[event] || event }, ...(db.log || [])].slice(0, 60); save(); },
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
        added.push({ pseudonym: name, loginCode: st.loginCode, loginSymbols: st.loginSymbols });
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
      s.loginCode = freeCode(db); s.loginSymbols = nieuwPaar(); save();
      return s.loginCode;
    },
    async setClassroomState(classId, patch) {
      requireTeacher(); load();
      if (classId) db.state[classId] = { ...(db.state[classId] || db.state.global), ...patch };
      else for (const key of Object.keys(db.state)) db.state[key] = { ...db.state[key], ...patch };
      save();
    },
    async listLinks() { requireTeacher(); load(); return db.links || []; },
    async shareLink({ classId = null, url, titel, tot = null }) {
      requireTeacher(); load();
      db.links = [{ id: uid(), classId, url, titel, tot, at: new Date().toISOString() }, ...(db.links || []).filter((l) => l.url !== url || l.classId !== classId)];
      linksGewijzigd();
    },
    async endLink(id) { requireTeacher(); load(); const l = (db.links || []).find((x) => x.id === id); if (l) { l.tot = new Date().toISOString(); linksGewijzigd(); } },
    async deleteLinks(ids) { requireTeacher(); load(); db.links = (db.links || []).filter((l) => !ids.includes(l.id)); linksGewijzigd(); },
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
      for (const k of ['progress', 'exitTickets', 'lessonProgress', 'votes', 'feedback']) db[k] = (db[k] || []).filter((r) => r.studentId !== studentId);
      db.students = db.students.filter((s) => s.id !== studentId); save();
    },
    async deleteStudents(ids) { for (const id of ids) await this.deleteStudent(id); this.log(`Leerlingen verwijderd: ${ids.length}`); },
    async updateClass(classId, { schoolYear }) { requireTeacher(); load(); const c = db.classes.find((x) => x.id === classId); if (c) { c.schoolYear = schoolYear; save(); } },
    async moveStudents({ ids, classId, nieuweCodes = true, wisTickets = true, wisLessen = false }) {
      requireTeacher(); load();
      const uit = [];
      for (const s of db.students.filter((x) => ids.includes(x.id) && x.classId !== classId)) {
        let naam = s.pseudonym;
        for (let i = 2; db.students.some((o) => o.classId === classId && o.pseudonym === naam); i += 1) naam = `${s.pseudonym.slice(0, 21)}${i}`;
        for (const [k, wis] of [['exitTickets', wisTickets], ['lessonProgress', wisLessen]]) {
          if (wis) db[k] = (db[k] || []).filter((r) => r.studentId !== s.id);
          else (db[k] || []).filter((r) => r.studentId === s.id).forEach((r) => { r.classId = classId; });
        }
        delete db.now?.[s.id];
        if (nieuweCodes) { s.loginCode = freeCode(db); s.loginSymbols = nieuwPaar(); }
        Object.assign(s, { classId, pseudonym: naam, status: 'active' });
        uit.push({ pseudonym: naam, loginCode: s.loginCode, loginSymbols: s.loginSymbols });
      }
      save(); this.log(`Leerlingen doorgezet: ${uit.length}`);
      return uit;
    },
    async follow(classId, minuten) {
      requireTeacher(); load();
      const t = minuten ? new Date(Date.now() + Math.min(120, minuten) * 60000).toISOString() : null;
      db.state[classId] = { ...(db.state[classId] || db.state.global), followUntil: t };
      if (!t) db.students.filter((s) => s.classId === classId).forEach((s) => { delete db.now?.[s.id]; });
      save(); return t;
    },
    async live(classId, lessonId) {
      requireTeacher(); load();
      const vandaag = new Date().toISOString().slice(0, 10);
      return { nu: new Date().toISOString(), tot: db.state[classId]?.followUntil || null, leerlingen: db.students.filter((s) => s.classId === classId && s.status === 'active').sort((a, b) => a.pseudonym.localeCompare(b.pseudonym)).map((s) => {
        const l = db.lessonProgress.find((x) => x.studentId === s.id && x.lessonId === lessonId);
        return { id: s.id, pseudonym: s.pseudonym, avatar: s.avatar, xp_vandaag: s.lastActive === vandaag ? null : 0, hulp: false, ...db.now?.[s.id], stap: l?.step ?? null, klaar: l?.done.length || 0, les_om: l?.updatedAt || null, ticket: db.exitTickets.some((t) => t.studentId === s.id && t.lessonId === lessonId) };
      }) };
    },
    async handDown(studentId) { requireTeacher(); load(); if (db.now?.[studentId]) { db.now[studentId].hulp = false; save(); } },
    async deleteClass(classId) {
      requireTeacher(); load();
      const weg = new Set(db.students.filter((s) => s.classId === classId).map((s) => s.id));
      for (const k of ['progress', 'exitTickets', 'lessonProgress', 'votes', 'feedback']) db[k] = (db[k] || []).filter((r) => !weg.has(r.studentId));
      db.students = db.students.filter((s) => s.classId !== classId);
      db.classes = db.classes.filter((c) => c.id !== classId);
      db.links = (db.links || []).filter((l) => l.classId !== classId);
      delete db.state[classId]; save();
    },
    async listExitTickets({ classId, lessonId } = {}) {
      requireTeacher(); load();
      return db.exitTickets.filter((t) => (!classId || t.classId === classId) && (!lessonId || t.lessonId === lessonId));
    },
    async listFeedback() {
      requireTeacher(); load();
      return (db.feedback || []).map(({ studentId, ...r }) => {
        const s = db.students.find((x) => x.id === studentId);
        return { ...r, pseudonym: s?.pseudonym || null, classCode: db.classes.find((c) => c.id === s?.classId)?.code || null };
      }).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
    async countFeedback() { requireTeacher(); load(); return (db.feedback || []).filter((x) => !x.klaar).length; },
    async setFeedbackDone(id, klaar) { requireTeacher(); load(); const r = (db.feedback || []).find((x) => x.id === id); if (r) { r.klaar = klaar; save(); } },
    async deleteFeedback(id) { requireTeacher(); load(); db.feedback = (db.feedback || []).filter((x) => x.id !== id); save(); },
    async exportAll() {
      requireTeacher(); load();
      return {
        classes: db.classes,
        students: db.students.map(({ loginCode, loginSymbols, ...rest }) => rest),
        progress: db.progress,
        exitTickets: db.exitTickets,
        lessonProgress: db.lessonProgress,
      };
    },
  };
}
