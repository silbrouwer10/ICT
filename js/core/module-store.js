// Opslag voor modules. Laptops worden gedeeld, dus alles staat apart per leerling.
// `best:<niveau>` komt uit de echte voortgang van de leerling (database), niet van dit apparaat.
import { store } from './store.js';
import { currentStudent } from './session.js';

export function moduleStore(moduleId) {
  const key = (k) => `mod:${currentStudent()?.id || 'gast'}:${moduleId}:${k}`;
  return {
    get(k, fallback) {
      if (k.startsWith('best:')) {
        return (currentStudent()?.progress || []).find((p) => p.moduleId === moduleId && p.level === k.slice(5))?.stars || 0;
      }
      return store.get(key(k), fallback);
    },
    set(k, v) { if (!k.startsWith('best:')) store.set(key(k), v); },
  };
}
