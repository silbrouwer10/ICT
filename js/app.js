// Ingang van de leerling-app. Zet thema, achtergrond, sessie, live klasstatus en routes op.
import { initTheme } from './core/theme.js';
import { startBackground } from './core/background.js';
import { startClassroomLive, onClassroomState } from './core/classroom-live.js';
import { arcadeFreeNow } from './core/sync-adapter.js';
import { LOOTBOX_PRIJS } from './core/catalog.js';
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
import { renderVoorJou } from './views/voorjou.js';
import { renderPrivacy } from './views/privacy.js';
import { renderOntdek } from './views/ontdek.js';
import { renderMissie, renderFilm } from './views/missie.js';
import { renderMaken } from './views/maken.js';
import { renderArcade } from './views/arcade.js';
import { renderStijl } from './views/stijl.js';
import { renderDuel } from './views/duel.js';
import { startMeekijken, onMeekijken, steekHandOp } from './core/meekijken.js';
import { startLinks, onLinks, wisselLinks } from './core/links.js';
import { startStelling } from './core/stelling.js';
import { applyStyle, getStyle } from './core/style.js';
import { kanVoorlezen, leestVoor, leesVoor, onVoorlezen } from './core/voorlezen.js';
import { startApp } from './core/app-op-scherm.js';
import { startFeedbackknop } from './core/feedbackknop.js';

initTheme();
startApp();
startBackground(document.getElementById('bg-canvas'));

const view = document.getElementById('view');
const actions = document.getElementById('topbar-actions');
let liveState = null;
let meekijken = { volgt: false, hulp: false };
let links = 0; // zoveel links van de docent staan er klaar
let cleanup = null;
let currentPath = '';

// ---------------------------------------------------------------- topbar en dock
const dock = document.getElementById('dock');
// Vier knoppen, meer niet. Duel en Arcade zitten bij Spellen, alles over jezelf zit achter je figuur rechtsboven.
const DOCK = [
  { path: '/', label: 'Start', ic: 'house', match: /^#\/?(hub|voor-jou)?$/ },
  { path: '/spellen', label: 'Spellen', ic: 'gamepad-2', match: /^#\/(spellen|duel|arcade|module\/)/ },
  { path: '/ontdek', label: 'Missies', ic: 'compass', match: /^#\/(ontdek|missie|film)/ },
  { path: '/maken', label: 'Maken', ic: 'pencil', match: /^#\/maken/ },
];

/** Pas na "Ja, dat ben ik" is iemand echt binnen. Tot die tijd geen menu, munten of figuur in beeld. */
const binnen = () => (/^#\/login/.test(location.hash) ? null : currentStudent());

function paintDock() {
  const s = binnen();
  const h0 = location.hash || '#/';
  const focus = /^#\/(exit|les)\//.test(h0); // in een les of exit-ticket: geen afleiding onderin
  dock.hidden = !s || focus;
  document.body.classList.toggle('has-dock', Boolean(s) && !focus);
  document.body.classList.toggle('is-in', Boolean(s)); // links voor de docent alleen op het inlogscherm
  if (!s) return;
  const h = location.hash || '#/';
  dock.innerHTML = DOCK.map((d) => `<a href="#${d.path}" class="dock__item" ${d.match.test(h) ? 'aria-current="page"' : ''}>${icon(d.ic, { size: 24 })}<span>${d.label}</span>${d.path === '/spellen' && arcadeFreeNow(liveState) ? '<i class="dock__ping" title="Speeltijd"></i>' : ''}</a>`).join('');
}

function paintTopbar() {
  const s = binnen();
  const live = liveState;
  const homeAllowed = live && !live.soundLocked && live.homeModeAllowed;
  const homeOn = homeAllowed && homeMode.get();
  const boxReady = (s?.coins || 0) >= LOOTBOX_PRIJS; // de munten-knop licht op als er een kist klaarstaat
  actions.innerHTML = `
    ${s ? `<a class="coin-chip ${boxReady ? 'is-ready' : ''}" href="#/lootbox" aria-label="${s.coins || 0} munten${boxReady ? '. Je kunt een lootbox openen' : ''}">${icon(boxReady ? 'gift' : 'coins', { size: 18 })}<b>${s.coins || 0}</b></a>` : ''}
    ${s && links ? `<button type="button" class="btn lk-knop" data-act="links" title="Links van je docent">${icon('link', { size: 20 })}<span>${links === 1 ? 'Link' : 'Links'}</span><b>${links}</b></button>` : ''}
    ${s && meekijken.volgt ? `<button type="button" class="btn hand ${meekijken.hulp ? 'is-on' : ''}" data-act="hand" aria-pressed="${meekijken.hulp}" title="Je docent ziet nu bij welke stap of welk spel je bent">${icon('hand', { size: 20 })}<span>${meekijken.hulp ? 'Hulp komt eraan' : 'Hulp vragen'}</span></button>` : ''}
    ${s && kanVoorlezen() && getStyle(s.id).voorlezen === 'aan' ? `<button type="button" class="btn btn--icon ${leestVoor() ? 'is-on' : ''}" data-act="lees" aria-pressed="${leestVoor()}" title="${leestVoor() ? 'Stop met voorlezen' : 'Lees voor'}">${icon(leestVoor() ? 'pause' : 'book-open', { label: leestVoor() ? 'Stop met voorlezen' : 'Lees voor' })}</button>` : ''}
    ${s && homeAllowed ? `<button type="button" class="btn btn--icon ${homeOn ? 'is-on' : ''}" data-act="home" aria-pressed="${homeOn}" title="Geluid ${homeOn ? 'uit' : 'aan'}">
        ${icon(homeOn ? 'volume-2' : 'volume-x', { label: homeOn ? 'Geluid staat aan' : 'Geluid staat uit' })}</button>` : ''}
    ${s ? `
      <div class="me-menu">
        <button type="button" class="avatar-chip" data-act="menu" aria-expanded="false" aria-haspopup="true">${avatarSVG(s.avatar, { size: 36 })}<span>${esc(s.pseudonym)}</span></button>
        <div class="me-menu__pop" role="menu" hidden>
          <a role="menuitem" href="#/kluis">${icon('user-round', { size: 18 })} Mijn figuur</a>
          <a role="menuitem" href="#/ik">${icon('trophy', { size: 18 })} Prestaties</a>
          <a role="menuitem" href="#/stijl">${icon('palette', { size: 18 })} Mijn stijl</a>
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
  if (b.dataset.act === 'links') wisselLinks();
  if (b.dataset.act === 'hand') steekHandOp();
  if (b.dataset.act === 'lees') leesVoor(view);
  if (b.dataset.act === 'logout') { await logout(); go('/login'); }
  if (b.dataset.act === 'home') {
    homeMode.set(!homeMode.get()); paintTopbar(); dispatchEvent(new Event('ictassen:geluid'));
  }
});
addEventListener('hashchange', () => { paintDock(); paintTopbar(); });

// ---------------------------------------------------------------- routes
let beurt = 0;
function page(render, { auth = true } = {}) {
  return async (params) => {
    const deze = ++beurt;
    if (cleanup) { try { await cleanup(); } catch { /* opruimen mag niet blokkeren */ } cleanup = null; }
    if (deze !== beurt) return;
    if (auth && !currentStudent()) { go('/login'); return; }
    if (!auth && render === renderLogin && currentStudent()) { go('/'); return; }
    currentPath = location.hash;
    view.classList.remove('view-enter'); void view.offsetWidth; view.classList.add('view-enter');
    const opruimen = (await render(view, ...Object.values(params))) || null;
    if (deze !== beurt) { opruimen?.(); return; } // intussen naar een ander scherm gegaan
    cleanup = opruimen;
    // Heeft het scherm zelf al iets gekozen (zoals het codeveld bij inloggen)? Laat de focus dan staan.
    if (!view.contains(document.activeElement) || document.activeElement === view) view.focus({ preventScroll: true });
    scrollTo({ top: 0 });
  };
}

const home = page((root) => renderHome(root, currentStudent()));
route('/', (p) => (currentStudent() ? home(p) : go('/login')));
route('/login', page(renderLogin, { auth: false }));
route('/privacy', page(renderPrivacy, { auth: false }));
route('/hub', home);
route('/spellen', page((root) => renderSpeelhal(root, currentStudent())));
route('/voor-jou', page((root) => renderVoorJou(root, currentStudent())));
route('/ik', page((root) => renderIk(root, currentStudent())));
route('/module/:id', page(renderModule));
route('/kluis', page(renderKluis));
route('/avatar', page(renderKluis));
route('/lootbox', page(renderLootbox));
route('/les/:id', page(renderLesson));
route('/exit/:id', page(renderExitTicket));
route('/ontdek', page((root) => renderOntdek(root, currentStudent())));
route('/missie/:id', page((root, id) => renderMissie(root, id, currentStudent)));
route('/film/:id', page((root, id) => renderFilm(root, id, currentStudent)));
route('/maken', page((root) => renderMaken(root, null, currentStudent)));
route('/maken/:id', page((root, id) => renderMaken(root, id, currentStudent)));
route('/arcade', page((root) => renderArcade(root)));
route('/stijl', page(renderStijl));
route('/duel', page((root) => renderDuel(root, currentStudent())));
fallback(() => go('/'));

// ---------------------------------------------------------------- live klasstatus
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
  paintDock();
  // Les-modus of fase gewijzigd? Ververs de startpagina of lespagina, zodat de banner klopt.
  const key = `${st.activeLesson}|${st.lessonPhase}`;
  const arcadeKey = String(st.arcadeUntil);
  const lessonChanged = key !== lastLesson && lastLesson !== '';
  const arcadeChanged = arcadeKey !== lastArcade && lastArcade !== '';
  lastLesson = key; lastArcade = arcadeKey;
  // De les zelf niet opnieuw tekenen (dan raakt een leerling zijn stap kwijt), alleen de startpagina.
  if ((lessonChanged || arcadeChanged) && /^#?\/?(hub)?$/.test(location.hash)) dispatchEvent(new HashChangeEvent('hashchange'));
  if (arcadeChanged && arcadeFreeNow(st) && currentStudent() && !/^#\/arcade/.test(location.hash)) {
    feedback.coach('Speeltijd! De arcade is nu gratis. Je vindt hem bij Spellen.', { type: 'goed', ms: 7000 });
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

startStelling();
onLinks((n) => { if (n !== links) { links = n; paintTopbar(); } });
startLinks();
onVoorlezen(paintTopbar);
addEventListener('ictassen:stijl', paintTopbar);
onMeekijken((m) => { meekijken = m; paintTopbar(); });
startMeekijken();
startFeedbackknop();

// ---------------------------------------------------------------- start
paintTopbar();
(async () => {
  // Lukt het niet om de sessie op te halen, dan is er geen verbinding. De leerling blijft ingelogd.
  for (let poging = 0; ; poging++) {
    try { await restoreSession(); break; } catch {
      view.innerHTML = `<div class="empty">${icon('cloud-off', { size: 32 })}<p>Geen verbinding. Check je wifi. We proberen het vanzelf opnieuw.</p></div>`;
      await new Promise((r) => setTimeout(r, Math.min(1500 * (poging + 1), 8000)));
    }
  }
  await connectLive(currentStudent()?.classId ?? null);
  startRouter();
})();
