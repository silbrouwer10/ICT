// Data Detective: van een berg cijfers naar een antwoord waar je op kunt vertrouwen.
//
// Starter    Vier vragen over de kantine. Kies de goede kolommen, kijk naar de grafiek en klik het antwoord aan.
// Pro        Vieze data. Zoek de fouten in de tabel en repareer ze. De winnaar verandert ervan.
// Master     Eerst zelf liegen met een grafiek, daarna de grafieken van anderen eerlijk maken.
// Eindeloos  Steeds nieuwe cijfers en een nieuwe vraag.
//
// Leerdoelen: 21C-3, 21C-6, 22A-6, 21B-6, 21C-4.

import { defineModule, dots, pick, rnd, shuffle, starsFor } from '../core/game-kit.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';

// ---------- staafgrafiek
const nl = (n) => String(Math.round(n * 10) / 10).replace('.', ',');
function staven(data, { min = 0, klik = false, kleur = '#7c5cff', lijn = false, eenheid = '' } = {}) {
  const B = 600; const H = 300; const top = Math.max(...data.map((d) => d[1])); const bereik = (top - min) || 1; const max = min + bereik * 1.12; const y = (v) => 250 - Math.max(0, (v - min) / (max - min)) * 220; const w = (B - 60) / data.length;
  const streep = [0, 0.5, 1].map((t) => { const v = min + (max - min) * t; return `<path d="M50 ${y(v)}H${B - 6}" class="as"/><text x="44" y="${y(v) + 4}" text-anchor="end" class="as-t">${nl(v)}</text>`; }).join('');
  const kolom = data.map(([naam, v], i) => { const x = 56 + i * w; const h = 250 - y(v); return `<g ${klik ? `class="dt-staaf" data-b="${esc(naam)}" role="button" tabindex="0" aria-label="${esc(naam)}: ${nl(v)}"` : ''}><rect x="${x}" y="20" width="${w}" height="260" fill="transparent"/>${lijn ? '' : `<rect class="bar" x="${x + w * 0.14}" y="${y(v)}" width="${w * 0.72}" height="${Math.max(2, h)}" rx="5" fill="${kleur}"/>`}<text x="${x + w / 2}" y="${y(v) - 7}" text-anchor="middle" class="w">${nl(v)}${eenheid}</text><text x="${x + w / 2}" y="270" text-anchor="middle" class="n">${esc(naam)}</text></g>`; }).join('');
  const pad = lijn ? `<path d="M${data.map(([, v], i) => `${56 + i * w + w / 2} ${y(v)}`).join('L')}" fill="none" stroke="${kleur}" stroke-width="5" stroke-linejoin="round"/>${data.map(([, v], i) => `<circle cx="${56 + i * w + w / 2}" cy="${y(v)}" r="6" fill="${kleur}"/>`).join('')}` : '';
  return `<svg class="dt-graf" viewBox="0 0 ${B} ${H}" role="group" aria-label="Grafiek">${streep}${pad}${kolom}</svg>`;
}

// ---------- Starter en eindeloos
const KOL = { snack: ['Tosti', 'Appel', 'Broodje', 'Muffin', 'Soep'], dag: ['ma', 'di', 'wo', 'do', 'vr'], leerjaar: ['klas 1', 'klas 2', 'klas 3'] };
const DAG = { ma: 'maandag', di: 'dinsdag', wo: 'woensdag', do: 'donderdag', vr: 'vrijdag' };
const maakData = () => { const s = Object.fromEntries(Object.entries(KOL).map(([k, v]) => [k, Object.fromEntries(v.map((x) => [x, 0.5 + Math.random()]))])); return Array.from({ length: 60 }, () => { const r = { snack: pick(KOL.snack), dag: pick(KOL.dag), leerjaar: pick(KOL.leerjaar) }; r.aantal = Math.max(1, Math.round(6 * s.snack[r.snack] * s.dag[r.dag] * s.leerjaar[r.leerjaar] * (0.7 + Math.random() * 0.6))); return r; }); };
export function groep(data, { x, meet, filter }) { const rij = data.filter((r) => !filter || Object.values(r).includes(filter)); return KOL[x].map((k) => { const g = rij.filter((r) => r[x] === k); const som = g.reduce((n, r) => n + r.aantal, 0); return [k, meet === 'som' ? som : meet === 'gem' ? (g.length ? som / g.length : 0) : g.length]; }); }
const VRAAG = [
  { q: { x: 'snack', meet: 'som', filter: '' }, t: 'Welke snack is in totaal het meest verkocht?' }, { q: { x: 'dag', meet: 'som', filter: '' }, t: 'Op welke dag worden in totaal de meeste snacks verkocht?' },
  { q: { x: 'snack', meet: 'som' }, f: 'dag', t: (f) => `Welke snack is op ${DAG[f]} in totaal het meest verkocht?` }, { q: { x: 'leerjaar', meet: 'gem', filter: '' }, laag: true, t: 'Welk leerjaar koopt gemiddeld het minst per bestelling?' },
  { q: { x: 'dag', meet: 'som' }, f: 'snack', t: (f) => `Op welke dag moet de kantine de meeste ${{ Tosti: 'tosti’s', Appel: 'appels', Broodje: 'broodjes', Muffin: 'muffins', Soep: 'soep' }[f]} klaarzetten?` }, { q: { x: 'leerjaar', meet: 'aantal', filter: '' }, t: 'Welk leerjaar plaatst de meeste bestellingen?' }, { q: { x: 'dag', meet: 'gem' }, f: 'leerjaar', t: (f) => `Op welke dag zijn de bestellingen van ${f} gemiddeld het grootst?` },
];
const maakVraag = (v) => { for (;;) { const data = maakData(); const q = { ...v.q }; if (v.f) q.filter = pick(KOL[v.f]); const s = groep(data, q).sort((a, b) => (v.laag ? a[1] - b[1] : b[1] - a[1])); if (s.every((x) => x[1] > 0) && Math.abs(s[0][1] - s[1][1]) > s[0][1] * 0.08) return { data, q, laag: v.laag, tekst: v.f ? v.t(q.filter) : v.t, goed: s[0][0] }; } };
function vragen(g, lijst, einde) {
  let i = 0; let mis = 0; let v; let st; let bezig = false;
  g.root.innerHTML = `<div class="gk-head"><div><span class="gk-label" data-nr></span><h3 data-vraag></h3><p>In de tabel staan 60 bestellingen. Kies wat je wilt zien. Klik daarna in de grafiek op het antwoord.</p></div><div data-d></div></div>
    <div class="dt"><div class="dt-tabel"></div><div class="dt-werk"><div class="dt-kies">
      <label>Een staaf per<select data-k="x"><option value="snack">snack</option><option value="dag">dag</option><option value="leerjaar">leerjaar</option></select></label>
      <label>De hoogte is<select data-k="meet"><option value="aantal">aantal bestellingen</option><option value="som">aantal snacks samen</option><option value="gem">gemiddeld per bestelling</option></select></label>
      <label>Tel alleen<select data-k="filter"><option value="">alles</option>${Object.values(KOL).map((k) => `<optgroup label="${k === KOL.dag ? 'Dag' : k === KOL.snack ? 'Snack' : 'Leerjaar'}">${k.map((x) => `<option value="${x}">${DAG[x] || x}</option>`).join('')}</optgroup>`).join('')}</select></label></div><div data-g></div></div></div>`;
  const $ = (s) => g.root.querySelector(s); const paint = () => { $('[data-g]').innerHTML = staven(groep(v.data, st), { klik: true }); };
  const nieuw = () => { v = lijst(i); st = { x: 'leerjaar', meet: 'aantal', filter: '' }; g.root.querySelectorAll('select').forEach((s) => { s.value = st[s.dataset.k]; }); $('[data-vraag]').textContent = v.tekst; $('[data-nr]').textContent = einde.nr(i, mis); if (einde.n) $('[data-d]').innerHTML = dots(einde.n, i); $('.dt-tabel').innerHTML = `<table><thead><tr><th>snack</th><th>dag</th><th>leerjaar</th><th>aantal</th></tr></thead><tbody>${v.data.map((r) => `<tr><td>${r.snack}</td><td>${r.dag}</td><td>${r.leerjaar}</td><td>${r.aantal}</td></tr>`).join('')}</tbody></table>`; paint(); };
  g.root.querySelectorAll('select').forEach((s) => g.on(s, 'change', () => { if (bezig) return; st[s.dataset.k] = s.value; g.audio.play('click'); paint(); }));
  const kies = (e) => { const b = e.target.closest('[data-b]'); if (!b || bezig) return; const naam = b.dataset.b;
    const tip = st.x !== v.q.x ? `Je hebt nu een staaf per ${st.x}. De vraag gaat over een ${v.q.x}.` : st.filter !== v.q.filter ? (v.q.filter ? `De vraag gaat alleen over ${DAG[v.q.filter] || v.q.filter.toLowerCase()}. Je telt nu iets anders mee.` : 'Je telt nu maar een deel van de tabel mee.') : st.meet !== v.q.meet ? { som: 'Let op "in totaal". Eén bestelling kan uit meer snacks bestaan.', gem: 'De vraag gaat over het gemiddelde per bestelling.', aantal: 'De vraag gaat over het aantal bestellingen, niet over het aantal snacks.' }[v.q.meet] : naam !== v.goed ? (v.laag ? 'De grafiek klopt. Zoek nu de laagste staaf.' : 'De grafiek klopt. Zoek nu de hoogste staaf.') : '';
    if (tip) { mis += 1; $('[data-nr]').textContent = einde.nr(i, mis); g.wrong(tip); if (einde.op?.(i, mis)) { bezig = true; g.after(2600, () => einde.klaar(i, mis)); } return; }
    bezig = true; b.classList.add('is-goed'); g.good(`Klopt: ${DAG[naam] || naam}. Je data geeft bewijs.`, b); i += 1; g.after(1900, () => { bezig = false; if (einde.n && i >= einde.n) einde.klaar(i, mis); else nieuw(); }); };
  g.on($('[data-g]'), 'click', kies); g.on($('[data-g]'), 'keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); kies(e); } }); nieuw();
}
const starter = (g) => vragen(g, (i) => maakVraag(VRAAG[i]), { n: 4, nr: (i) => `Vraag ${i + 1} van 4`, klaar: (i, mis) => g.finish({ score: 100 - mis * 7, stars: starsFor(mis, 4), titel: 'De kantine weet genoeg', tekst: 'Zestig losse regels zeggen niets. Met de goede kolommen zie je het antwoord in één oogopslag.', geleerd: 'Bedenk eerst precies wat de vraag is: per wat, wat meet je, en welke rijen tellen mee? Kies dan pas je grafiek.' }) });
const eindeloos = (g) => vragen(g, () => maakVraag(pick(VRAAG)), { nr: (i, mis) => `Vraag ${i + 1} · ${Math.max(0, 3 - mis)} kansen over`, op: (i, mis) => mis >= 3, klaar: (i) => g.finish({ score: i * 10, stars: i >= 9 ? 3 : i >= 5 ? 2 : i ? 1 : 0, titel: `${i} ${i === 1 ? 'vraag' : 'vragen'} opgelost`, tekst: 'Lees de vraag woord voor woord. "Gemiddeld" en "in totaal" zijn heel verschillende dingen.', geleerd: 'Een analist stelt eerst de vraag scherp en opent dan pas de tabel.' }) });

// ---------- Pro: opschonen
const VUIL = [
  { t: 'Welk team is het snelst op de 60 meter?', kop: ['team', 'loper', 'tijd (s)'], cat: ['Rood', 'Blauw', 'Geel'], laag: true, gewoon: 'Een brugklasser loopt de 60 meter in ongeveer 9 tot 13 seconden.',
    rij: [['Rood', 'nr. 4', '10,1'], ['Blauw', 'nr. 7', '9,6'], ['Geel', 'nr. 2', '11,3'], ['Rood', 'nr. 9', '102'], ['blouw', 'nr. 3', '9,9'], ['Geel', 'nr. 5', '1,2'], ['Blauw', 'nr. 8', '10,3'], ['Rood', 'nr. 1', '10,6'], ['Blauw', 'nr. 7', '9,6'], ['Geel', 'nr. 6', '10,9'], ['Rood', 'nr. 12', 'gevallen'], ['geel ', 'nr. 10', '11,6']],
    fout: { '3,2': ['d10', 'Hier ontbreekt de komma: 102 hoort 10,2 te zijn.'], '4,0': ['c:Blauw', 'Een typefout. De computer ziet "blouw" als een apart team.'], '5,2': ['leeg', '1,2 seconde kan niet. Je weet de echte tijd niet, dus maak je hem leeg.'], '8,*': ['rij', 'Nummer 7 staat er twee keer in.'], '10,2': ['leeg', 'Tekst in een kolom met getallen. Daar kan de computer niet mee rekenen.'], '11,0': ['c:Geel', 'Kleine letter en een spatie. Voor de computer is dat een ander team.'] } },
  { t: 'In welke klas kijken ze het langst op een scherm?', kop: ['klas', 'antwoord', 'uren per dag'], cat: ['1A', '1B', '1C'], gewoon: 'Er zitten 24 uur in een dag. De meeste mensen vulden tussen 1 en 8 uur in.',
    rij: [['1A', 'nr. 1', '3'], ['1B', 'nr. 2', '4,5'], ['1C', 'nr. 3', '4'], ['A1', 'nr. 4', '2,5'], ['1B', 'nr. 5', '180'], ['1C', 'nr. 6', '26'], ['1A', 'nr. 7', '3,5'], ['1B', 'nr. 8', '5'], ['1C', 'nr. 9', '5,5'], ['1C', 'nr. 9', '5,5'], ['1a', 'nr. 10', '4'], ['1B', 'nr. 11', '-2'], ['1C', 'nr. 12', '6']],
    fout: { '3,0': ['c:1A', 'A1 en 1A zijn dezelfde klas.'], '4,2': ['d60', '180 zijn minuten. Gedeeld door 60 is dat 3 uur.'], '5,2': ['leeg', '26 uur past niet in een dag.'], '9,*': ['rij', 'Antwoord nummer 9 staat er dubbel in.'], '10,0': ['c:1A', 'Kleine letter. De computer maakt er een aparte klas van.'], '11,2': ['leeg', 'Minder dan nul uur bestaat niet.'] } },
];
const getal = (s) => (/^-?[\d,]+$/.test(s) ? Number(s.replace(',', '.')) : NaN);
function pro(g) {
  let ronde = 0; let mis = 0; const start = () => {
    const c = VUIL[ronde]; const rij = c.rij.map((r) => [...r]); const weg = new Set(); const klaar = new Set(); let sel = null; let bezig = false; const nF = Object.keys(c.fout).length;
    g.root.innerHTML = `<div class="gk-head"><div><span class="gk-label">Onderzoek ${ronde + 1} van 2</span><h3>${c.t}</h3><p>De grafiek ziet er vreemd uit, want er zitten ${nF} fouten in de tabel. Klik op een vakje dat niet klopt en kies hoe je het oplost. ${c.gewoon}</p></div><div>${dots(2, ronde)}</div></div>
      <div class="dt"><div class="dt-tabel dt-tabel--vuil"></div><div class="dt-werk"><div class="dt-fix gk-panel" aria-live="polite"></div><span class="gk-label">Gemiddelde per ${c.kop[0]}</span><div data-g></div></div></div>`;
    const $ = (s) => g.root.querySelector(s);
    const paint = () => {
      $('.dt-tabel').innerHTML = `<table><thead><tr>${c.kop.map((k) => `<th>${k}</th>`).join('')}</tr></thead><tbody>${rij.map((r, i) => (weg.has(i) ? '' : `<tr>${r.map((v, j) => `<td><button type="button" data-c="${i},${j}" class="${sel === `${i},${j}` ? 'is-sel' : ''} ${klaar.has(`${i},${j}`) ? 'is-ok' : ''}">${esc(v) || '<i>leeg</i>'}</button></td>`).join('')}</tr>`)).join('')}</tbody></table>`;
      const gr = {}; rij.forEach((r, i) => { const n = getal(r[2]); if (!weg.has(i) && !Number.isNaN(n)) (gr[r[0]] ??= []).push(n); }); $('[data-g]').innerHTML = staven(Object.entries(gr).map(([k, l]) => [k, l.reduce((a, b) => a + b, 0) / l.length]), { kleur: klaar.size === nF ? '#2fbf8a' : '#e0568f' });
      const col = sel && Number(sel.split(',')[1]); $('.dt-fix').innerHTML = `<span class="gk-label">${klaar.size} van ${nF} fouten gevonden</span>${sel ? `<p>Wat doe je met <b>"${esc(rij[Number(sel.split(',')[0])][col])}"</b>?</p><div>${col === 0 ? c.cat.map((k) => `<button type="button" class="btn" data-a="c:${k}">Schrijf ${k}</button>`).join('') : ''}${col === 2 ? '<button type="button" class="btn" data-a="d10">Deel door 10</button><button type="button" class="btn" data-a="d60">Deel door 60</button><button type="button" class="btn" data-a="leeg">Maak leeg</button>' : ''}<button type="button" class="btn" data-a="rij">Haal de rij weg</button></div>` : '<p>Klik op een vakje in de tabel.</p>'}`;
    };
    g.on($('.dt-tabel'), 'click', (e) => { const b = e.target.closest('[data-c]'); if (!b || bezig) return; sel = b.dataset.c; g.audio.play('click'); paint(); });
    g.on($('.dt-fix'), 'click', (e) => {
      const b = e.target.closest('[data-a]'); if (!b || bezig || !sel) return; const [i, j] = sel.split(',').map(Number); const a = b.dataset.a; const dubbel = Object.keys(c.fout).find((k) => k.endsWith('*') && c.rij[Number(k.split(',')[0])].join() === rij[i].join()); const key = a === 'rij' && dubbel && !klaar.has(dubbel) ? dubbel : sel; const f = c.fout[key];
      if (klaar.has(sel)) { g.hint('Dit vakje heb je al gerepareerd.'); return; }
      if (!f) { mis += 1; g.wrong(a === 'rij' ? 'Deze rij klopt gewoon. Als je goede data weghaalt, wordt je antwoord minder betrouwbaar.' : 'Met dit vakje is niets mis. Verander nooit data die klopt.'); return; }
      if (f[0] !== a) { mis += 1; g.wrong(a === 'rij' ? 'Er is iets mis, maar gooi niet de hele rij weg. Kun je alleen het vakje oplossen?' : `Hier is inderdaad iets mis, maar dit is niet de oplossing. ${j === 2 ? c.gewoon : 'Hoe schrijven de andere rijen het?'}`); return; }
      if (a === 'rij') weg.add(i); else if (a === 'leeg') rij[i][j] = ''; else if (a[0] === 'c') rij[i][j] = a.slice(2); else rij[i][j] = nl(getal(rij[i][j]) / Number(a.slice(1))); klaar.add(key); sel = null; g.good(f[1]); paint();
      if (klaar.size === nF) { bezig = true; g.after(3200, () => { ronde += 1; if (ronde < 2) start(); else g.finish({ score: 100 - mis * 7, stars: starsFor(mis, 4), titel: 'Schone data, eerlijk antwoord', tekst: 'Met de vuile tabel had je het verkeerde antwoord gegeven. Nu klopt de grafiek.', geleerd: 'Kijk altijd eerst of je data klopt: dubbele rijen, typefouten, rare getallen en verschillende eenheden. Maak iets liever leeg dan dat je gokt.' }); }); }
    }); paint();
  }; start();
}

// ---------- Master: liegen met grafieken
const maand = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec']; const dalend = [980, 940, 900, 870, 820, 760, 700, 640, 600, 610, 625, 645];
const LEUGEN = [
  { fout: 'Zap is de favoriet van iedereen!', eerlijk: 'Zap, Fizz en Kola zijn bijna even populair', st: { as: 1 }, goed: { as: 0 }, min: 93, maak: () => [['Kola', 95], ['Fizz', 96], ['Zap', 99]], leg: 'De as begon bij 93. Daardoor leek een klein verschil enorm.' },
  { fout: 'Steeds meer fietsen gestolen!', eerlijk: 'Aantal gestolen fietsen gaat op en neer', st: { as: 0, orde: 1 }, goed: { as: 0, orde: 0 }, maak: (s) => { const d = [['2021', 34], ['2022', 21], ['2023', 29], ['2024', 18], ['2025', 25]]; return s.orde ? d.sort((a, b) => a[1] - b[1]) : d; }, leg: 'De jaren stonden door elkaar, van laag naar hoog. Kijk maar naar de jaartallen.' },
  { fout: 'Klas 1 is het slordigst: de meeste spullen kwijt', eerlijk: 'Per leerling raakt klas 3 het meeste kwijt', st: { as: 0, deel: 1 }, goed: { as: 0, deel: 0 }, maak: (s) => (s.deel ? [['klas 1', 48], ['klas 2', 36], ['klas 3', 30]] : [['klas 1', 24], ['klas 2', 30], ['klas 3', 38]]), leg: 'Klas 1 heeft veel meer leerlingen. Per 100 leerlingen is het beeld precies andersom.' },
  { fout: 'App SnelChat groeit als kool!', eerlijk: 'SnelChat verloor in een jaar een derde van zijn gebruikers', st: { as: 1, tijd: 1 }, goed: { as: 0, tijd: 0 }, min: 600, lijn: true, maak: (s) => maand.map((m, i) => [m, dalend[i]]).slice(s.tijd ? 8 : 0), leg: 'Je zag alleen de laatste maanden, met een as die niet bij nul begon. Twee trucs tegelijk.' },
];
const KNOP = { as: ['De as begint bij', 'nul', (c) => c.min], orde: ['Volgorde', 'op tijd', () => 'van laag naar hoog'], deel: ['Laat zien', 'per 100 leerlingen', () => 'het totaal'], tijd: ['Periode', 'het hele jaar', () => 'laatste 4 maanden'] };
function master(g) {
  let mis = 0;
  const truc = () => {
    let min = 0; let bezig = false; const d = [['Kola', 95], ['Fizz', 96], ['Zap', 99]];
    g.root.innerHTML = `<div class="gk-head"><div><span class="gk-label">Eerst: de truc</span><h3>Jij werkt voor Zap</h3><p>Zap verkocht 99 blikjes, Fizz 96. Je baas wil dat Zap minstens drie keer zo groot lijkt. Je mag niets aan de cijfers veranderen. Schuif met het begin van de as.</p></div><div>${dots(5, 0)}</div></div><div class="dt-lieg"><div class="dt-krant"><div data-g></div></div><div class="gk-panel"><label class="dt-schuif"><b data-l></b><input type="range" min="0" max="95" value="0" step="1"></label><p data-f></p><button type="button" class="btn btn--primary" data-act="ok">${icon('check', { size: 18 })} Naar de drukker</button></div></div>`;
    const $ = (s) => g.root.querySelector(s); const f = () => (99 - min) / Math.max(0.5, 96 - min); const paint = () => { $('[data-g]').innerHTML = staven(d, { min }); $('[data-l]').textContent = `De as begint bij ${min}`; $('[data-f]').innerHTML = `Zap lijkt nu <b>${nl(f())} keer</b> zo groot als Fizz. In het echt is dat 1,03 keer.`; }; g.on($('input'), 'input', (e) => { min = Number(e.target.value); paint(); });
    g.on($('[data-act="ok"]'), 'click', () => { if (bezig) return; if (f() < 3) { g.hint('Je baas is nog niet blij. Wat gebeurt er als de as later begint?'); return; } bezig = true; g.good('Het werkt, en elk getal klopt. Toch is het misleidend. Nu ga je zulke trucs ontmaskeren.'); g.after(4200, () => krant(0)); }); paint();
  };
  const krant = (n) => {
    const c = LEUGEN[n]; const st = { ...c.st }; let bezig = false;
    g.root.innerHTML = `<div class="gk-head"><div><span class="gk-label">Krantenkop ${n + 1} van 4</span><h3>Maak deze grafiek eerlijk</h3><p>De cijfers kloppen, maar de grafiek stuurt je een kant op. Zet de knoppen goed en druk op controleren.</p></div><div>${dots(5, n + 1)}</div></div><div class="dt-lieg"><div class="dt-krant"><h4>${c.fout}</h4><div data-g></div></div><div class="gk-panel">${Object.keys(st).map((k) => `<fieldset><legend>${KNOP[k][0]}</legend>${[1, 0].map((v) => `<button type="button" data-k="${k}" data-v="${v}">${k === 'as' && !c.min && v ? 'het laagste getal' : v ? KNOP[k][2](c) : KNOP[k][1]}</button>`).join('')}</fieldset>`).join('')}<button type="button" class="btn btn--primary" data-act="ok">${icon('check', { size: 18 })} Controleren</button></div></div>`;
    const $ = (s) => g.root.querySelector(s); const paint = () => { const d = c.maak(st); $('[data-g]').innerHTML = staven(d, { min: st.as ? c.min || Math.min(...d.map((x) => x[1])) - 1 : 0, lijn: c.lijn }); g.root.querySelectorAll('[data-k]').forEach((b) => b.setAttribute('aria-pressed', String(st[b.dataset.k] === Number(b.dataset.v)))); };
    g.on($('.gk-panel'), 'click', (e) => { const b = e.target.closest('[data-k]'); if (!b || bezig) return; st[b.dataset.k] = Number(b.dataset.v); g.audio.play('click'); paint(); });
    g.on($('[data-act="ok"]'), 'click', () => { if (bezig) return; const f = Object.keys(st).find((k) => st[k] !== c.goed[k]); if (f) { mis += 1; g.wrong({ as: 'Kijk naar de getallen links. Waar begint de as? Kleine verschillen lijken zo groot.', orde: 'Lees de namen onder de staven van links naar rechts. Staan ze logisch?', deel: 'Is het eerlijk om een grote groep met een kleine groep te vergelijken?', tijd: 'Wat gebeurde er in de maanden die je niet ziet?' }[f]); return; } bezig = true; $('h4').textContent = c.eerlijk; $('.dt-krant').classList.add('is-eerlijk'); g.good(c.leg, $('h4')); g.after(4400, () => { if (n < 3) krant(n + 1); else g.finish({ score: 100 - mis * 8, stars: starsFor(mis, 4), titel: 'Niemand fopt jou nog', tekst: 'Je kunt liegen met cijfers die kloppen. Jij weet nu waar je moet kijken.', geleerd: 'Check bij elke grafiek vier dingen: waar begint de as, klopt de volgorde, zijn de groepen even groot en welke periode zie je niet?' }); }); }); paint();
  }; truc();
}
export default defineModule({ css: 'data-detective', levels: { starter, pro, master, eindeloos } });
