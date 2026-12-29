// Lesoverzicht, de kant van de leerling. Alleen als de docent deze klas nu volgt, stuurt het scherm elke
// 12 seconden door bij welk onderdeel de leerling is. Nooit wat hij typt, klikt of fout doet. Is het tabblad
// niet in beeld, dan sturen we niets. De leerling ziet bovenin een knop zolang het aanstaat.

import { getSync } from './sync-adapter.js';
import { currentStudent } from './session.js';
import { onClassroomState } from './classroom-live.js';

let stand = { volgt: false, hulp: false }; let tot = 0; let klok = null; let vorig = '';
const wie = new Set();
export function onMeekijken(cb) { wie.add(cb); cb(stand); return () => wie.delete(cb); }
const zet = (s) => { if (s.volgt === stand.volgt && s.hulp === stand.hulp) return; stand = s; wie.forEach((cb) => cb(stand)); };

/** Van adres naar een korte plek: '#/les/les-03' wordt 'les-03', '#/spellen' blijft 'spellen'. */
export function plekVan(hash) {
  const [a = '', b = ''] = hash.replace(/^#\/?/, '').split('?')[0].split('/');
  const p = a === 'les' || a === 'module' ? b : a === 'missie' || a === 'film' || (a === 'maken' && b) ? `${a === 'maken' ? 'maak' : a}-${b}` : a === 'exit' ? 'exit-ticket' : a || 'start';
  return /^[a-z0-9-]{2,40}$/.test(p) ? p : 'start';
}

async function meld(hulp = null) {
  if (!currentStudent() || Date.now() > tot || (document.hidden && hulp === null)) return;
  const res = await (await getSync()).here({ plek: plekVan(location.hash), niveau: document.body.dataset.niveau || null, hulp }).catch(() => null);
  if (res) zet({ volgt: Boolean(res.volgt), hulp: Boolean(res.hulp) });
}

export const steekHandOp = () => meld(!stand.hulp);

export function startMeekijken() {
  onClassroomState((st) => {
    const nieuw = st.followUntil ? new Date(st.followUntil).getTime() : 0;
    if (nieuw === tot) return;
    tot = nieuw; clearInterval(klok); klok = null;
    if (tot <= Date.now()) { zet({ volgt: false, hulp: false }); return; }
    setTimeout(meld, Math.random() * 1500); // niet de hele klas in dezelfde tel
    klok = setInterval(() => { if (Date.now() > tot) { clearInterval(klok); zet({ volgt: false, hulp: false }); } else meld(); }, 12000);
  });
  addEventListener('hashchange', () => setTimeout(() => { if (stand.volgt && plekVan(location.hash) !== vorig) { vorig = plekVan(location.hash); meld(); } }, 300));
  document.addEventListener('visibilitychange', () => { if (!document.hidden && stand.volgt) meld(); });
}
