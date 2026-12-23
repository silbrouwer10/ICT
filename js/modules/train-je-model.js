// Train je Model: leer een mini-AI appels en peren uit elkaar te houden. Het model leert echt,
// van de voorbeelden die jij kiest (dichtstbijzijnde buren in twee kenmerken: vorm en kleur).
//
// Starter    Kies voorbeelden, train en test. Een eenzijdige kist geeft een eenzijdig model.
// Pro        De trainingsdata is vervuild. Zoek de foute labels en vul aan wat ontbreekt.
// Master     Eerst zelf een regel maken, daarna het model. Wie wint, en waarom?
// Eindeloos  Steeds minder voorbeelden, steeds lastiger fruit.
//
// Leerdoelen: 21D-1, 21D-3, 21D-5, 21C-1, 21C-5.

import { defineModule, dots, shuffle } from '../core/game-kit.js';
import { icon } from '../core/icons.js';

const NAAM = { a: 'Appel', p: 'Peer' };
const gauss = () => (Math.random() + Math.random() + Math.random()) / 1.5 - 1;
const klem = (x) => Math.max(0.03, Math.min(0.97, x));
let volg = 0;
/** x = vorm (0 rond, 1 langwerpig), y = kleur (0 groen, 1 rood). Groene appels en rode peren zijn de lastige gevallen. */
export function fruit(soort, lastig = false, ruis = 1) {
  const [cx, cy] = soort === 'a' ? (lastig ? [0.27, 0.16] : [0.24, 0.8]) : (lastig ? [0.7, 0.82] : [0.76, 0.24]);
  return { id: volg++, k: soort, x: klem(cx + gauss() * 0.13 * ruis), y: klem(cy + gauss() * 0.13 * ruis), lastig };
}
/** Dichtstbijzijnde buren: het model kijkt welke voorbeelden er het meest op lijken. */
export function raad(data, x, y, k = 1) {
  if (!data.length) return null;
  const buren = data.map((d) => [Math.hypot(d.x - x, d.y - y), d.label]).sort((a, b) => a[0] - b[0]).slice(0, Math.min(k, data.length));
  const a = buren.filter((b) => b[1] === 'a').length; return a * 2 === buren.length ? buren[0][1] : a * 2 > buren.length ? 'a' : 'p';
}
export const score = (data, test, k) => test.map((t) => ({ t, gok: raad(data, t.x, t.y, k) }));
export const testset = (n = 12, ruis = 1) => shuffle(Array.from({ length: n }, (_, i) => fruit(i % 2 ? 'p' : 'a', i % 4 > 1, ruis)));

const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(' ')})`;
function teken(f, size = 64) {
  const kleur = f.y < 0.5 ? mix([106, 176, 58], [236, 196, 62], f.y * 2) : mix([236, 196, 62], [214, 48, 52], f.y * 2 - 1);
  const s = f.x; const b = 27 - s * 2; const t = 26 - s * 15; const top = 26 - s * 13; // rond naar peervormig
  const d = `M40 ${top}C${40 + t} ${top - 4} ${40 + t + 2 - s * 3} ${36 - s * 2} ${40 + b} 50C${40 + b + 3} 66 ${40 + 14} 74 40 72C${40 - 14} 74 ${40 - b - 3} 66 ${40 - b} 50C${40 - t - 2 + s * 3} ${36 - s * 2} ${40 - t} ${top - 4} 40 ${top}z`;
  return `<svg viewBox="0 0 80 80" width="${size}" height="${size}" aria-hidden="true"><path d="${d}" fill="${kleur}" stroke="rgba(0,0,0,.35)" stroke-width="2"/><ellipse cx="${32}" cy="${46}" rx="4" ry="8" fill="#fff" opacity=".35" transform="rotate(16 32 46)"/><path d="M40 ${top + 2}q1-8 5-12" stroke="#5a3a1c" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M43 ${top - 5}q10-8 16 0q-9 7-16 0z" fill="#3f9b4c"/></svg>`;
}
/** Kaart van wat het model denkt: elk vakje krijgt de kleur van de gok op die plek. */
function kaart(canvas, data, { k = 1, test = [], regel = null } = {}) {
  const c = canvas.getContext('2d'); const S = canvas.width = canvas.height = 480; const n = 48; const q = S / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const x = (i + 0.5) / n; const y = 1 - (j + 0.5) / n; const r = regel ? regel(x, y) : raad(data, x, y, k);
    c.fillStyle = r === 'a' ? 'rgba(255,107,107,.38)' : r === 'p' ? 'rgba(150,200,60,.36)' : 'rgba(255,255,255,.05)'; c.fillRect(i * q, j * q, q, q);
  }
  const punt = (d, l, r, rand) => { c.beginPath(); c.arc(d.x * S, (1 - d.y) * S, r, 0, 7); c.fillStyle = l === 'a' ? '#ff5b5b' : '#a4d433'; c.fill(); c.lineWidth = 3; c.strokeStyle = rand; c.stroke(); };
  data.forEach((d) => punt(d, d.label, 11, '#fff'));
  test.forEach(({ t, gok }) => { c.lineWidth = 5; c.strokeStyle = gok === t.k ? '#c6f432' : '#ff2f5f'; c.beginPath(); c.arc(t.x * S, (1 - t.y) * S, 8, 0, 7); c.fillStyle = '#10142e'; c.fill(); c.stroke(); });
}
const kaartHTML = '<div class="tm-kaart"><span class="gk-label">Zo denkt het model</span><canvas role="img" aria-label="Kaart van het model: links rond, rechts langwerpig, onder groen, boven rood"></canvas><div class="tm-as"><span>rond</span><span>langwerpig</span></div><small>Onder is groen, boven is rood. Rood vlak: "dit is een appel". Groen vlak: "dit is een peer".</small></div>';
const uitslagHTML = (u) => `<div class="tm-test">${u.map(({ t, gok }, i) => `<span class="${gok === t.k ? 'ok' : 'mis'} gk-pop" style="animation-delay:${i * 60}ms">${teken(t, 52)}<small>${NAAM[gok] || '?'}</small></span>`).join('')}</div>`;
const les = (u) => {
  const mis = u.filter((x) => x.gok !== x.t.k); const ga = mis.filter((x) => x.t.k === 'a' && x.t.y < 0.5).length; const rp = mis.filter((x) => x.t.k === 'p' && x.t.y > 0.5).length;
  if (ga >= rp && ga) return 'Het model noemt groene appels een peer. Het heeft vast weinig groene appels gezien. Geef het die ook als voorbeeld.';
  if (rp) return 'Rode peren gaan mis. Het model denkt dat rood altijd een appel is. Laat het ook rode peren zien.';
  return 'Een paar twijfelgevallen gaan mis. Meer verschillende voorbeelden maken de grens duidelijker.';
};

// ---------- Starter en Eindeloos: voorbeelden kiezen
function kiezen(g, { eindeloos = false } = {}) {
  let ronde = 0; let pogingen = 0; let gehaald = 0; let levens = 3;
  const start = () => {
    const max = eindeloos ? Math.max(4, 9 - ronde) : 8; const eis = eindeloos ? 9 : 10; const ruis = eindeloos ? 1 + ronde * 0.12 : 1;
    // De kist is expres scheef: veel gewone gevallen vooraan, weinig lastige.
    const kist = shuffle([...Array.from({ length: 6 }, () => fruit('a', false, ruis)), ...Array.from({ length: 6 }, () => fruit('p', false, ruis)), ...Array.from({ length: 3 }, () => fruit('a', true, ruis)), ...Array.from({ length: 3 }, () => fruit('p', true, ruis))]);
    const test = testset(12, ruis); let data = []; let bezig = false;
    g.root.innerHTML = `<div class="gk-head"><div><h3>Kies ${max} voorbeelden voor je model</h3><p>Tik fruit aan om het aan het model te laten zien. Daarna krijgt het 12 nieuwe stuks fruit. Je hebt er minstens ${eis} goed nodig.</p></div><span class="gk-label">${eindeloos ? `Ronde ${ronde + 1} · Kansen: ${levens}` : ''}</span></div>
      <div class="tm"><div class="tm-links"><div class="tm-kist">${kist.map((f) => `<button type="button" data-f="${f.id}" aria-pressed="false" aria-label="${NAAM[f.k]}, ${f.y < 0.4 ? 'groen' : f.y > 0.65 ? 'rood' : 'geel'}">${teken(f)}<small>${NAAM[f.k]}</small></button>`).join('')}</div><div data-uitslag aria-live="polite"></div></div>${kaartHTML}</div>
      <div class="gk-bar"><button type="button" class="btn btn--primary" data-act="test">${icon('brain-circuit', { size: 18 })} Train en test</button><span class="gk-label" data-n></span></div>`;
    const $ = (s) => g.root.querySelector(s); const cv = $('canvas');
    const paint = () => { kaart(cv, data); $('[data-n]').textContent = `${data.length} van ${max} voorbeelden`; g.root.querySelectorAll('[data-f]').forEach((b) => b.setAttribute('aria-pressed', String(data.some((d) => d.id === Number(b.dataset.f))))); };
    g.root.querySelectorAll('[data-f]').forEach((b) => g.on(b, 'click', () => {
      if (bezig) return; const f = kist.find((x) => x.id === Number(b.dataset.f));
      if (data.some((d) => d.id === f.id)) data = data.filter((d) => d.id !== f.id); else if (data.length >= max) { g.hint('Je zit aan het maximum. Tik een voorbeeld nog een keer aan om het weg te halen.'); return; } else data.push({ ...f, label: f.k });
      g.audio.play('click'); $('[data-uitslag]').innerHTML = ''; paint();
    }));
    g.on($('[data-act="test"]'), 'click', () => {
      if (bezig) return; if (data.length < 2) { g.hint('Een model zonder voorbeelden weet niets. Kies er eerst een paar.'); return; }
      const u = score(data, test); const goed = u.filter((x) => x.gok === x.t.k).length; pogingen += 1; kaart(cv, data, { test: u });
      $('[data-uitslag]').innerHTML = `<p class="tm-score"><b>${goed} van de 12 goed</b></p>${uitslagHTML(u)}`;
      if (goed >= eis) {
        bezig = true; gehaald += 1; g.good('Goed getraind. Je liet het model alle soorten zien, niet alleen de gewone.', cv);
        g.after(3200, () => { if (eindeloos) { ronde += 1; start(); } else g.finish({ score: goed * 8 + (pogingen === 1 ? 4 : 0), stars: pogingen <= 2 ? 3 : pogingen <= 4 ? 2 : 1, titel: 'Je model snapt fruit', tekst: `Het had ${goed} van de 12 goed, met maar ${data.length} voorbeelden.`, geleerd: 'Een AI weet alleen wat er in zijn voorbeelden zit. Ontbreekt er iets, dan maakt hij daar fouten. Dat heet bias.' }); }); return;
      }
      levens -= 1; g.wrong(les(u));
      if (eindeloos && levens <= 0) { bezig = true; g.after(2600, () => g.finish({ score: gehaald, stars: Math.min(3, Math.floor(gehaald / 2)), titel: `${gehaald} ${gehaald === 1 ? 'model' : 'modellen'} getraind`, tekst: 'Elke ronde had je een voorbeeld minder. Bij 6 modellen haal je drie sterren.' })); }
    });
    paint();
  };
  start();
}

// ---------- Pro: vervuilde data
function schoonmaken(g) {
  const goedeSet = [...Array.from({ length: 5 }, () => fruit('a')), ...Array.from({ length: 4 }, () => fruit('p')), fruit('a', true), fruit('p', true), fruit('p', true)].map((f) => ({ ...f, label: f.k }));
  const foutIds = new Set([goedeSet[1], goedeSet[6], goedeSet[9], goedeSet[10]].map((f) => f.id));
  let data = shuffle(goedeSet.map((f) => (foutIds.has(f.id) ? { ...f, label: f.k === 'a' ? 'p' : 'a' } : f))); const test = testset(16); let mis = 0; let bezig = false;
  g.root.innerHTML = `<div class="gk-head"><div><h3>Iemand heeft zitten slapen</h3><p>Dit model is getraind met foute labels. Vier voorbeelden kloppen niet. Tik erop om het label om te draaien. Kijk naar het fruit, maar ook naar rare eilandjes op de kaart.</p></div></div>
    <div class="tm"><div class="tm-links"><div class="tm-kist" data-kist></div><div data-uitslag aria-live="polite"></div></div>${kaartHTML}</div>
    <div class="gk-bar"><button type="button" class="btn btn--primary" data-act="test">${icon('brain-circuit', { size: 18 })} Train en test</button></div>`;
  const $ = (s) => g.root.querySelector(s);
  const paint = () => { $('[data-kist]').innerHTML = data.map((f) => `<button type="button" data-f="${f.id}" class="tm-l tm-l--${f.label}">${teken(f)}<small>${NAAM[f.label]}</small></button>`).join(''); kaart($('canvas'), data); };
  g.on($('[data-kist]'), 'click', (e) => { const b = e.target.closest('[data-f]'); if (!b || bezig) return; data = data.map((f) => (f.id === Number(b.dataset.f) ? { ...f, label: f.label === 'a' ? 'p' : 'a' } : f)); g.audio.play('click'); $('[data-uitslag]').innerHTML = ''; paint(); });
  g.on($('[data-act="test"]'), 'click', () => {
    if (bezig) return; const u = score(data, test); const goed = u.filter((x) => x.gok === x.t.k).length; const fout = data.filter((f) => f.label !== f.k).length;
    $('[data-uitslag]').innerHTML = `<p class="tm-score"><b>${goed} van de 16 goed</b></p>${uitslagHTML(u)}`; kaart($('canvas'), data, { test: u });
    if (!fout) { bezig = true; g.good('De data is schoon. Hetzelfde model, betere voorbeelden, veel beter resultaat.', $('canvas')); g.after(3000, () => g.finish({ score: 100 - mis * 10, stars: mis === 0 ? 3 : mis <= 2 ? 2 : 1, titel: 'Data schoongemaakt', tekst: `Van een slordig model naar ${goed} van de 16 goed. Aan het model zelf veranderde je niets.`, geleerd: 'Rommel erin is rommel eruit. Bij echte AI-bedrijven doen mensen dit werk ook: labels controleren, dag in dag uit.' })); return; }
    mis += 1; g.wrong(`Er ${fout === 1 ? 'is nog 1 label' : `zijn nog ${fout} labels`} fout. Kijk naar de vorm: een appel is rond, een peer is bovenaan smal. De kleur kan je foppen.`);
  });
  paint();
}

// ---------- Master: regel tegen model
function regelStrijd(g) {
  const test = [...testset(20, 1.05)]; let r = { as: 'y', grens: 0.5 }; let beste = 0; let pogingen = 0; let fase = 0; let data = [];
  const kist = shuffle([...Array.from({ length: 5 }, () => fruit('a')), ...Array.from({ length: 5 }, () => fruit('p')), ...Array.from({ length: 4 }, () => fruit('a', true)), ...Array.from({ length: 4 }, () => fruit('p', true))]);
  const regel = (x, y) => (r.as === 'y' ? (y > r.grens ? 'a' : 'p') : (x < r.grens ? 'a' : 'p'));
  const deel1 = () => {
    g.root.innerHTML = `<div class="gk-head"><div><h3>Ronde 1: jij schrijft de regel</h3><p>Zonder AI. Kies op welk kenmerk je let en waar de grens ligt. Haal minstens 17 van de 20.</p></div>${dots(2, 0)}</div>
      <div class="tm"><div class="tm-links"><div class="tm-regel"><p>ALS <select aria-label="Kenmerk"><option value="y">roder</option><option value="x">ronder</option></select> dan <b data-g></b> DAN appel ANDERS peer</p><input type="range" min="5" max="95" value="50" aria-label="Grens"></div><div data-uitslag aria-live="polite"></div></div>${kaartHTML.replace('Zo denkt het model', 'Zo denkt jouw regel')}</div>
      <div class="gk-bar"><button type="button" class="btn btn--primary" data-act="test">${icon('code-xml', { size: 18 })} Test mijn regel</button></div>`;
    const $ = (s) => g.root.querySelector(s); let klaar = false;
    const paint = () => { $('[data-g]').textContent = `${Math.round((r.as === 'y' ? r.grens : 1 - r.grens) * 100)}%`; kaart($('canvas'), [], { regel }); };
    g.on($('select'), 'change', () => { r = { ...r, as: $('select').value }; paint(); }); g.on($('input'), 'input', () => { r = { ...r, grens: r.as === 'y' ? $('input').value / 100 : 1 - $('input').value / 100 }; paint(); });
    g.on($('[data-act="test"]'), 'click', () => {
      if (klaar) return; const u = test.map((t) => ({ t, gok: regel(t.x, t.y) })); const goed = u.filter((x) => x.gok === x.t.k).length; pogingen += 1; beste = Math.max(beste, goed); kaart($('canvas'), [], { regel, test: u });
      $('[data-uitslag]').innerHTML = `<p class="tm-score"><b>${goed} van de 20 goed</b></p>${uitslagHTML(u)}`;
      if (goed >= 17) { klaar = true; g.good('Sterke regel. Jij snapte welk kenmerk telt. Nu het model.', $('canvas')); g.after(2800, () => { fase = 1; deel2(); }); } else g.wrong(r.as === 'y' ? 'Kleur is een valkuil: er zijn groene appels en rode peren. Probeer het andere kenmerk.' : 'Goed kenmerk. Schuif de grens nog wat, tot de meeste stippen aan de goede kant liggen.');
    });
    paint();
  };
  const deel2 = () => {
    g.root.innerHTML = `<div class="gk-head"><div><h3>Ronde 2: laat het model leren</h3><p>Kies hooguit 8 voorbeelden. Lukt het om ook minstens 17 van de 20 te halen? Jij hoeft nu geen regel te bedenken.</p></div>${dots(2, 1)}</div>
      <div class="tm"><div class="tm-links"><div class="tm-kist">${kist.map((f) => `<button type="button" data-f="${f.id}" aria-pressed="false">${teken(f)}<small>${NAAM[f.k]}</small></button>`).join('')}</div><div data-uitslag aria-live="polite"></div></div>${kaartHTML}</div>
      <div class="gk-bar"><button type="button" class="btn btn--primary" data-act="test">${icon('brain-circuit', { size: 18 })} Train en test</button><span class="gk-label">Jouw regel: ${beste} van de 20</span></div>`;
    const $ = (s) => g.root.querySelector(s); let klaar = false;
    g.root.querySelectorAll('[data-f]').forEach((b) => g.on(b, 'click', () => { const f = kist.find((x) => x.id === Number(b.dataset.f)); if (data.some((d) => d.id === f.id)) data = data.filter((d) => d.id !== f.id); else if (data.length >= 8) { g.hint('Hooguit 8. Haal er eerst een weg.'); return; } else data.push({ ...f, label: f.k }); b.setAttribute('aria-pressed', String(data.some((d) => d.id === f.id))); g.audio.play('click'); kaart($('canvas'), data); }));
    g.on($('[data-act="test"]'), 'click', () => {
      if (klaar) return; if (data.length < 2) { g.hint('Kies eerst een paar voorbeelden.'); return; } const u = score(data, test); const goed = u.filter((x) => x.gok === x.t.k).length; pogingen += 1; kaart($('canvas'), data, { test: u }); $('[data-uitslag]').innerHTML = `<p class="tm-score"><b>${goed} van de 20 goed</b></p>${uitslagHTML(u)}`;
      if (goed < 17) { g.wrong(les(u)); return; }
      klaar = true; g.good('Het model redt het ook, zonder dat iemand de regel opschreef.', $('canvas'));
      g.after(3000, () => g.finish({ score: 100 - Math.max(0, pogingen - 2) * 7, stars: pogingen <= 3 ? 3 : pogingen <= 6 ? 2 : 1, titel: `Regel ${beste}, model ${goed}`, tekst: 'Bij appels en peren kan een mens de regel nog bedenken. Bij gezichten of stemmen lukt dat niet meer. Dan is leren van voorbeelden handiger.', geleerd: 'Een regel kun je uitleggen. Bij een getraind model is dat lastiger. Daarom wil je bij belangrijke keuzes dat een mens meekijkt.' }));
    });
    kaart($('canvas'), data);
  };
  if (!fase) deel1();
}

export default defineModule({ css: 'train-je-model', levels: { starter: (g) => kiezen(g), pro: schoonmaken, master: regelStrijd, eindeloos: (g) => kiezen(g, { eindeloos: true }) } });
