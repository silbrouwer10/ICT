// De ingelogde leerling. Eén bron van waarheid voor hub, avatar, XP en exit-ticket.
// Controleert elke 30 seconden of de sessie nog geldig is: blokkeert de docent iemand,
// dan gaat die leerling direct terug naar het loginscherm.

import { getSync } from './sync-adapter.js';
import { store } from './store.js';

let student = null;
const listeners = new Set();
let checkTimer = null;

export const currentStudent = () => student;

export function onStudent(cb) { listeners.add(cb); return () => listeners.delete(cb); }
const emit = () => listeners.forEach((cb) => cb(student));

export async function restoreSession() {
  const sync = await getSync();
  student = await sync.me();
  emit();
  startCheck();
  return student;
}

export async function login(input) {
  const sync = await getSync();
  const res = await sync.login(input);
  if (res.ok) {
    student = await sync.me().catch(() => res.student);
    emit();
    startCheck();
  }
  return res;
}

export async function logout() {
  const sync = await getSync();
  await sync.logout();
  student = null;
  emit();
}

/** Haal de leerling opnieuw op (na opslaan van voortgang of avatar). */
export async function refresh() {
  const sync = await getSync();
  student = await sync.me().catch(() => student); // geen verbinding: houd de laatste stand
  emit();
  return student;
}

/** Werk de lokale staat bij zonder netwerk (bijv. direct na saveProgress). */
export function patchStudent(patch) {
  if (!student) return;
  student = { ...student, ...patch };
  emit();
}

function startCheck() {
  clearInterval(checkTimer);
  checkTimer = setInterval(async () => {
    if (!student || document.hidden) return;
    const sync = await getSync();
    const me = await sync.me().catch(() => student); // netwerkfout: niet uitloggen
    if (!me) { student = null; emit(); }
  }, 30000);
}

/** Thuis-modus is een keuze van de leerling op dit apparaat. Het geluidsslot van de docent wint altijd. */
export const homeMode = {
  get: () => Boolean(store.get('home-mode', false)),
  set: (on) => store.set('home-mode', Boolean(on)),
};
