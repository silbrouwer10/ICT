// Ingang van de app. Zet thema, achtergrond, live klasstatus en routes op.
import { initTheme, toggleTheme } from './core/theme.js';
import { startBackground } from './core/background.js';
import { startClassroomLive } from './core/classroom-live.js';
import { getSync } from './core/sync-adapter.js';
import { route, fallback, startRouter, go } from './core/router.js';
import { icon } from './core/icons.js';
import { renderHub } from './views/hub.js';

initTheme();
startBackground(document.getElementById('bg-canvas'));

const view = document.getElementById('view');
const themeBtn = document.getElementById('theme-toggle');
const paintThemeIcon = () => {
  const light = document.documentElement.dataset.theme === 'light';
  themeBtn.innerHTML = icon(light ? 'moon' : 'sun', { label: light ? 'Donkere modus' : 'Lichte modus' });
};
paintThemeIcon();
themeBtn.addEventListener('click', () => { toggleTheme(); paintThemeIcon(); });

route('/', () => renderHub(view));
route('/hub', () => renderHub(view));
fallback(() => go('/hub'));
startRouter();

// Live klasstatus: in Fase 2 met de klas van de ingelogde leerling; nu alleen de globale stand.
getSync()
  .then(async (sync) => startClassroomLive((await sync.me())?.classId ?? null))
  .catch((e) => console.warn('[live] klasstatus niet beschikbaar', e));
