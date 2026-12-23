// Dia Dokter: zieke dia's uit een presentatie beter maken. Je kijkt met de ogen van de klas.
//
// Starter    Stel per dia de diagnose en geef de goede behandeling. Bekijk de dia ook vanaf achterin.
// Pro        Meer klachten tegelijk en een beperkt aantal behandelingen.
// Master     Van praatlap naar dia: streep woorden weg tot alleen de kern overblijft.
// Eindeloos  De wachtkamer loopt vol. Hoeveel dia's maak je beter?
//
// Leerdoelen: 22A-2 (informeren en overtuigen), 22A-4 (ontwerpeisen), 22A-5 (bronvermelding), 21A-3.

import { defineModule, dots, shuffle } from '../core/game-kit.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';

// ---------- behandelingen en klachten
const KLACHT = {
  klein:    { beh: 'groter',   op: ['punten', 'titel'], klaar: 'Nu kan ook de achterste rij het lezen. Houd minstens 24 punten aan.' },
  flets:    { beh: 'contrast', op: ['punten', 'titel'], klaar: 'Donker op licht, of licht op donker. Een beamer maakt kleuren altijd fletser dan je scherm.' },
  veel:     { beh: 'korter',   op: ['punten'], klaar: 'Kernwoorden op de dia, de rest vertel jij. Anders lezen ze en luisteren ze niet.' },
  rek:      { beh: 'hoek',     op: ['beeld'], klaar: 'Sleep een foto altijd aan de hoek groter. Dan blijft de verhouding goed.' },
  scheef:   { beh: 'lijn',     op: ['beeld', 'punten'], klaar: 'Alles op één lijn geeft rust. PowerPoint laat daar hulplijnen voor zien.' },
  druk:     { beh: 'rust',     op: ['achter'], klaar: 'Een rustige achtergrond, zodat de tekst wint.' },
  plaatjes: { beh: 'weg',      op: ['sticker'], klaar: 'Weg ermee. Een plaatje dat niets vertelt, leidt alleen af.' },
  bron:     { beh: 'bron',     op: ['beeld'], klaar: 'De maker staat erbij. Zo hoort dat als je een foto van iemand anders gebruikt.' },
};
const BEH = {
  groter:   ['Groter', 'zoom-in', 'De letters zijn al groot genoeg.'],
  contrast: ['Meer contrast', 'contrast', 'Dit is al goed te lezen op de achtergrond.'],
  korter:   ['Inkorten', 'scissors', 'Hier staan al alleen kernwoorden.'],
  hoek:     ['Verhouding herstellen', 'crop', 'Deze foto is niet uitgerekt.'],
  lijn:     ['Uitlijnen', 'ruler', 'Dit staat al netjes op één lijn.'],
  rust:     ['Rustige achtergrond', 'paintbrush', 'De achtergrond is al rustig.'],
  weg:      ['Weghalen', 'trash-2', 'Dit heeft de dia nodig. Zonder dit mist je publiek iets.'],
  bron:     ['Bron erbij', 'pencil', 'Hier hoeft geen bron bij, of die staat er al.'],
};
const NAAM = { titel: 'de titel', punten: 'de tekst', beeld: 'de foto', achter: 'de achtergrond', sticker: 'de versiering' };

const ONDERWERPEN = [
  { titel: 'Waarom paarden staand slapen', punten: ['Klaar om te vluchten', 'Pezen op slot', 'Echt diep slapen: liggend'], lang: ['Paarden zijn van oorsprong prooidieren en daarom moeten ze altijd klaar zijn om weg te rennen als er gevaar is', 'Ze kunnen hun pezen een soort van op slot zetten waardoor de spieren niet moe worden', 'Maar voor de echte diepe slaap gaan ze toch even liggen'], k: ['#b87333', '#4b2b12'], maker: 'Foto: Liv Mulder' },
  { titel: 'Zo werkt een buitenspelval', punten: ['Verdedigers stappen samen uit', 'Spits staat ineens buitenspel', 'Risico: één is te laat'], lang: ['Bij de buitenspelval lopen alle verdedigers op precies hetzelfde moment naar voren toe', 'Daardoor staat de spits van de tegenstander opeens buitenspel als de bal gespeeld wordt', 'Het is wel een risico want als er eentje te laat is staat de spits vrij'], k: ['#2f9e5b', '#0f3a22'], maker: 'Foto: Milan Kok' },
  { titel: 'Kleding met een tweede leven', punten: ['Ruilen met vrienden', 'Repareren', 'Tweedehands kopen'], lang: ['Je kunt met je vrienden kleren ruilen zodat je toch iets nieuws hebt zonder iets te kopen', 'Als er een gat in zit kun je het ook gewoon repareren in plaats van weggooien', 'En je kunt natuurlijk ook tweedehands kleding kopen in een winkel of online'], k: ['#c2417c', '#43152b'], maker: 'Foto: Zoë Prins' },
  { titel: 'Hoe maak je een beat?', punten: ['Kick op de tel', 'Snare op 2 en 4', 'Hi-hat ertussen'], lang: ['Je begint met de kick en die zet je op elke tel zodat je een stevige basis hebt', 'Daarna doe je de snare en die komt altijd op de tweede en de vierde tel', 'De hi-hat zet je er als laatste tussendoor om het geheel wat sneller te laten klinken'], k: ['#4a43c9', '#17143f'], maker: 'Foto: Finn Vos' },
  { titel: 'Overleven in het bos', punten: ['Blijf bij elkaar', 'Zoek water', 'Maak een schuilplek'], lang: ['Het allerbelangrijkste is dat je met zijn allen bij elkaar blijft als je verdwaald bent', 'Daarna moet je op zoek gaan naar water want zonder water houd je het maar kort vol', 'En voordat het donker wordt moet je een schuilplek maken tegen de regen en de kou'], k: ['#2f7f79', '#0c2f33'], maker: 'Foto: Isa Dekker' },
  { titel: 'Zo ontwerp je een level', punten: ['Eén nieuw ding per level', 'Oefenen zonder gevaar', 'Daarna pas moeilijk'], lang: ['In een goed level leert de speler steeds maar één nieuw ding tegelijk want anders is het te veel', 'Eerst moet je dat kunnen oefenen op een plek waar er niks mis kan gaan', 'Pas daarna maak je het moeilijk met vijanden en gaten en tijdsdruk'], k: ['#7c5cff', '#241a5c'], maker: 'Foto: Noud Peters' },
];

// ---------- dia tekenen
const foto = (o) => `<svg viewBox="0 0 200 140" preserveAspectRatio="none" aria-hidden="true"><rect width="200" height="140" fill="${o.k[0]}"/><circle cx="150" cy="42" r="22" fill="#fff" opacity=".85"/><path d="M0 140 62 62l40 46 32-28 66 60z" fill="${o.k[1]}"/><circle cx="74" cy="96" r="16" fill="#fff" opacity=".25"/></svg>`;
function dia(o, z, { knoppen = true } = {}) {
  const T = knoppen ? 'button type="button"' : 'div'; const E = knoppen ? 'button' : 'div';
  const heeft = (k, deel) => z.some((x) => x.k === k && x.op === deel);
  const cl = (deel) => Object.keys(KLACHT).filter((k) => heeft(k, deel)).map((k) => `z-${k}`).join(' ');
  return `<div class="dd-dia ${heeft('druk', 'achter') ? 'z-druk' : ''}">
    <${T} class="dd-achter" data-deel="achter" aria-label="De achtergrond"></${E}>
    <${T} class="dd-titel ${cl('titel')}" data-deel="titel">${esc(o.titel)}</${E}>
    <${T} class="dd-punten ${cl('punten')}" data-deel="punten">${(heeft('veel', 'punten') ? o.lang : o.punten).map((p) => `<span>${esc(p)}</span>`).join('')}</${E}>
    <${T} class="dd-beeld ${cl('beeld')}" data-deel="beeld" aria-label="De foto">${foto(o)}${heeft('bron', 'beeld') ? '' : `<small>${esc(o.maker)}</small>`}</${E}>
    ${heeft('plaatjes', 'sticker') ? `<${T} class="dd-sticker" data-deel="sticker" aria-label="Versiering">${[0, 1, 2].map((i) => `<svg viewBox="0 0 40 40" style="--i:${i}" aria-hidden="true"><path d="M20 2l5 12 13 1-10 9 3 13-11-7-11 7 3-13L2 15l13-1z" fill="${['#ff4fd8', '#39ff14', '#ffe600'][i]}" stroke="#222" stroke-width="2"/></svg>`).join('')}</${E}>` : ''}
  </div>`;
}
function maakZiek(aantal) {
  const uit = []; const bezet = new Set();
  for (const k of shuffle(Object.keys(KLACHT))) {
    if (uit.length >= aantal) break;
    const vrij = shuffle(KLACHT[k].op).find((d) => !bezet.has(`${d}`) || uit.length > 4);
    if (!vrij) continue;
    bezet.add(vrij); uit.push({ k, op: vrij });
  }
  return uit;
}

// ---------- Starter, Pro en Eindeloos: behandelen
function praktijk(g, { patienten, extraBeh = Infinity, eindeloos = false }) {
  const rij = shuffle(ONDERWERPEN); let n = 0; let fouten = 0; let beter = 0; let levens = 3; let achterin = false;
  const patient = () => {
    if (!eindeloos && n >= patienten.length) {
      g.finish({ score: 100 - fouten * 6, stars: fouten <= 1 ? 3 : fouten <= 4 ? 2 : 1, titel: 'Alle dia\'s zijn genezen', tekst: fouten ? `Je gaf ${fouten} keer een behandeling die niet hielp. Kijk eerst vanaf achterin, dan zie je de klacht sneller.` : 'Elke diagnose was meteen raak.', geleerd: 'Een dia is geen verslag. Hij helpt jou bij het vertellen: weinig woorden, grote letters, één duidelijk beeld.' });
      return;
    }
    const o = rij[n % rij.length]; const start = maakZiek(eindeloos ? Math.min(2 + Math.floor(n / 2), 5) : patienten[n]);
    let z = [...start]; let deel = null; let over = z.length + extraBeh; let klaar = false;
    const paint = () => {
      const gezond = Math.round(100 - (z.length / start.length) * 100);
      g.root.innerHTML = `
        <div class="gk-head"><div><h3>${z.length ? 'Wat mankeert deze dia?' : 'Deze dia is gezond'}</h3><p>Tik op het deel dat ziek is en kies een behandeling. Er ${z.length === 1 ? 'is nog 1 klacht' : `zijn nog ${z.length} klachten`}.</p></div>
          ${eindeloos ? `<span class="gk-label">Genezen: ${beter} · Kansen: ${levens}</span>` : dots(patienten.length, n)}</div>
        <div class="dd-zaal ${achterin ? 'is-achterin' : ''}"><div class="dd-scherm">${dia(o, z)}</div>${achterin ? `<div class="dd-hoofden" aria-hidden="true">${Array.from({ length: 7 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>` : ''}</div>
        <div class="gk-bar"><button type="button" class="btn" data-act="kijk" aria-pressed="${achterin}">${icon('eye', { size: 18 })} ${achterin ? 'Loop naar voren' : 'Kijk vanaf achterin'}</button>
          <span class="dd-pols" style="--v:${gezond / 100}"><svg viewBox="0 0 120 30" aria-hidden="true"><path d="M0 15h30l6-11 9 22 8-17 5 6h62" fill="none" stroke="currentColor" stroke-width="3"/></svg>${gezond}% gezond</span>
          ${Number.isFinite(over) ? `<span class="gk-label">Nog ${over} behandelingen</span>` : ''}</div>
        <div class="dd-kast" role="toolbar" aria-label="Behandelingen">${Object.entries(BEH).map(([id, [t, ic]]) => `<button type="button" data-beh="${id}" ${deel ? '' : 'class="wacht"'}>${icon(ic, { size: 22 })}<span>${t}</span></button>`).join('')}</div>`;
      if (deel) g.root.querySelector(`[data-deel="${deel}"]`)?.classList.add('is-gekozen');
      g.root.querySelectorAll('[data-deel]').forEach((b) => g.on(b, 'click', () => { if (klaar) return; deel = b.dataset.deel; g.audio.play('click'); paint(); }));
      g.on(g.root.querySelector('[data-act="kijk"]'), 'click', () => { achterin = !achterin; paint(); });
      g.root.querySelectorAll('[data-beh]').forEach((b) => g.on(b, 'click', () => behandel(b.dataset.beh)));
    };
    const behandel = (beh) => {
      if (klaar) return;
      if (!deel) { g.hint('Tik eerst op een deel van de dia. Bijvoorbeeld de titel, de foto of de achtergrond.'); return; }
      over -= 1;
      const raak = z.find((x) => x.op === deel && KLACHT[x.k].beh === beh);
      if (raak) {
        z = z.filter((x) => x !== raak); const tekst = KLACHT[raak.k].klaar;
        const vak = deel; deel = null; paint(); g.good(tekst, g.root.querySelector(`[data-deel="${vak}"]`) || g.root.querySelector('.dd-dia'));
        if (!z.length) { klaar = true; n += 1; beter += 1; g.root.querySelector('.dd-dia').classList.add('is-beter'); g.after(2000, patient); }
      } else {
        fouten += 1; levens -= 1;
        const elders = z.find((x) => KLACHT[x.k].beh === beh);
        g.wrong(elders ? `Goede behandeling, verkeerde plek. ${NAAM[deel][0].toUpperCase()}${NAAM[deel].slice(1)} heeft deze klacht niet.` : BEH[beh][2]);
        paint(); g.root.querySelector(`[data-deel="${deel}"]`)?.classList.add('gk-shake');
        if (eindeloos && levens <= 0) { klaar = true; g.after(1600, () => g.finish({ score: beter, stars: Math.min(3, Math.floor(beter / 3)), titel: `${beter} ${beter === 1 ? 'dia' : 'dia\'s'} genezen`, tekst: 'De wachtkamer gaat dicht. Bij 9 dia\'s haal je drie sterren.' })); return; }
      }
      if (!klaar && z.length && over < z.length) { klaar = true; g.hint('Je hebt te weinig behandelingen over. We proberen een nieuwe patiënt met dezelfde klachten.'); fouten += 1; g.after(2200, patient); }
    };
    paint();
  };
  patient();
}

// ---------- Master: woorden schrappen
const LAPPEN = [
  { titel: 'Zo ontstaat een aardbeving', punten: [
    { t: 'De aarde bestaat eigenlijk uit een heleboel hele grote platen die heel langzaam bewegen', kern: ['aarde', 'platen', 'bewegen'] },
    { t: 'Op sommige plekken blijven die platen dan aan elkaar vast zitten en bouwt de spanning zich op', kern: ['platen', 'vast', 'spanning'] },
    { t: 'En dan schieten ze op een gegeven moment ineens los en dat voel je als een schok', kern: ['schieten', 'los', 'schok'] }] },
  { titel: 'Waarom vogels in een V vliegen', punten: [
    { t: 'De voorste vogel maakt met zijn vleugels een soort wervel in de lucht achter zich', kern: ['voorste', 'maakt', 'wervel'] },
    { t: 'De vogels die daarachter vliegen krijgen daardoor een beetje extra lift en sparen dus energie', kern: ['daarachter', 'sparen', 'energie'] },
    { t: 'Omdat vooraan vliegen het meeste energie kost wisselen ze steeds van plek met elkaar', kern: ['wisselen', 'plek'] }] },
];
const schoon = (w) => w.toLowerCase().replace(/[^a-zà-ÿ]/g, '');
function schrap(g) {
  let n = 0; let fouten = 0;
  const toon = () => {
    if (n >= LAPPEN.length) { g.finish({ score: 100 - fouten * 8, stars: fouten <= 1 ? 3 : fouten <= 3 ? 2 : 1, titel: 'Van praatlap naar sterke dia', tekst: 'Je publiek ziet in twee seconden waar het over gaat. De rest van het verhaal vertel jij.', geleerd: 'Vuistregel: hooguit vijf woorden per punt. De hele zin zet je in de notities onder de dia.' }); return; }
    const L = LAPPEN[n]; const weg = L.punten.map(() => new Set()); const woorden = L.punten.map((p) => p.t.split(' '));
    g.root.innerHTML = `<div class="gk-head"><div><h3>Streep weg wat jij kunt vertellen</h3><p>Tik woorden weg tot er per punt hooguit vijf overblijven. De kern moet blijven staan, zodat iemand die te laat komt het ook snapt.</p></div>${dots(LAPPEN.length, n)}</div>
      <div class="dd-schrap"><h4>${esc(L.titel)}</h4>${L.punten.map((p, i) => `<div class="dd-punt" data-p="${i}"><p>${woorden[i].map((w, k) => `<button type="button" data-w="${k}" aria-pressed="false">${esc(w)}</button>`).join(' ')}</p><span class="gk-label" data-tel></span></div>`).join('')}</div>
      <div class="dd-twee"><div><span class="gk-label">Zo ziet je dia eruit</span><div class="dd-klein" data-dia></div></div><div><span class="gk-label">Notities (alleen voor jou)</span><div class="dd-notes" data-notes></div></div></div>
      <div class="gk-bar"><button type="button" class="btn btn--primary" data-act="ok">${icon('presentation', { size: 18 })} Presenteer</button></div>`;
    const over = (i) => woorden[i].filter((_, k) => !weg[i].has(k));
    const paint = () => {
      L.punten.forEach((_, i) => { const el = g.root.querySelector(`[data-p="${i}"]`); const m = over(i).length; el.querySelector('[data-tel]').textContent = `${m} woorden`; el.classList.toggle('ok', m <= 5 && m > 0); });
      g.root.querySelector('[data-dia]').innerHTML = `<b>${esc(L.titel)}</b><ul>${L.punten.map((_, i) => `<li style="font-size:${Math.max(9, 24 - over(i).length)}px">${esc(over(i).join(' '))}</li>`).join('')}</ul>`;
      g.root.querySelector('[data-notes]').textContent = L.punten.map((p) => `${p.t}.`).join(' ');
    };
    g.root.querySelectorAll('[data-w]').forEach((b) => g.on(b, 'click', () => {
      const i = Number(b.closest('[data-p]').dataset.p); const k = Number(b.dataset.w);
      if (weg[i].has(k)) weg[i].delete(k); else weg[i].add(k);
      b.setAttribute('aria-pressed', String(weg[i].has(k))); g.audio.play('click'); paint();
    }));
    let klaar = false;
    g.on(g.root.querySelector('[data-act="ok"]'), 'click', () => {
      if (klaar) return;
      for (let i = 0; i < L.punten.length; i++) {
        const blijft = over(i).map(schoon); const mist = L.punten[i].kern.filter((w) => !blijft.includes(w));
        if (blijft.length > 5) { fouten += 1; g.wrong(`Punt ${i + 1} heeft nog ${blijft.length} woorden. Woorden als "eigenlijk", "een soort" en "op een gegeven moment" kun je zeggen in plaats van laten zien.`); return; }
        if (mist.length) { fouten += 1; g.wrong(`Punt ${i + 1} is nu te kaal. Zonder "${mist[0]}" snapt je publiek niet waar het over gaat.`); return; }
      }
      klaar = true; n += 1; g.good('Sterke dia. Kort genoeg om te lezen en genoeg om over te vertellen.', g.root.querySelector('[data-dia]')); g.after(1800, toon);
    });
    paint();
  };
  toon();
}

export default defineModule({
  css: 'dia-dokter',
  levels: {
    starter: (g) => praktijk(g, { patienten: [1, 2, 2, 3] }),
    pro: (g) => praktijk(g, { patienten: [3, 4, 4, 5], extraBeh: 2 }),
    master: schrap,
    eindeloos: (g) => praktijk(g, { patienten: [], eindeloos: true }),
  },
});
export { KLACHT, BEH, LAPPEN, maakZiek };
