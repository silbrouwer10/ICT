// Beheerderspaneel: docentlogin en navigatie tussen Les, Klassen, Resultaten, Feedback, Lesstof en Beveiliging.
import { initTheme, toggleTheme } from '../core/theme.js';
import { getSync } from '../core/sync-adapter.js';
import { icon } from '../core/icons.js';
import { esc, guard } from '../core/ui.js';
import { renderLive } from './live-control.js';
import { renderKlassen } from './klassen.js';
import { renderInbox } from './exit-inbox.js';
import { renderVoortgang } from './voortgang.js';
import { renderLesstof } from './lesstof.js';
import { renderExport } from './export.js';
import { renderBeveiliging } from './beveiliging.js';
import { renderFeedback } from './feedback-inbox.js';
import { startFeedbackknop } from '../core/feedbackknop.js';

initTheme();
const root = document.getElementById('admin');
// Nooit in een frame van een andere site: die zou onzichtbare knoppen over het paneel kunnen leggen.
if (window.top !== window.self) {
  root.innerHTML = `<p class="adm-login">Open beheer in een eigen tabblad. <a href="${esc(location.href)}" target="_blank" rel="noopener">Openen</a></p>`;
  throw new Error('Beheer draait niet in een frame.');
}
const sync = await getSync();
let cleanup = null;

// Een tab kan onderdelen hebben (`sub`). Elk onderdeel heeft een eigen adres, dus #voortgang werkt ook direct.
const TABS = [
  { id: 'les', label: 'Les', icoon: 'presentation', render: renderLive },
  { id: 'klassen', label: 'Klassen', icoon: 'users', render: renderKlassen },
  { id: 'inbox', label: 'Resultaten', icoon: 'chart-column', render: renderInbox, sub: [
    { id: 'inbox', label: 'Exit-tickets', render: renderInbox },
    { id: 'voortgang', label: 'Voortgang', render: renderVoortgang },
    { id: 'export', label: 'Downloaden', render: renderExport },
  ] },
  { id: 'feedback', label: 'Feedback', icoon: 'message-square-plus', render: renderFeedback },
  { id: 'lesstof', label: 'Lesstof', icoon: 'book-open', render: renderLesstof },
  { id: 'beveiliging', label: 'Beveiliging', icoon: 'shield-check', render: renderBeveiliging },
];

function toast(text, ms = 4000) {
  let r = document.getElementById('coach-region');
  if (!r) { r = Object.assign(document.createElement('div'), { id: 'coach-region', className: 'coach-region' }); r.setAttribute('aria-live', 'polite'); document.body.append(r); }
  const n = document.createElement('div');
  n.className = 'coach'; n.style.setProperty('--accent', 'var(--c-violet)');
  n.innerHTML = `<span class="coach__icon">${icon('check', { size: 18 })}</span><span>${esc(text)}</span>`;
  r.replaceChildren(n); // alleen de laatste melding, zodat er niets over je scherm stapelt
  setTimeout(() => { n.classList.add('coach--out'); setTimeout(() => n.remove(), 300); }, ms);
}

async function showLogin(melding = '') {
  root.innerHTML = `
    <section class="adm-login">
      <img src="assets/brand-mark.svg" alt="" width="56" height="56">
      <h1>Beheer</h1>
      <p class="adm-muted">Alleen voor docenten.${sync.mode === 'local' ? ' Demo-modus: wachtwoord <code>demo</code>.' : ''}</p>
      <form class="adm-login__form">
        ${sync.mode === 'local' ? '' : '<label>E-mail<input class="field" name="email" type="email" autocomplete="username" required></label>'}
        <label>Wachtwoord<input class="field" name="password" type="password" autocomplete="current-password" required></label>
        <p class="form-error" role="alert">${esc(melding)}</p>
        <button class="btn btn--primary btn--lg" type="submit">${icon('lock', { size: 18 })} Inloggen</button>
      </form>
      <a class="back-link" href="./">${icon('house', { size: 16 })} Naar de leerlingsite</a>
    </section>`;
  const form = root.querySelector('form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button');
    if (btn.getAttribute('aria-busy') === 'true') return;
    btn.setAttribute('aria-busy', 'true');
    const res = await sync.teacherLogin({ email: form.email?.value, password: form.password.value });
    btn.removeAttribute('aria-busy');
    if (res.ok) return showPanel();
    if (res.error === 'tweede_stap') return showTweedeStap();
    form.querySelector('.form-error').textContent = {
      geen_docent: 'Dit account is geen docent-account. Voeg het toe aan de tabel teachers (zie de handleiding).',
      inloggen_uit: 'Inloggen met e-mail staat uit in Supabase. Zet onder Authentication > Sign In / Providers > Email de provider aan.',
      even_wachten: 'Te vaak geprobeerd. Wacht een paar minuten.',
      netwerk: 'Geen verbinding. Check je internet en probeer het opnieuw.',
    }[res.error] || 'E-mail of wachtwoord klopt niet.';
  });
}

function showTweedeStap() {
  root.innerHTML = `
    <section class="adm-login">
      <img src="assets/brand-mark.svg" alt="" width="56" height="56">
      <h1>Nog één stap</h1>
      <p class="adm-muted">Open je authenticator-app en typ de 6 cijfers die bij ICTassen staan.</p>
      <form class="adm-login__form">
        <label>Code uit je app<input class="field bev-code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="7" required></label>
        <p class="form-error" role="alert"></p>
        <button class="btn btn--primary btn--lg" type="submit">${icon('lock-open', { size: 18 })} Verder</button>
        <button class="btn btn--ghost" type="button" data-act="stop">Terug</button>
      </form>
    </section>`;
  const form = root.querySelector('form'); const inp = form.code; inp.focus();
  form.querySelector('[data-act="stop"]').addEventListener('click', async () => { await sync.teacherLogout(); showLogin(); });
  let bezig = false;
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); if (bezig) return; bezig = true;
    const res = await sync.teacherVerify(inp.value.replace(/\D/g, ''));
    bezig = false;
    if (res.ok) return showPanel();
    form.querySelector('.form-error').textContent = { even_wachten: 'Te vaak geprobeerd. Wacht een paar minuten.', netwerk: 'Geen verbinding. Check je internet.' }[res.error] || 'Deze code klopt niet. Wacht tot er een nieuwe in je app staat en probeer die.';
    inp.value = ''; inp.focus();
  });
}

// Laptop onbeheerd achtergelaten? Na 3 uur zonder klik of toets is beheer vanzelf dicht. Ruim genoeg
// voor een blokuur waarin het scherm gewoon op Les blijft staan.
let laatst = Date.now(); let binnen = false;
['pointerdown', 'keydown'].forEach((t) => addEventListener(t, () => { laatst = Date.now(); }, { capture: true, passive: true }));
setInterval(async () => {
  if (!binnen || Date.now() - laatst < 3 * 3600e3) return;
  binnen = false; cleanup?.(); cleanup = null; await sync.teacherLogout(); showLogin('Je bent uitgelogd omdat er 3 uur niets gebeurde.');
}, 30000);

// Hoeveel feedback staat er nog open? Klein getal op de tab.
async function toonAantal() {
  const n = await sync.countFeedback().catch(() => 0);
  const tab = root.querySelector('.adm-tab[href="#feedback"]'); if (!tab) return;
  tab.querySelector('.fb-aantal')?.remove();
  if (n) tab.insertAdjacentHTML('beforeend', `<b class="fb-aantal" aria-label="${n} open">${n > 99 ? '99+' : n}</b>`);
}
for (const t of ['ictassen:feedback', 'ictassen:feedback:tel']) addEventListener(t, () => { if (binnen) toonAantal(); });
startFeedbackknop({ docent: true });

async function showPanel() {
  binnen = true;
  const deel = location.hash.slice(1);
  const current = TABS.find((t) => t.id === deel || t.sub?.some((s) => s.id === deel)) || TABS[0];
  const scherm = current.sub?.find((s) => s.id === deel) || current;
  root.innerHTML = `
    <header class="adm-top">
      <a class="brand" href="./"><img class="brand-mark" src="assets/brand-mark.svg" alt="" width="32" height="32"> ICTassen <span class="adm-badge">Beheer</span></a>
      <nav class="adm-tabs" aria-label="Onderdelen">
        ${TABS.map((t) => `<a href="#${t.id}" class="adm-tab" aria-current="${t.id === current.id ? 'page' : 'false'}">${icon(t.icoon, { size: 18 })}<span>${t.label}</span></a>`).join('')}
      </nav>
      <div class="adm-top__right">
        ${sync.mode === 'local' ? '<span class="adm-mode">Demo-modus</span>' : ''}
        <button class="btn btn--icon" data-act="theme">${icon('sun', { label: 'Thema wisselen' })}</button>
        <button class="btn btn--icon" data-act="logout">${icon('log-out', { label: 'Uitloggen' })}</button>
      </div>
    </header>
    <main class="adm-main">
      ${current.sub ? `<nav class="adm-sub" aria-label="${current.label}">${current.sub.map((s) => `<a href="#${s.id}" aria-current="${s.id === scherm.id ? 'page' : 'false'}">${s.label}</a>`).join('')}</nav>` : ''}
      <div id="adm-view"></div>
    </main>`;
  root.querySelector('[data-act="theme"]').addEventListener('click', toggleTheme);
  guard(root.querySelector('[data-act="logout"]'), async () => { binnen = false; cleanup?.(); cleanup = null; await sync.teacherLogout(); showLogin(); });
  cleanup?.(); cleanup = null;
  toonAantal();
  const view = root.querySelector('#adm-view');
  try {
    cleanup = (await scherm.render(view, sync, toast)) || null;
  } catch (e) {
    view.innerHTML = `<div class="empty">Er ging iets mis: ${esc(e.message)}</div>`;
  }
}

// Klik ernaast sluit een open "Meer"-menu.
document.addEventListener('click', (e) => document.querySelectorAll('.adm-menu[open]').forEach((m) => { if (!m.contains(e.target)) m.open = false; }));
addEventListener('hashchange', async () => { if (await sync.isTeacher()) showPanel(); });
(await sync.isTeacher()) ? showPanel() : showLogin();
