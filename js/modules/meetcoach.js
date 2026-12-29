// Meetcoach: meet je hobby, haal de meetfout eruit en voorspel wat er komt. En vraag de goede mensen.
//
// Starter    Vind de meetfout in de grafiek en sleep je voorspelling voor week 9.
// Pro        Een enquête: van welke groepen vraag je hoeveel leerlingen?
// Master     Allebei, met twee meetfouten en scheve groepen.
// Eindeloos  Om en om. Drie levens.
//
// Leerdoelen: 21C-1, 21C-2, 21C-4, 21B-5. De inhoud per hobby staat in js/data/werelden.js.

import { defineModule, dots, pick, shuffle, starsFor } from '../core/game-kit.js';
import { dingSVG, metHobby, mijnWerelden } from '../core/voorkeur.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';

const nl = (n) => String(Math.round(n * 10) / 10).replace('.', ',');

/** Acht weken meten met een rustige lijn en een of twee missers. */
export function reeksVan(m, missers = 1) {
  const lijn = (i) => m.begin + m.stap * i; const ruis = Math.abs(m.stap) * 0.35;
  const fout = missers > 1 ? pick([[1, 4], [1, 5], [2, 5], [2, 6], [3, 6]]) : [pick([1, 2, 3, 4, 5, 6])]; // nooit naast elkaar, dan lijkt het een trend
  const top = Math.max(lijn(0), lijn(8)); const sprong = Math.max(Math.abs(m.stap) * 7, top * 0.35);
  return { fout, doel: lijn(8), punten: Array.from({ length: 8 }, (_, i) => lijn(i) + (fout.includes(i) ? sprong : (Math.random() * 2 - 1) * ruis)) };
}

function meten(g, w, { kop, stip, missers = 1, klaar, mis }) {
  const m = w.meet; const r = reeksVan(m, missers); const weg = new Set(); const over = Math.abs(m.stap) * 1.3;
  const alle = [...r.punten, r.doel]; const hoog = Math.max(...alle); const laag = Math.min(...alle); const pad = (hoog - laag) * 0.15; const lo = Math.max(0, laag - pad); const hi = hoog + pad;
  const X = (i) => 70 + i * 68; const Y = (v) => 300 - ((v - lo) / (hi - lo)) * 260; let gok = (lo + hi) / 2; let fase = 'fout'; let sleept = false;
  const root = g.vlak();
  root.innerHTML = `<div class="gk-head"><div><span class="gk-label">${esc(kop)}</span><h3>${esc(m.wat)}</h3><p data-uitleg></p></div><div>${stip}</div></div>
    <div class="mc"><svg class="mc-graf" viewBox="0 0 660 350" role="group" aria-label="Grafiek met ${esc(m.wat)} per week"></svg><div class="mc-kant"><div class="mc-ding">${dingSVG(w.id, 72)}</div><div data-kant></div></div></div>`;
  const svg = root.querySelector('.mc-graf'); const kant = root.querySelector('[data-kant]'); const uitleg = root.querySelector('[data-uitleg]');
  const teken = (lijn = false) => {
    svg.innerHTML = `${[0, 0.25, 0.5, 0.75, 1].map((f) => { const v = lo + (hi - lo) * f; return `<path d="M50 ${Y(v)}H640" class="mc-lijn"/><text x="44" y="${Y(v) + 5}" text-anchor="end">${nl(v)}</text>`; }).join('')}
      ${Array.from({ length: 9 }, (_, i) => `<text x="${X(i)}" y="334" text-anchor="middle">${i === 0 ? 'week 1' : i + 1}</text>`).join('')}
      ${lijn ? `<path d="M${X(0)} ${Y(m.begin)}L${X(8)} ${Y(r.doel)}" class="mc-trend"/>` : ''}
      ${r.punten.map((v, i) => `<g class="mc-punt ${weg.has(i) ? 'is-weg' : ''}" ${fase === 'fout' && !weg.has(i) ? `role="button" tabindex="0" data-i="${i}"` : ''} aria-label="week ${i + 1}: ${nl(v)} ${esc(m.eenheid)}"><circle cx="${X(i)}" cy="${Y(v)}" r="24" fill="transparent"/><circle cx="${X(i)}" cy="${Y(v)}" r="10" class="mc-stip"/></g>`).join('')}
      ${fase === 'gok' ? `<path d="M${X(8)} 40V300" class="mc-spoor"/><g class="mc-gok"><circle cx="${X(8)}" cy="${Y(gok)}" r="26" fill="transparent"/><circle cx="${X(8)}" cy="${Y(gok)}" r="15"/><text x="${X(8)}" y="${Y(gok) - 24}" text-anchor="middle">${nl(gok)}</text></g>` : ''}`;
  };
  const naarGok = () => {
    fase = 'gok'; uitleg.textContent = `De data is schoon. Wat verwacht jij in week 9? Sleep de paarse stip omhoog of omlaag.`;
    kant.innerHTML = `<label class="mc-schuif">Mijn voorspelling<input type="range" min="${lo}" max="${hi}" step="${(hi - lo) / 200}" value="${gok}"><output>${nl(gok)} ${esc(m.eenheid)}</output></label><button type="button" class="btn btn--primary btn--lg" data-act="gok">${icon('check', { size: 20 })} Dit verwacht ik</button>`; teken();
  };
  const zet = (v) => { gok = Math.min(hi, Math.max(lo, v)); const s = kant.querySelector('input'); if (s) { s.value = gok; kant.querySelector('output').textContent = `${nl(gok)} ${m.eenheid}`; } teken(); };
  uitleg.textContent = missers > 1 ? `Acht weken gemeten in ${m.eenheid}. Twee metingen kunnen niet kloppen. Tik ze aan.` : `Acht weken gemeten in ${m.eenheid}. Eén meting kan niet kloppen. Tik hem aan.`;
  kant.innerHTML = '<p class="mc-tip">Kijk naar de lijn die de meeste punten samen maken. Welk punt doet niet mee?</p>'; teken();
  const kies = (i) => {
    if (fase !== 'fout' || weg.has(i)) return;
    if (!r.fout.includes(i)) { mis(); g.wrong(`Week ${i + 1} past bij de weken ernaast. Zoek een punt dat ineens ver weg ligt.`); return; }
    weg.add(i); teken();
    if (weg.size < r.fout.length) { g.good('Goed gezien. Er zit er nog één in.'); return; }
    g.good(`Klopt. ${m.fout} Zo'n meting haal je weg, maar je schrijft wel op waarom.`); fase = 'wacht'; g.after(1700, naarGok);
  };
  g.on(svg, 'click', (e) => { const p = e.target.closest('[data-i]'); if (p) kies(Number(p.dataset.i)); });
  g.on(svg, 'keydown', (e) => { const p = e.target.closest('[data-i]'); if (p && ['Enter', ' '].includes(e.key)) { e.preventDefault(); kies(Number(p.dataset.i)); } });
  const hoogte = (e) => { const b = svg.getBoundingClientRect(); zet(lo + ((300 - ((e.clientY - b.top) / b.height) * 350) / 260) * (hi - lo)); };
  g.on(svg, 'pointerdown', (e) => { if (fase === 'gok' && e.target.closest('.mc-gok')) { sleept = true; svg.setPointerCapture(e.pointerId); } }); g.on(svg, 'pointermove', (e) => { if (sleept) hoogte(e); }); g.on(svg, 'pointerup', () => { sleept = false; }); g.on(svg, 'pointercancel', () => { sleept = false; });
  g.on(kant, 'input', (e) => zet(Number(e.target.value)));
  g.on(kant, 'click', (e) => {
    if (!e.target.closest('[data-act=gok]') || fase !== 'gok') return; const ver = Math.abs(gok - r.doel);
    if (ver > over) { mis(); g.wrong(`Leg je vinger langs de punten en trek de lijn door. Jouw stip ligt nu te ${gok > r.doel ? 'hoog' : 'laag'}.`); return; }
    fase = 'klaar'; teken(true); g.good(`Sterk. De lijn komt uit op ongeveer ${nl(r.doel)} ${m.eenheid}. Een voorspelling is nooit zeker, want je kunt ook ziek worden of een topdag hebben.`, svg); g.after(2600, klaar);
  });
}

const PLEK = [['Je eigen vrienden', 0.95], ['De kantine', 0.45], ['De bieb', 0.25], ['Het plein', 0.55]];
function vragen(g, w, { kop, stip, scheef = false, klaar, mis }) {
  const maten = shuffle(scheef ? [50, 30, 15, 5] : [40, 30, 20, 10]); const groep = PLEK.map(([t, ja], i) => ({ t, ja, n: maten[i], vraag: i ? 0 : 20 })); const B = 20;
  const echt = groep.reduce((s, x) => s + x.n * x.ja, 0); let bezig = false;
  const root = g.vlak();
  root.innerHTML = `<div class="gk-head"><div><span class="gk-label">${esc(kop)}</span><h3>Hoeveel van de 100 brugklassers willen ${esc(w.doe)}?</h3><p>Je hebt tijd om 20 leerlingen te vragen. Nu vraag je alleen je eigen vrienden. Verdeel je 20 vragen eerlijk over de groepen. Elk stipje is een leerling.</p></div><div>${stip}</div></div>
    <div class="mc-groepen">${groep.map((x, i) => `<div class="mc-groep"><b>${esc(x.t)}</b><div class="mc-stippen" role="img" aria-label="${x.n} leerlingen">${'<i></i>'.repeat(x.n)}</div><label>Vragen<input type="range" min="0" max="20" value="${x.vraag}" data-g="${i}" aria-label="Aantal vragen ${esc(x.t.toLowerCase())}"><output>${x.vraag}</output></label></div>`).join('')}</div>
    <div class="gk-bar"><b class="mc-saldo" role="status"></b><span class="spacer"></span><button type="button" class="btn btn--primary btn--lg" data-act="vraag">${icon('users', { size: 20 })} Vraag het</button></div><div class="mc-uit" hidden></div>`;
  const verf = () => { const som = groep.reduce((s, x) => s + x.vraag, 0); root.querySelectorAll('.mc-groep').forEach((el, i) => { el.querySelector('output').textContent = groep[i].vraag; el.querySelectorAll('.mc-stippen i').forEach((s, k) => s.classList.toggle('is-gevraagd', k < groep[i].vraag)); }); root.querySelector('.mc-saldo').textContent = som === B ? 'Je 20 vragen zijn verdeeld' : som > B ? `${som - B} te veel` : `Nog ${B - som} te verdelen`; return som; };
  g.on(root, 'input', (e) => { const s = e.target.closest('[data-g]'); if (!s || bezig) return; const x = groep[Number(s.dataset.g)]; x.vraag = Math.min(Number(s.value), x.n); s.value = x.vraag; verf(); });
  g.on(root, 'click', (e) => {
    if (!e.target.closest('[data-act=vraag]') || bezig) return; if (verf() !== B) { g.hint('Verdeel precies 20 vragen. Haal ergens iets weg of doe er iets bij.'); return; }
    const uitkomst = groep.reduce((s, x) => s + x.vraag * x.ja, 0) / B * 100; const ver = Math.abs(uitkomst - echt); const el = root.querySelector('.mc-uit'); el.hidden = false;
    const eerlijk = groep.every((x) => Math.abs(x.vraag - x.n / 5) <= 1);
    el.innerHTML = `<div><small>Jouw enquête zegt</small><b>${Math.round(uitkomst)}</b></div>${eerlijk ? `<div><small>Iedereen gevraagd</small><b>${Math.round(echt)}</b></div>` : ''}`;
    if (eerlijk) { bezig = true; g.good(`Raak. Je zit er ${Math.round(ver)} naast en je hebt maar 20 mensen gevraagd. Grote groepen kregen meer vragen, kleine minder.`, el); g.after(2800, klaar); return; }
    mis(); const veel = [...groep].sort((a, b) => (b.vraag - b.n / 5) - (a.vraag - a.n / 5))[0]; const weinig = [...groep].sort((a, b) => (a.vraag - a.n / 5) - (b.vraag - b.n / 5))[0];
    g.wrong(`Te veel vragen bij: ${veel.t.toLowerCase()}. Te weinig bij: ${weinig.t.toLowerCase()}. ${veel === groep[0] ? 'Die houden vaak van dezelfde dingen als jij. Zo lijkt het populairder dan het is.' : 'Tel de stipjes. Een groep die twee keer zo groot is, verdient twee keer zoveel vragen.'}`);
  }); verf();
}

const reeks = (stappen, geleerd) => (g) => metHobby(g, () => {
  const w = mijnWerelden(stappen.length); let i = 0; let fouten = 0;
  const volgende = () => {
    if (i === stappen.length) { g.finish({ score: 100 - fouten * 8, stars: starsFor(fouten), titel: 'Goed gemeten', tekst: fouten ? `${fouten} keer mis en toch gevonden.` : 'Geen enkele misser.', geleerd }); return; }
    const [f, o] = stappen[i]; f(g, w[i], { ...o, kop: `${w[i].label}, opdracht ${i + 1} van ${stappen.length}`, stip: dots(stappen.length, i), klaar: () => { i += 1; volgende(); }, mis: () => { fouten += 1; } });
  }; volgende();
});

export default defineModule({
  css: 'meetcoach',
  levels: {
    starter: reeks([[meten], [meten], [meten]], 'Eén gekke meting kan je hele conclusie verpesten. Topsporters en trainers kijken daarom eerst of de data klopt.'),
    pro: reeks([[vragen], [vragen], [meten]], 'Vraag je alleen je eigen groep, dan krijg je een scheef beeld. Dat heet een steekproef die niet klopt.'),
    master: reeks([[meten, { missers: 2 }], [vragen, { scheef: true }], [meten, { missers: 2 }], [vragen, { scheef: true }]], 'Data is nooit de hele waarheid. Vraag altijd: wie is er gemeten, wie niet, en hoe?'),
    eindeloos: (g) => metHobby(g, () => {
      let i = 0; let levens = 3; const lijst = mijnWerelden(36);
      const volgende = () => { const w = lijst[i % 36]; (i % 3 === 2 ? vragen : meten)(g, w, { missers: i > 3 ? 2 : 1, scheef: i > 4, kop: `${w.label}, opdracht ${i + 1}`, stip: `<b data-levens>Nog ${levens} ${levens === 1 ? 'leven' : 'levens'}</b>`, klaar: () => { i += 1; volgende(); }, mis: () => { levens -= 1; const l = g.root.querySelector('[data-levens]'); if (l) l.textContent = `Nog ${levens} ${levens === 1 ? 'leven' : 'levens'}`; if (levens <= 0) g.finish({ score: i, stars: i >= 9 ? 3 : i >= 5 ? 2 : i ? 1 : 0, titel: `${i} ${i === 1 ? 'opdracht' : 'opdrachten'} gehaald`, tekst: 'Je levens zijn op.', geleerd: 'Met veel metingen achter elkaar zie je pas echt een lijn.' }); } }); };
      volgende();
    }),
  },
});
