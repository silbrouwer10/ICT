// Ingang van de leerling-app. Zet thema, achtergrond, sessie, live klasstatus en routes op.
import { initTheme, toggleTheme } from './core/theme.js';
import { startBackground } from './core/background.js';
import { startClassroomLive, onClassroomState } from './core/classroom-live.js';
import { restoreSession, currentStudent, onStudent, logout, homeMode } from './core/session.js';
import { route, fallback, startRouter, go } from './core/router.js';
import { icon } from './core/icons.js';
import { avatarSVG } from './core/avatar.js';
import { feedback } from './core/feedback.js';
import { esc } from './core/ui.js';
import { renderHub } from './views/hub.js';
import { renderLogin } from './views/login.js';
import { renderModule } from './views/module.js';
import { renderKluis } from './views/kluis.js';
import { renderLootbox } from './views/lootbox.js';
import { renderExitTicket } from './views/exit-ticket.js';
import { renderLesson } from './views/lesson.js';
import { renderPrivacy } from './views/privacy.js';

initTheme();
startBackground(document.getElementById('bg-canvas'));

const view = document.getElementById('view');
const actions = document.getElementById('topbar-actions');
let cleanup = null;
let currentPath = '';

// ---------------------------------------------------------------- topbar
function paintTopbar() {
  const s = currentStudent();
  const light = document.documentElement.dataset.theme === 'light';
  const live = liveState;
  const homeAllowed = live && !live.soundLocked && live.homeModeAllowed;
  const homeOn = homeAllowed && homeMode.get();
  actions.innerHTML = `
    ${s ? `<button type="button" class="btn btn--icon ${homeOn ? 'is-on' : ''}" data-act="home"
        aria-pressed="${homeOn}" ${homeAllowed ? '' : 'aria-disabled="true"'}
        title="${homeAllowed ? 'Thuis-modus: geluid en video' : 'Geluid staat uit tijdens de les'}">
        ${icon(homeOn ? 'volume-2' : 'volume-x', { label: homeOn ? 'Thuis-modus aan' : 'Thuis-modus uit' })}</button>` : ''}
    <button type="button" class="btn btn--icon" data-act="theme">${icon(light ? 'moon' : 'sun', { label: light ? 'Donkere modus' : 'Lichte modus' })}</button>
    ${s ? `
      <a class="avatar-chip" href="#/avatar" title="Jouw kluis">${avatarSVG(s.avatar, { size: 36 })}<span>${esc(s.pseudonym)}</span></a>
      <button type="button" class="btn btn--icon" data-act="logout">${icon('log-out', { label: 'Uitloggen' })}</button>` : ''}`;
}
actions.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  if (b.dataset.act === 'theme') { toggleTheme(); paintTopbar(); }
  if (b.dataset.act === 'logout') { await logout(); go('/login'); }
  if (b.dataset.act === 'home') {
    if (b.getAttribute('aria-disabled') === 'true') { feedback.hint('Tijdens de les staat geluid uit. Thuis kun je het aanzetten als je docent dat toestaat.'); return; }
    homeMode.set(!homeMode.get()); paintTopbar();
  }
});

// ---------------------------------------------------------------- routes
function page(render, { auth = true } = {}) {
  return async (params) => {
    if (cleanup) { try { await cleanup(); } catch { /* opruimen mag niet blokkeren */ } cleanup = null; }
    if (auth && !currentStudent()) { go('/login'); return; }
    if (!auth && render === renderLogin && currentStudent()) { go('/hub'); return; }
    currentPath = location.hash;
    view.classList.remove('view-enter'); void view.offsetWidth; view.classList.add('view-enter');
    cleanup = (await render(view, ...Object.values(params))) || null;
    view.focus({ preventScroll: true });
    scrollTo({ top: 0 });
  };
}

route('/', page((root) => go(currentStudent() ? '/hub' : '/login'), { auth: false }));
route('/login', page(renderLogin, { auth: false }));
route('/privacy', page(renderPrivacy, { auth: false }));
route('/hub', page((root) => renderHub(root, currentStudent())));
route('/module/:id', page(renderModule));
route('/avatar', page(renderKluis));
route('/lootbox', page(renderLootbox));
route('/les/:id', page(renderLesson));
route('/exit/:id', page(renderExitTicket));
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
onClassroomState((st) => {
  liveState = st;
  paintTopbar();
  // Les-modus of fase gewijzigd? Ververs de hub of lespagina, zodat de banner klopt.
  const key = `${st.activeLesson}|${st.lessonPhase}`;
  if (key !== lastLesson) {
    const changed = lastLesson !== '';
    lastLesson = key;
    if (changed && /^#\/(hub|les\/)/.test(location.hash)) dispatchEvent(new HashChangeEvent('hashchange'));
    if (changed && st.lessonPhase === 'exit' && currentStudent() && st.activeLesson) {
      feedback.coach('Tijd voor je exit-ticket. Het kost je maar een minuut.', { type: 'info', ms: 8000 });
    }
  }
});

onStudent((s) => {
  paintTopbar();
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
