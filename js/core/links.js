// Links van de docent. Deelt de docent een link met de klas, dan verschijnt er rechtsboven een kaart met
// een knop. Een spel loopt gewoon door. Na sluiten blijft de link staan onder de knop "Links" bovenin.
// Of een leerling klikt, wordt nergens bewaard of doorgegeven. Alleen dit apparaat onthoudt wat je al zag.
import { getSync } from './sync-adapter.js';
import { onClassroomState, classroomState } from './classroom-live.js';
import { currentStudent, onStudent } from './session.js';
import { store } from './store.js';
import { icon } from './icons.js';
import { esc } from './ui.js';

let links = []; let kaart = null; let opgehaald = '';
const wie = new Set();
const nuGeldig = () => links.filter((l) => !l.tot || new Date(l.tot) > Date.now());
const sleutel = () => `links-gezien:${currentStudent()?.id}`;
const meld = () => { const n = nuGeldig().length; wie.forEach((cb) => cb(n)); };

/** cb krijgt het aantal links dat nu klaarstaat. */
export function onLinks(cb) { wie.add(cb); cb(nuGeldig().length); return () => wie.delete(cb); }

/** Waar gaat deze link heen? De leerling ziet dat voordat hij klikt. */
export const linkHost = (url) => { if (url.startsWith('#/')) return 'Op ICTassen'; try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; } };
/** Alleen gewone webadressen en plekken op dit platform. Zo kan er nooit een script in een link zitten. */
export const veiligeLink = (url) => /^(https?:\/\/|#\/)/.test(url);

const gezien = () => store.set(sleutel(), nuGeldig().map((l) => l.id));
function sluit() { kaart?.remove(); kaart = null; }

function toon() {
  const lijst = nuGeldig(); sluit();
  if (!lijst.length) return;
  const al = new Set(store.get(sleutel(), []));
  kaart = document.createElement('aside');
  kaart.className = 'lk'; kaart.setAttribute('aria-label', 'Links van je docent');
  kaart.innerHTML = `<div class="lk__kop"><b role="status">${lijst.length === 1 ? 'Link van je docent' : 'Links van je docent'}</b><button type="button" class="btn btn--icon btn--ghost" data-act="dicht">${icon('x', { size: 20, label: 'Sluit' })}</button></div>
    <div class="lk__lijst">${lijst.map((l) => { const intern = l.url.startsWith('#/'); return `<a class="lk__item ${al.has(l.id) ? '' : 'is-nieuw'}" href="${esc(l.url)}" ${intern ? '' : 'target="_blank" rel="noopener noreferrer"'}><span><b>${esc(l.titel)}</b><small>${esc(linkHost(l.url))}${intern ? '' : ', nieuw tabblad'}</small></span>${icon(intern ? 'arrow-right' : 'external-link', { size: 22 })}</a>`; }).join('')}</div>
    <p>Je vindt ze terug bij de knop Links bovenin.</p>`;
  const klaar = () => { gezien(); sluit(); };
  kaart.addEventListener('click', (e) => { if (e.target.closest('[data-act="dicht"], a')) setTimeout(klaar); });
  kaart.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') klaar(); });
  document.body.append(kaart);
}

/** De knop bovenin: open of dicht. */
export function wisselLinks() {
  if (kaart) { gezien(); sluit(); return; }
  toon(); kaart?.querySelector('a')?.focus({ preventScroll: true });
}

export function startLinks() {
  const kijk = async () => {
    const s = currentStudent(); const { linksAt } = classroomState();
    if (!s || !linksAt) { links = []; opgehaald = ''; sluit(); meld(); return; }
    const nu = `${s.id}|${s.classId}|${linksAt}`;
    if (nu === opgehaald) return;
    opgehaald = nu;
    const res = await (await getSync()).myLinks().catch(() => null);
    if (opgehaald !== nu) return; // intussen uitgelogd of alweer iets nieuws
    if (!res) { opgehaald = ''; return; } // geen verbinding: bij de volgende stand opnieuw
    links = res.filter((l) => veiligeLink(l.url)); meld();
    const al = new Set(store.get(sleutel(), []));
    if (nuGeldig().some((l) => !al.has(l.id))) toon(); else if (kaart) toon();
  };
  onClassroomState(kijk); onStudent(kijk);
  // Laptop de volgende dag weer open: links van gisteren zijn dan weg.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { meld(); if (kaart) toon(); } });
}
