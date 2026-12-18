// Kleine, veilige wrapper rond localStorage met namespace en JSON.
// Valt stil terug op geheugen als localStorage geblokkeerd is (bijv. privévenster met strenge instellingen).

const PREFIX = 'ictassen:';
const memory = new Map();

function backend() {
  try {
    const k = `${PREFIX}__test`;
    localStorage.setItem(k, '1');
    localStorage.removeItem(k);
    return localStorage;
  } catch {
    return null;
  }
}
const ls = backend();

export const store = {
  get(key, fallback = null) {
    const raw = ls ? ls.getItem(PREFIX + key) : memory.get(key);
    if (raw == null) return fallback;
    try { return JSON.parse(raw); } catch { return fallback; }
  },
  set(key, value) {
    const raw = JSON.stringify(value);
    if (ls) ls.setItem(PREFIX + key, raw); else memory.set(key, raw);
  },
  remove(key) {
    if (ls) ls.removeItem(PREFIX + key); else memory.delete(key);
  },
  /** Luister naar wijzigingen vanuit andere tabbladen (demo-modus: docent- en leerlingtab naast elkaar). */
  onExternalChange(key, cb) {
    const handler = (e) => { if (e.key === PREFIX + key) cb(this.get(key)); };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  },
};
