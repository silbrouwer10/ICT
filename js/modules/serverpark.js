// Serverpark: "de cloud" staat gewoon ergens. Waar zet jij de datacenters neer?
//
// Een plan krijgt vier cijfers: snel, groen, geld en draagvlak. Alles hangt af van de buren op de kaart.
// De doelen worden uitgerekend met een plan dat echt bestaat, dus elk level is te halen.
//
// Starter    Twee datacenters, twee doelen.
// Pro        Drie datacenters, vier doelen, met zonnepanelen en restwarmte.
// Master     Het plan moet ook blijven werken bij droogte, windstil weer en grote drukte.
// Eindeloos  Steeds een nieuw landschap met strengere doelen.
//
// Leerdoelen: 23C-3, 23C-4, 23C-5, 21C-4, 21A-4.

import { defineModule, dots, pick, rnd, shuffle, starsFor } from '../core/game-kit.js';
import { icon } from '../core/icons.js';

const BR = 8; const HO = 6; const T = 90;
const DOEL = { snel: ['Snel', 'var(--c-cyan)'], groen: ['Groen', 'var(--c-volt)'], geld: ['Geld over', 'var(--c-amber)'], draag: ['Buren tevreden', 'var(--c-coral)'] };
const WEER = { droog: ['Droogte', 'De rivier staat laag. Koelen met water kan bijna niet.'], stil: ['Windstil', 'De molens staan stil. Je hebt andere groene stroom nodig.'], druk: ['Grote drukte', 'Iedereen kijkt de finale. Verre servers worden traag.'] };
const af = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const klem = (v) => Math.max(0, Math.min(100, Math.round(v)));

export function maakKaart() {
  const vak = Array.from({ length: BR * HO }, (_, i) => ({ i, x: i % BR, y: Math.floor(i / BR), wat: 'gras' }));
  let x = rnd(1, BR - 2); for (let y = 0; y < HO; y++) { vak[y * BR + x].wat = 'water'; if (y < HO - 1 && Math.random() < 0.5) { const nx = Math.max(0, Math.min(BR - 1, x + pick([-1, 1]))); vak[y * BR + nx].wat = 'water'; x = nx; } }
  const zet = (wat, n, ruimte) => { const plek = shuffle(vak.filter((v) => v.wat === 'gras')); for (const v of plek) { if (!n) break; if (vak.every((o) => o.wat !== wat || af(o, v) >= ruimte)) { v.wat = wat; n -= 1; } } };
  zet('stad', 2, 4); zet('dorp', 3, 2); zet('wind', 2, 3); zet('bos', 5, 1); return vak;
}

/** Cijfers voor een plan. Een datacenter is { i, zon, warm }. Geeft ook per datacenter uitleg. */
export function cijfers(kaart, plan, weer) {
  if (!plan.length) return { snel: 0, groen: 0, geld: 100, draag: 100, uitleg: [] };
  let groen = 0; let draag = 0; let geld = 100; const uitleg = plan.map((d) => {
    const v = kaart[d.i]; const buur = (w) => kaart.filter((o) => o.wat === w && af(o, v) === 1).length; const u = []; let g = 25; let b = 85;
    if (buur('wind')) { if (weer === 'stil') u.push([0, 'De molens staan nu stil']); else { g += 35; u.push([1, 'Stroom van de windmolens']); } } if (buur('water')) { if (weer === 'droog') { g -= 10; u.push([-1, 'Te weinig water om te koelen']); } else { g += 20; u.push([1, 'Koelen met water uit de rivier']); } }
    if (d.zon) { g += 22; u.push([1, 'Eigen zonnepanelen']); } if (buur('bos')) { b -= 22 * Math.min(2, buur('bos')); u.push([-1, 'Vlak naast het bos: dieren hebben last']); }
    if (buur('dorp')) { if (d.warm) { g += 15; b += 15; u.push([1, 'Warmte van de servers verwarmt het dorp']); } else { b -= 25; u.push([-1, 'Het dorp heeft last van het gezoem']); } } else if (d.warm) u.push([-1, 'Restwarmte werkt alleen naast een dorp']);
    const s = Math.min(...kaart.filter((o) => o.wat === 'stad').map((o) => af(o, v))); const grond = s === 1 ? 24 : s === 2 ? 16 : 9; geld -= grond + (d.zon ? 8 : 0) + (d.warm ? 8 : 0); u.push([s === 1 ? -1 : 1, s === 1 ? 'Dure grond bij de stad' : s === 2 ? 'Grond kost gemiddeld' : 'Goedkope grond']);
    groen += klem(g); draag += klem(b); return u;
  });
  const st = kaart.filter((o) => o.wat === 'stad' || o.wat === 'dorp'); const snel = st.reduce((n, o) => { const a = Math.min(...plan.map((d) => af(kaart[d.i], o))); return n + Math.max(0, 100 - (a - 1) * (weer === 'druk' ? 34 : 24)); }, 0) / st.length;
  return { snel: klem(snel), groen: klem(groen / plan.length), geld: klem(geld), draag: klem(draag / plan.length), uitleg };
}
const alle = (kaart, plan, weer) => [cijfers(kaart, plan), ...weer.map((w) => cijfers(kaart, plan, w))];
const KEYS = Object.keys(DOEL);
/** Zoekt een goed plan door steeds iets kleins te veranderen. */
export function besteplan(kaart, n, soort, weer = [], opties = true) {
  const vrij = kaart.filter((v) => v.wat === 'gras').map((v) => v.i); const waarde = (p) => { const c = alle(kaart, p, weer); return c.reduce((t, r) => { const w = soort.map((k) => r[k]); return t + Math.min(...w) * 2 + w.reduce((a, b) => a + b, 0) / w.length; }, 0); };
  let top = null; let topw = -1;
  for (let s = 0; s < 8; s++) {
    let p = shuffle(vrij).slice(0, n).map((i) => ({ i, zon: false, warm: false })); let w = waarde(p);
    for (let k = 0; k < 160; k++) { const q = p.map((d) => ({ ...d })); const d = pick(q); const r = Math.random(); if (r < 0.6 || !opties) { const i = pick(vrij); if (q.some((o) => o.i === i)) continue; d.i = i; } else if (r < 0.8) d.zon = !d.zon; else d.warm = !d.warm; const nw = waarde(q); if (nw >= w) { p = q; w = nw; } }
    if (w > topw) { top = p; topw = w; }
  }
  return top;
}
const TEKEN = {
  gras: '', water: '<rect width="90" height="90" fill="#2f9bdc"/><path d="M10 30q12-9 24 0t24 0 22 0M4 60q12-9 24 0t24 0 24 0" stroke="#fff" stroke-width="4" fill="none" opacity=".5"/>',
  stad: '<path d="M10 82V38h18v44zm20 0V14h22v68zm25 0V30h24v52z" fill="#e8eaff"/><path d="M35 22h4v6h-4zm8 0h4v6h-4zm-8 13h4v6h-4zm8 0h4v6h-4zm-8 13h4v6h-4zm8 0h4v6h-4zM15 46h4v6h-4zm45-8h5v6h-5zm9 0h5v6h-5zm-9 14h5v6h-5zm9 0h5v6h-5z" fill="#5b4bb3"/>',
  dorp: '<path d="M8 50 26 32l18 18v26H8zm38 6 17-17 17 17v22H46z" fill="#fdf4e3"/><path d="M3 52 26 28l23 24zm38 6 22-23 23 23z" fill="#d1573b"/><path d="M21 60h10v16H21zm37 4h10v14H58z" fill="#7a3a1e"/>',
  wind: '<path d="M42 84h6l-2-48h-2z" fill="#fff"/><g class="sp-wiek" fill="#fff"><path d="m45 36-5-32 9 4z"/><path d="m45 36 30 12-7 6z"/><path d="M45 36 20 57l1-9z"/></g><circle cx="45" cy="36" r="5" fill="#c9d2f5"/>',
  bos: '<path d="M26 74V60h6v14zm32 6V64h6v16z" fill="#6b3a1e"/><path d="M29 12 50 62H8zM61 24l22 42H39z" fill="#1c6b45"/><path d="M29 12 39 36H19z" fill="#2f8f5d"/>',
};
const DC = (d) => `<g class="sp-dc"><rect x="12" y="30" width="66" height="50" rx="6" fill="#171b3d" stroke="#c6f432" stroke-width="4"/><path d="M22 44h34M22 56h34M22 68h34" stroke="#8f9be0" stroke-width="5"/><circle cx="66" cy="44" r="4" fill="#c6f432"/><circle cx="66" cy="56" r="4" fill="#3ddcff"/><circle cx="66" cy="68" r="4" fill="#c6f432"/>${d.zon ? '<path d="M18 28 26 10h40l6 18z" fill="#3b6fe0" stroke="#fff" stroke-width="2"/><path d="M46 10v18M22 19h47" stroke="#fff" stroke-width="2"/>' : ''}${d.warm ? '<path d="M80 78c8-6 0-12 6-20" stroke="#ff6b6b" stroke-width="6" fill="none" stroke-linecap="round"/>' : ''}</g>`;

function bouw(g, { n, soort, weer = [], marge = 6, titel, tekst, extra = '', opties = true, klaar }) {
  const kaart = maakKaart(); const ideaal = besteplan(kaart, n, soort, weer, opties); const basis = cijfers(kaart, ideaal); const eis = Object.fromEntries(soort.map((k) => [k, Math.max(20, Math.floor((basis[k] - marge) / 5) * 5)]));
  const ramp = {}; weer.forEach((w) => { const c = cijfers(kaart, ideaal, w); ramp[w] = Object.fromEntries(soort.map((k) => [k, Math.max(10, Math.floor((c[k] - marge) / 5) * 5)])); });
  let plan = []; let kies = -1; let kijk = ''; let pogingen = 0; let bezig = false;
  g.root.innerHTML = `<div class="gk-head"><div>${extra}<h3>${titel}</h3><p>${tekst}</p></div><div data-d></div></div>
    <div class="sp"><div class="sp-kaart"><svg viewBox="0 0 ${BR * T} ${HO * T}" role="group" aria-label="Kaart">${kaart.map((v) => `<g class="sp-vak" data-v="${v.i}" data-wat="${v.wat}" ${v.wat === 'gras' ? 'role="button" tabindex="0"' : ''} transform="translate(${v.x * T} ${v.y * T})" aria-label="${{ gras: 'Vrije plek', water: 'Rivier', stad: 'Stad', dorp: 'Dorp', wind: 'Windmolens', bos: 'Bos' }[v.wat]} ${v.x + 1}, ${v.y + 1}"><rect width="90" height="90" fill="${(v.x + v.y) % 2 ? '#5aae6d' : '#63b976'}"/>${TEKEN[v.wat]}<g data-dc></g><rect class="rand" x="3" y="3" width="84" height="84" rx="10"/></g>`).join('')}</svg></div>
    <div class="sp-kant"><div class="sp-meters">${soort.map((k) => `<div class="gk-meter" data-m="${k}"><span>${DOEL[k][0]}<b></b></span><i style="--m:${DOEL[k][1]}"></i><em></em></div>`).join('')}</div>
    ${weer.length ? `<div class="sp-weer"><button type="button" data-w="" aria-pressed="true">Gewone dag</button>${weer.map((w) => `<button type="button" data-w="${w}" aria-pressed="false">${WEER[w][0]}</button>`).join('')}</div>` : ''}
    <div class="gk-panel sp-info" aria-live="polite"></div><button type="button" class="btn btn--primary" data-act="ok">${icon('check', { size: 18 })} Dien het plan in</button></div></div>`;
  const $ = (s) => g.root.querySelector(s); const doel = () => (kijk ? ramp[kijk] : eis);
  const paint = () => {
    const c = cijfers(kaart, plan, kijk); const e = doel();
    soort.forEach((k) => { const m = $(`[data-m="${k}"]`); const ok = plan.length === n && c[k] >= e[k]; m.querySelector('b').textContent = `${plan.length ? c[k] : 0} van ${e[k]}`; m.querySelector('i').style.setProperty('--v', (plan.length ? c[k] : 0) / 100); m.querySelector('em').style.left = `${e[k]}%`; m.classList.toggle('ok', ok); });
    g.root.querySelectorAll('[data-v]').forEach((v) => { const j = plan.findIndex((d) => d.i === Number(v.dataset.v)); v.querySelector('[data-dc]').innerHTML = j >= 0 ? DC(plan[j]) : ''; v.classList.toggle('is-kies', j >= 0 && j === kies); });
    $('.sp-kaart').dataset.weer = kijk; const d = plan[kies];
    $('.sp-info').innerHTML = d ? `<span class="gk-label">Dit datacenter</span><ul>${c.uitleg[kies].map(([p, t]) => `<li class="${p > 0 ? 'plus' : p < 0 ? 'min' : ''}">${t}</li>`).join('')}</ul>${opties ? `<div class="sp-op"><button type="button" class="btn" data-o="zon" aria-pressed="${d.zon}">Zonnepanelen</button><button type="button" class="btn" data-o="warm" aria-pressed="${d.warm}">Restwarmte</button></div>` : ''}<button type="button" class="btn" data-o="weg">${icon('trash-2', { size: 18 })} Weghalen</button>`
      : `<p>${plan.length < n ? `Klik op een vrije plek. Nog ${n - plan.length} te plaatsen.` : 'Klik op een datacenter om het te bekijken. Klik daarna op een andere plek om het te verplaatsen.'}</p>`;
    if (kijk) $('.sp-info').insertAdjacentHTML('afterbegin', `<p><b>${WEER[kijk][0]}.</b> ${WEER[kijk][1]}</p>`);
  };
  const klik = (i) => { if (bezig) return; const j = plan.findIndex((d) => d.i === i); if (j >= 0) kies = kies === j ? -1 : j; else if (plan.length < n) { plan.push({ i, zon: false, warm: false }); kies = plan.length - 1; } else if (kies >= 0) plan[kies].i = i; else { g.hint('Alles is geplaatst. Klik eerst op het datacenter dat je wilt verplaatsen.'); return; } g.audio.play('click'); paint(); };
  const vlak = $('.sp-kaart'); const doe = (e) => { const v = e.target.closest('[data-wat="gras"]'); if (v) { e.preventDefault(); klik(Number(v.dataset.v)); } }; g.on(vlak, 'click', doe); g.on(vlak, 'keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') doe(e); });
  g.on($('.sp-info'), 'click', (e) => { const b = e.target.closest('[data-o]'); if (!b || bezig) return; if (b.dataset.o === 'weg') { plan = plan.filter((_, j) => j !== kies); kies = -1; } else plan[kies][b.dataset.o] = !plan[kies][b.dataset.o]; g.audio.play('click'); paint(); });
  if (weer.length) g.on($('.sp-weer'), 'click', (e) => { const b = e.target.closest('[data-w]'); if (!b) return; kijk = b.dataset.w; g.root.querySelectorAll('[data-w]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); paint(); });
  g.on($('[data-act="ok"]'), 'click', () => {
    if (bezig) return; if (plan.length < n) { g.hint(`Plaats eerst nog ${n - plan.length} ${n - plan.length === 1 ? 'datacenter' : 'datacenters'}.`); return; } pogingen += 1;
    for (const w of ['', ...weer]) { const c = cijfers(kaart, plan, w); const e = w ? ramp[w] : eis; const k = soort.find((q) => c[q] < e[q]); if (k) { if (w !== kijk && weer.length) $(`[data-w="${w}"]`).click(); g.wrong(`${w ? `Bij ${WEER[w][0].toLowerCase()} gaat het mis: ` : ''}${{ snel: 'sommige plaatsen zitten te ver van een datacenter. Spreid ze meer.', groen: 'te weinig schone stroom of koeling. Kijk naar de molens en de rivier.', geld: 'het plan is te duur. Grond bij de stad en extra spullen kosten geld.', draag: 'de buren zijn boos. Blijf weg van het bos, of geef een dorp iets terug.' }[k]}`); return klaar.mis?.(); } }
    bezig = true; g.good('Goedgekeurd. De eerste servers gaan aan.', $('.sp-kaart')); vlak.classList.add('is-aan'); g.after(2300, () => klaar(pogingen)); return undefined;
  }); paint();
}
const reeks = (lijst, einde) => (g) => { let i = 0; let mis = 0; const volgende = () => { bouw(g, { ...lijst[i], extra: `<span class="gk-label">Opdracht ${i + 1} van ${lijst.length}</span>`, klaar: (p) => { mis += p - 1; i += 1; if (i < lijst.length) volgende(); else g.finish({ score: 100 - mis * 6, stars: starsFor(mis, 5), ...einde }); } }); g.root.querySelector('[data-d]').innerHTML = dots(lijst.length, i); }; volgende(); };
const starter = reeks([
  { n: 1, soort: ['snel'], marge: 2, opties: false, titel: 'Waar staat jouw filmpje?', tekst: 'Alles in "de cloud" staat op een computer in een echt gebouw: een datacenter. Hoe dichter bij de mensen, hoe sneller. Zoek een goede plek.' },
  { n: 2, soort: ['snel', 'groen'], marge: 8, opties: false, titel: 'Snel en groen', tekst: 'Servers gebruiken veel stroom en worden heet. Naast windmolens krijgen ze schone stroom. Naast de rivier kun je ze koelen.' },
  { n: 2, soort: ['snel', 'groen', 'draag'], marge: 9, opties: false, titel: 'En de buren?', tekst: 'Niemand wil een zoemend gebouw naast zijn huis of in het bos. Vind een plek waar iedereen mee kan leven.' },
], { titel: 'De cloud staat op de grond', tekst: 'Je filmpjes, foto’s en games staan in echte gebouwen, met echte buren.', geleerd: 'Elke video en elke vraag aan AI kost stroom en koeling. Waar een datacenter staat, maakt dus uit.' });
const pro = reeks([
  { n: 2, soort: KEYS, marge: 8, titel: 'Nu telt het geld ook', tekst: 'Klik op een datacenter voor extra opties. Zonnepanelen kosten geld. Met restwarmte verwarm je een dorp dat ernaast ligt.' },
  { n: 3, soort: KEYS, marge: 8, titel: 'Drie gebouwen, vier wensen', tekst: 'Alles tegelijk perfect kan niet. Zoek een plan waar elk streepje gehaald wordt.' },
], { titel: 'Goed gepland', tekst: 'Je vond een plan waar niemand alles krijgt, maar iedereen genoeg.', geleerd: 'Zo werkt het echt ook: gemeenten wegen snelheid, natuur, geld en bewoners tegen elkaar af.' });
const master = reeks([{ n: 3, soort: KEYS, weer: Object.keys(WEER), marge: 8, titel: 'Bestand tegen een slechte dag', tekst: 'De gemeente wil een plan dat ook werkt bij droogte, zonder wind en bij grote drukte. Bekijk elke dag met de knoppen en pas je plan aan.' }], { titel: 'Een plan dat blijft staan', tekst: 'Jouw datacenters draaien door, ook als het tegenzit.', geleerd: 'Reken bij techniek nooit alleen op de beste dag. Spreiden en een reserveplan maken je minder kwetsbaar.' });
function eindeloos(g) { let r = 0; let hart = 3; const next = () => { const klaar = (p) => { r += 1; next(); return p; }; klaar.mis = () => { hart -= 1; const l = g.root.querySelector('.gk-label'); if (l) l.textContent = `Landschap ${r + 1} · ${hart} kansen over`; if (hart <= 0) g.after(2200, () => g.finish({ score: r * 12, stars: r >= 6 ? 3 : r >= 3 ? 2 : r ? 1 : 0, titel: `${r} ${r === 1 ? 'landschap' : 'landschappen'} gepland`, tekst: 'De gemeente zoekt nu een andere planner. Tot de volgende keer.', geleerd: 'Kijk eerst welke meter het verst van zijn streepje staat. Los die op en kijk dan pas naar de rest.' })); }; bouw(g, { n: r < 2 ? 2 : 3, soort: r ? KEYS : ['snel', 'groen', 'draag'], marge: Math.max(3, 11 - r), titel: 'Nieuw landschap', tekst: 'Haal alle streepjes. Een afgekeurd plan kost een kans.', extra: `<span class="gk-label">Landschap ${r + 1} · ${hart} kansen over</span>`, klaar }); }; next(); }
export default defineModule({ css: 'serverpark', levels: { starter, pro, master, eindeloos } });
