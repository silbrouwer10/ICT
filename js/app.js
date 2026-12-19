// Ingang van de leerling-app. Zet thema, achtergrond, sessie, live klasstatus en routes op.
import { initTheme, toggleTheme } from './core/theme.js';
import { startBackground } from './core/background.js';
import { startClassroomLive, onClassroomState } from './core/classroom-live.js';
import { arcadeFreeNow } from './core/sync-adapter.js';
import { restoreSession, currentStudent, onStudent, logout, homeMode } from './core/session.js';
import { route, fallback, startRouter, go } from './core/router.js';
import { icon } from './core/icons.js';
import { avatarSVG } from './core/avatar.js';
import { feedback } from './core/feedback.js';
import { esc } from './core/ui.js';
import { renderHome } from './views/home.js';
import { renderSpeelhal } from './views/speelhal.js';
import { renderIk } from './views/ik.js';
import { renderLogin } from './views/login.js';
import { renderModule } from './views/module.js';
import { renderKluis } from './views/kluis.js';
import { renderLootbox } from './views/lootbox.js';
import { renderExitTicket } from './views/exit-ticket.js';
import { renderLesson } from './views/lesson.js';
import { renderPrivacy } from './views/privacy.js';
import { renderArcade } from './views/arcade.js';
import { renderStijl } from './views/stijl.js';
import { applyStyle, getStyle } from './core/style.js';

initTheme();
startBackground(document.getElementById('bg-canvas'));

const view = document.getElementById('view');
const actions = document.getElementById('topbar-actions');
let cleanup = null;
let currentPath = '';

// ---------------------------------------------------------------- topbar en dock
const dock = document.getElementById('dock');
const DOCK = [
  { path: '/', label: 'Start', ic: 'house', match: /^#\/?(hub)?$/ },
  { path: '/spellen', label: 'Spellen', ic: 'gamepad-2', match: /^#\/(spellen|module\/)/ },
  { path: '/arcade', label: 'Arcade', ic: 'joystick', match: /^#\/arcade/ },
  { path: '/kluis', label: 'Kluis', ic: 'palette', match: /^#\/(kluis|avatar|lootbox)/ },
  { path: '/ik', label: 'Prestaties', ic: 'trophy', match: /^#\/ik/ },
];

function paintDock() {
  const s = currentStudent();
  const h0 = location.hash || '#/';
  const focus = /^#\/(exit|les)\//.test(h0); // in een les of exit-ticket: geen afleiding onderin
  dock.hidden = !s || focus;
  document.body.classList.toggle('has-dock', Boolean(s) && !focus);
  if (!s) return;
  const h = location.hash || '#/';
  dock.innerHTML = DOCK.map((d) => `<a href="#${d.path}" class="dock__item" ${d.match.test(h) ? 'aria-current="page"' : ''}>${icon(d.ic, { size: 24 })}<span>${d.label}</span></a>`).join('');
}

function paintTopbar() {
  const s = currentStudent();
  const light = document.documentElement.dataset.theme === 'light';
  const live = liveState;
  const homeAllowed = live && !live.soundLocked && live.homeModeAllowed;
  const homeOn = homeAllowed && homeMode.get();
  actions.innerHTML = `
    ${s ? `<a class="coin-chip" href="#/lootbox" title="Je munten. Bij ${100} kun je een lootbox openen.">${icon('coins', { size: 18 })}<b>${s.coins || 0}</b></a>
      <button type="button" class="btn btn--icon ${homeOn ? 'is-on' : ''}" data-act="home"
        aria-pressed="${homeOn}" ${homeAllowed ? '' : 'aria-disabled="true"'}
        title="${homeAllowed ? 'Thuis-modus: geluid en video' : 'Geluid staat uit tijdens de les'}">
        ${icon(homeOn ? 'volume-2' : 'volume-x', { label: homeOn ? 'Thuis-modus aan' : 'Thuis-modus uit' })}</button>` : `
      <button type="button" class="btn btn--icon" data-act="theme">${icon(light ? 'moon' : 'sun', { label: light ? 'Donkere modus' : 'Lichte modus' })}</button>`}
    ${s ? `
      <div class="me-menu">
        <button type="button" class="avatar-chip" data-act="menu" aria-expanded="false" aria-haspopup="true">${avatarSVG(s.avatar, { size: 36 })}<span>${esc(s.pseudonym)}</span></button>
        <div class="me-menu__pop" role="menu" hidden>
          <a role="menuitem" href="#/kluis">${icon('user-round', { size: 18 })} Mijn figuur</a>
          <a role="menuitem" href="#/stijl">${icon('palette', { size: 18 })} Mijn stijl</a>
          <button type="button" role="menuitem" data-act="theme">${icon(light ? 'moon' : 'sun', { size: 18 })} ${light ? 'Donkere modus' : 'Lichte modus'}</button>
          <a role="menuitem" href="#/privacy">${icon('shield-check', { size: 18 })} Privacy</a>
          <button type="button" role="menuitem" data-act="logout" class="me-menu__out">${icon('log-out', { size: 18 })} Uitloggen</button>
        </div>
      </div>` : ''}`;
}
const closeMenu = () => {
  const pop = actions.querySelector('.me-menu__pop'); if (!pop || pop.hidden) return;
  pop.hidden = true; actions.querySelector('[data-act="menu"]')?.setAttribute('aria-expanded', 'false');
};
document.addEventListener('click', (e) => { if (!e.target.closest('.me-menu')) closeMenu(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
actions.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-act]');
  if (!b) { if (e.target.closest('.me-menu__pop a')) closeMenu(); return; }
  if (b.dataset.act === 'menu') {
    const pop = actions.querySelector('.me-menu__pop');
    pop.hidden = !pop.hidden; b.setAttribute('aria-expanded', String(!pop.hidden));
    if (!pop.hidden) pop.querySelector('[role="menuitem"]')?.focus();
  }
  if (b.dataset.act === 'theme') { toggleTheme(); paintTopbar(); }
  if (b.dataset.act === 'logout') { await logout(); go('/login'); }
  if (b.dataset.act === 'home') {
    if (b.getAttribute('aria-disabled') === 'true') { feedback.hint('Tijdens de les staat geluid uit. Thuis kun je het aanzetten als je docent dat toestaat.'); return; }
    homeMode.set(!homeMode.get()); paintTopbar();
  }
});
addEventListener('hashchange', paintDock);

// ---------------------------------------------------------------- routes
function page(render, { auth = true } = {}) {
  return async (params) => {
    if (cleanup) { try { await cleanup(); } catch { /* opruimen mag niet blokkeren */ } cleanup = null; }
    if (auth && !currentStudent()) { go('/login'); return; }
    if (!auth && render === renderLogin && currentStudent()) { go('/'); return; }
    currentPath = location.hash;
    view.classList.remove('view-enter'); void view.offsetWidth; view.classList.add('view-enter');
    cleanup = (await render(view, ...Object.values(params))) || null;
    view.focus({ preventScroll: true });
    scrollTo({ top: 0 });
  };
}

const home = page((root) => renderHome(root, currentStudent()));
route('/', (p) => (currentStudent() ? home(p) : go('/login')));
route('/login', page(renderLogin, { auth: false }));
route('/privacy', page(renderPrivacy, { auth: false }));
route('/hub', home);
route('/spellen', page((root) => renderSpeelhal(root, currentStudent())));
route('/ik', page((root) => renderIk(root, currentStudent())));
route('/module/:id', page(renderModule));
route('/kluis', page(renderKluis));
route('/avatar', page(renderKluis));
route('/lootbox', page(renderLootbox));
route('/les/:id', page(renderLesson));
route('/exit/:id', page(renderExitTicket));
route('/arcade', page((root) => renderArcade(root)));
route('/stijl', page(renderStijl));
fallback(() => go('/'));

// ---------------------------------------------------------------- live klasstatus
let liveState = null;
let liveStop = null;
let liveClass = Symbol('nog-niet');
async function connectLive(classId) {
  if (classId === liveClass) return;
  liveClass = classId;
  liveStop?.();
  liveStop = await startClassroomLive(classId ?? null).catch((e) => { console.warn('[live]', e); return null; });
}

let lastLesson = '';
let lastArcade = '';
onClassroomState((st) => {
  liveState = st;
  paintTopbar();
  // Les-modus of fase gewijzigd? Ververs de startpagina of lespagina, zodat de banner klopt.
  const key = `${st.activeLesson}|${st.lessonPhase}`;
  const arcadeKey = String(st.arcadeUntil);
  const lessonChanged = key !== lastLesson && lastLesson !== '';
  const arcadeChanged = arcadeKey !== lastArcade && lastArcade !== '';
  lastLesson = key; lastArcade = arcadeKey;
  // De les zelf niet opnieuw tekenen (dan raakt een leerling zijn stap kwijt), alleen de startpagina.
  if ((lessonChanged || arcadeChanged) && /^#?\/?(hub)?$/.test(location.hash)) dispatchEvent(new HashChangeEvent('hashchange'));
  if (arcadeChanged && arcadeFreeNow(st) && currentStudent() && !/^#\/arcade/.test(location.hash)) {
    feedback.coach('Speeltijd! De arcade is nu gratis open.', { type: 'goed', ms: 7000 });
  }
  if (lessonChanged && st.lessonPhase === 'exit' && st.activeLesson && location.hash.startsWith('#/les/')) go(`/exit/${st.activeLesson}`);
  if (lessonChanged && st.lessonPhase === 'exit' && currentStudent() && st.activeLesson) {
    feedback.coach('Tijd voor je exit-ticket. Het kost je maar een minuut.', { type: 'info', ms: 8000 });
  }
});

onStudent((s) => {
  applyStyle(s ? getStyle(s.id) : undefined);
  paintTopbar();
  paintDock();
  connectLive(s?.classId ?? null);
  if (!s && currentPath && !/^#\/(login|privacy)/.test(location.hash)) {
    feedback.coach('Je bent uitgelogd. Log opnieuw in met je code.', { type: 'info' });
    go('/login');
  }
});

// ---------------------------------------------------------------- start
paintTopbar();
restoreSession()
  .catch(() => null)
  .finally(async () => {
    await connectLive(currentStudent()?.classId ?? null);
    startRouter();
  });
