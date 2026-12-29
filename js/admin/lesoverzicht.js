// Lesoverzicht: tijdens de les in één blik zien wie waar is, wie vastloopt en wie hulp vraagt.
// Werkt pas als de docent "volgen" aanzet, voor één klas en voor de duur van een les. Er wordt alleen de
// huidige plek bewaard, geen geschiedenis. Leerlingen zien in beeld dat het aanstaat.

import { icon } from '../core/icons.js';
import { esc, guard } from '../core/ui.js';
import { avatarSVG } from '../core/avatar.js';
import { LESSEN } from '../data/lessen/index.js';
import { ACTIVITEITEN } from '../core/vaardig.js';

const NAMEN = { start: 'Startpagina', spellen: 'Kiest een spel', ontdek: 'Kiest een missie', maken: 'Maaklab', arcade: 'Arcade', kluis: 'Eigen figuur', avatar: 'Eigen figuur', lootbox: 'Lootbox', ik: 'Prestaties', stijl: 'Mijn stijl', duel: 'Duel', privacy: 'Privacy', 'exit-ticket': 'Exit-ticket', login: 'Inlogscherm', hub: 'Startpagina' };
const VAST_NA = 6 * 60e3; const WEG_NA = 45e3;
export const plekNaam = (p) => NAMEN[p] || ACTIVITEITEN.find((a) => a.id === p)?.titel || LESSEN.find((l) => l.id === p)?.titel || p;

/** Wat is er met deze leerling aan de hand? Laagste rang staat bovenaan. */
export function toestand(l, { nu, les, stappen }) {
  const min = (t) => Math.max(1, Math.round((nu - Date.parse(t)) / 60e3)); const af = Boolean(les) && stappen > 0 && l.klaar >= stappen;
  if (l.hulp && l.gezien) return { k: 'hulp', rang: 0, t: 'Vraagt hulp' };
  if (!l.gezien) return { k: 'uit', rang: 5, t: 'Niet ingelogd' };
  if (nu - Date.parse(l.gezien) > WEG_NA) return { k: 'weg', rang: 2, t: `Niet op het platform, ${min(l.gezien)} min` };
  if (af) return { k: 'klaar', rang: 4, t: l.ticket ? 'Klaar, exit-ticket binnen' : 'Les klaar, nog geen exit-ticket' };
  if (les && l.plek !== les && l.plek !== 'exit-ticket') return { k: 'anders', rang: 1.5, t: 'Bezig met iets anders' };
  const sinds = Math.max(Date.parse(l.sinds) || 0, l.plek === les ? Date.parse(l.les_om) || 0 : 0);
  if (nu - sinds > VAST_NA && les) return { k: 'vast', rang: 1, t: `Al ${min(new Date(sinds))} min op dezelfde stap` };
  return { k: 'bezig', rang: 3, t: 'Bezig' };
}

/** Onderdeel van het scherm Les, voor één klas. Geeft { stop, ververs } terug. */
export async function renderLesoverzicht(root, sync, toast, klas) {
  let bord = false; let data = null; let les = ''; let inhoud = null; let weg = false; let klok = null; let laatste = ''; let ouder = false; let fout = false;
  root.innerHTML = `<section class="adm-card lo-kop"><div class="adm-row"><h2>Wie is waar?</h2><span class="adm-pill" data-pil></span><button type="button" class="btn" data-act="bord" aria-pressed="false">${icon('presentation', { size: 18 })} <span>Namen verbergen</span></button><button type="button" class="btn btn--primary" data-act="volg"></button></div>
      <p class="adm-muted" data-uitleg></p></section>
    <div data-inhoud></div>`;
  const $ = (s) => root.querySelector(s);

  const teken = () => {
    const nu = Date.parse(data?.nu) || Date.now(); const aan = data?.tot && Date.parse(data.tot) > nu; const stappen = inhoud?.stappen || [];
    $('[data-pil]').hidden = !aan; $('[data-pil]').textContent = fout ? 'Geen verbinding' : `Volgt nog ${aan ? Math.ceil((Date.parse(data.tot) - nu) / 60e3) : 0} min`;
    $('[data-act=volg]').innerHTML = aan ? 'Stop met volgen' : `${icon('radar', { size: 18 })} Volg deze les (60 min)`; $('[data-act=volg]').classList.toggle('btn--primary', !aan);
    $('[data-uitleg]').textContent = aan ? (inhoud ? 'Ververst elke vijf seconden. Wie aandacht nodig heeft, staat vooraan.' : 'Er staat geen les open. Je ziet waar iedereen is. Start een les om ook de stappen te zien.') : 'Zet volgen aan als de les begint. Je ziet dan waar elke schuilnaam is. Leerlingen zien dat het aanstaat. Het stopt vanzelf en er blijft niets van bewaard.';
    $('[data-act=bord]').hidden = !aan;
    if (ouder) { $('[data-inhoud]').innerHTML = '<p class="adm-note">Het lesoverzicht werkt zodra de database is bijgewerkt met de nieuwste supabase/schema.sql.</p>'; $('[data-act=volg]').disabled = true; return; }
    if (!data) return;
    const lijst = data.leerlingen.map((l) => ({ ...l, s: toestand(l, { nu, les, stappen: stappen.length }) })).sort((a, b) => a.s.rang - b.s.rang || a.pseudonym.localeCompare(b.pseudonym));
    const tel = (...k) => lijst.filter((l) => k.includes(l.s.k)).length;
    const html = `${aan ? `<div class="adm-kpis lo-kpis">${[['hulp', 'Vraagt hulp', tel('hulp')], ['vast', 'Loopt misschien vast', tel('vast')], ['anders', 'Doet iets anders', tel('anders')], ['weg', 'Niet op het platform', tel('weg', 'uit')], ['bezig', 'Bezig', tel('bezig')], ['klaar', 'Klaar met de les', tel('klaar')]].filter(([k]) => les || !['vast', 'anders', 'klaar'].includes(k)).map(([k, t, n]) => `<div class="adm-kpi lo-${k} ${n ? '' : 'is-nul'}"><b>${n}</b><span>${t}</span></div>`).join('')}</div>` : ''}
      ${stappen.length ? `<section class="adm-card"><h3>Hoever is de klas?</h3><ol class="lo-stappen">${stappen.map((st, i) => { const af = lijst.filter((l) => l.klaar > i).length; const hier = lijst.filter((l) => aan && l.gezien && l.plek === les && l.klaar < stappen.length && (l.stap ?? 0) === i).length; return `<li><span>${i + 1}. ${esc(st.titel)}</span><i style="--v:${lijst.length ? af / lijst.length : 0}"></i><b>${af} van ${lijst.length} klaar${hier ? ` · ${hier} hier nu` : ''}</b></li>`; }).join('')}</ol></section>` : ''}
      ${lijst.length ? `${bord || (!aan && !les) ? '' : `<div class="lo-raster">${lijst.map((l) => `<article class="lo-kaart lo-${aan ? l.s.k : 'uit'}"><div class="lo-kaart__top">${avatarSVG(l.avatar, { size: 40 })}<div><b>${esc(l.pseudonym)}</b><span>${aan ? l.s.t : `${l.klaar} van ${stappen.length} stappen`}</span></div>${aan && l.s.k === 'hulp' ? `<button type="button" class="btn btn--small" data-hand="${esc(l.id)}">${icon('check', { size: 16 })} Geholpen</button>` : ''}</div>
        ${les ? `<div class="lo-balk" role="img" aria-label="${l.klaar} van ${stappen.length} stappen klaar">${stappen.map((_, i) => `<i class="${i < l.klaar ? 'is-af' : i === (l.stap ?? 0) && l.klaar < stappen.length ? 'is-nu' : ''}"></i>`).join('')}</div>` : ''}
        ${aan && l.gezien ? `<small>${esc(l.plek === les && stappen[l.stap ?? 0] ? stappen[l.stap ?? 0].titel : plekNaam(l.plek))}${l.niveau ? `, ${esc(l.niveau)}` : ''}</small>` : ''}</article>`).join('')}</div>`}` : '<p class="adm-muted">Nog geen leerlingen in deze klas. Voeg ze toe bij <a href="#klassen">Klassen</a>.</p>'}`;
    if (html !== laatste) { laatste = html; $('[data-inhoud]').innerHTML = html; }
  };
  const haal = async () => {
    try {
      const st = await sync.getClassroomState(klas); if (weg) return;
      if ((st.activeLesson || '') !== les || (les && !inhoud)) { les = st.activeLesson || ''; inhoud = les ? await fetch(new URL(`../data/lessen/${les}.json`, import.meta.url)).then((r) => r.json()).catch(() => null) : null; }
      const d = await sync.live(klas, les || null); if (weg) return; data = d; fout = false;
    } catch (e) { if (e.oud) ouder = true; else fout = true; }
    if (!weg) teken();
  };
  guard($('[data-act=volg]'), async () => { const aan = data?.tot && Date.parse(data.tot) > Date.parse(data.nu); await sync.follow(klas, aan ? 0 : 60); toast(aan ? 'Volgen gestopt. Alles is gewist.' : 'Je volgt deze klas nu 60 minuten.'); await haal(); });
  $('[data-act=bord]').addEventListener('click', (e) => { bord = !bord; const b = e.currentTarget; b.setAttribute('aria-pressed', String(bord)); b.querySelector('span').textContent = bord ? 'Namen tonen' : 'Namen verbergen'; teken(); });
  $('[data-inhoud]').addEventListener('click', async (e) => { const b = e.target.closest('[data-hand]'); if (!b) return; b.disabled = true; await sync.handDown(b.dataset.hand); haal(); });
  await haal();
  klok = setInterval(() => { if (!document.hidden && !ouder) haal(); }, 5000);
  return { stop() { weg = true; clearInterval(klok); }, ververs: haal };
}
