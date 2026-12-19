// Laadt een les-XX.json één keer per pagina. Gedeeld door leerlingsite en beheerderspaneel.
const cache = new Map();
export async function loadLesson(id) {
  if (!/^les-\d{2}$/.test(id)) throw new Error('Onbekende les');
  if (!cache.has(id)) {
    cache.set(id, fetch(new URL(`./${id}.json`, import.meta.url)).then((r) => {
      if (!r.ok) throw new Error('Les niet gevonden');
      return r.json();
    }).catch((e) => { cache.delete(id); throw e; }));
  }
  return cache.get(id);
}
