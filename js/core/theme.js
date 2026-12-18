// Dark Mode is standaard. De keuze wordt per apparaat onthouden.
import { store } from './store.js';

export function initTheme() {
  apply(store.get('theme', 'dark'));
}
export function toggleTheme() {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  apply(next);
  store.set('theme', next);
  return next;
}
function apply(theme) {
  document.documentElement.dataset.theme = theme;
}
