// Beheerderspaneel: docentlogin en navigatie tussen Live, Klassen, Exit-tickets, Lesstof en Export.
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

initTheme();
const root = document.getElementById('admin');
const sync = await getSync();
let cleanup = null;

const TABS = [
  { id: 'live', label: 'Live', icoon: 'radar', render: renderLive },
  { id: 'klassen', label: 'Klassen', icoon: 'user-round', render: renderKlassen },
  { id: 'inbox', label: 'Exit-tickets', icoon: 'clipboard-check', render: renderInbox },
  { id: 'voortgang', label: 'Voortgang', icoon: 'chart-column', render: renderVoortgang },
  { id: 'lesstof', label: 'Lesstof', icoon: 'book-open', render: renderLesstof },
  { id: 'export', label: 'Export', icoon: 'layout-grid', render: renderExport },
];

function toast(text, ms = 4000) {
  let r = document.getElementById('coach-region');
  if (!r) { r = Object.assign(document.createElement('div'), { id: 'coach-region', className: 'coach-region' }); r.setAttribute('aria-live', 'polite'); document.body.append(r); }
  const n = document.createElement('div');
  n.className = 'coach'; n.style.setProperty('--accent', 'var(--c-violet)');
  n.innerHTML = `<span class="coach__icon">${icon('check', { size: 18 })}</span><span>${esc(text)}</span>`;
  r.append(n);
  setTimeout(() => { n.classList.add('coach--out'); setTimeout(() => n.remove(), 300); }, ms);
}

async function showLogin() {
  root.innerHTML = `
    <section class="adm-login">
      <img src="assets/brand-mark.svg" alt="" width="56" height="56">
      <h1>Beheer</h1>
      <p class="adm-muted">Alleen voor docenten.${sync.mode === 'local' ? ' Demo-modus: wachtwoord <code>demo</code>.' : ''}</p>
      <form class="adm-login__form">
        ${sync.mode === 'local' ? '' : '<label>E-mail<input class="field" name="email" type="email" autocomplete="username" required></label>'}
        <label>Wachtwoord<input class="field" name="password" type="password" autocomplete="current-password" required></label>
        <p class="form-error" role="alert"></p>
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
    form.querySelector('.form-error').textContent = {
      geen_docent: 'Dit account is geen docent-account. Voeg het toe aan de tabel teachers (zie de handleiding).',
      inloggen_uit: 'Inloggen met e-mail staat uit in Supabase. Zet onder Authentication > Sign In / Providers > Email de provider aan.',
      even_wachten: 'Te vaak geprobeerd. Wacht een paar minuten.',
      netwerk: 'Geen verbinding. Check je internet en probeer het opnieuw.',
    }[res.error] || 'E-mail of wachtwoord klopt niet.';
  });
}

async function showPanel() {
  const current = TABS.find((t) => t.id === location.hash.slice(1)) || TABS[0];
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
    <main class="adm-main" id="adm-view"></main>`;
  root.querySelector('[data-act="theme"]').addEventListener('click', toggleTheme);
  guard(root.querySelector('[data-act="logout"]'), async () => { cleanup?.(); await sync.teacherLogout(); showLogin(); });
  cleanup?.();
  const view = root.querySelector('#adm-view');
  try {
    cleanup = (await current.render(view, sync, toast)) || null;
  } catch (e) {
    view.innerHTML = `<div class="empty">Er ging iets mis: ${esc(e.message)}</div>`;
  }
}

addEventListener('hashchange', async () => { if (await sync.isTeacher()) showPanel(); });
(await sync.isTeacher()) ? showPanel() : showLogin();
