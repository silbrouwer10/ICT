// Foto Speurder: hoeveel verraadt één foto? Alles is getekend en verzonnen. Leerlingen uploaden nooit iets.
//
// Starter    Zoek de aanwijzingen in de selfie van Roos en maak haar profiel compleet.
// Pro        Drie onschuldige posts, één kaart. Streep huizen weg tot je weet waar iemand woont.
// Master     Draai het om: maak je eigen post veilig, zonder dat hij saai wordt.
// Eindeloos  Steeds een nieuw dorp met nieuwe posts.
//
// Leerdoelen: 23A-1, 23A-4, 23B-4.

import { defineModule, dots, pick, rnd, shuffle, starsFor } from '../core/game-kit.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';

// ---------- de getekende kamer, 640 bij 400
const kamer = `<defs><linearGradient id="fs-muur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b4bb3"/><stop offset="1" stop-color="#3b2f86"/></linearGradient></defs>
  <rect width="640" height="400" fill="url(#fs-muur)"/><path d="M0 330h640v70H0z" fill="#c98f5c"/><path d="M0 330h640v8H0z" fill="#fff" opacity=".35"/>`;
const DING = {
  raam: [20, 50, 120, 150, 'Het raam', '<rect width="120" height="150" rx="6" fill="#fff"/><rect x="8" y="8" width="104" height="134" fill="#8fd3ff"/><path d="M8 100h104v42H8z" fill="#7bc47f"/><path d="M8 118h104v12H8z" fill="#59607c"/><rect x="66" y="62" width="4" height="58" fill="#444"/><rect x="26" y="52" width="80" height="20" rx="3" fill="#1b4fbf" stroke="#fff" stroke-width="2"/><text x="66" y="66.5" font-size="12.5" font-weight="700" fill="#fff" text-anchor="middle">Molenweg</text><path d="M60 8v134" stroke="#fff" stroke-width="5" opacity=".6"/>'],
  spiegel: [452, 60, 74, 130, 'De spiegel', '<rect width="74" height="130" rx="37" fill="#ffd36b"/><rect x="7" y="7" width="60" height="116" rx="30" fill="#cfe5f5"/><path d="M18 40h38v70H18z" fill="#2f7d55"/><g transform="translate(37 64) scale(-1 1)"><circle r="14" fill="#fff"/><text y="5" font-size="14" font-weight="800" text-anchor="middle" fill="#16182e">27</text></g><path d="M14 30 40 12" stroke="#fff" stroke-width="5" opacity=".7"/>'],
  prikbord: [542, 60, 88, 104, 'Het prikbord', '<rect width="88" height="104" rx="5" fill="#a9713f"/><rect x="6" y="6" width="76" height="92" fill="#d9a56b"/><g transform="rotate(-3 44 50)"><rect x="14" y="16" width="60" height="70" fill="#fff"/><text x="20" y="32" font-size="9.5" font-weight="800" fill="#16182e">MANEGE</text><text x="20" y="48" font-size="8.5" fill="#333">di 18.00</text><text x="20" y="61" font-size="8.5" fill="#333">do 18.00</text><text x="20" y="75" font-size="7.5" fill="#777">Roos + mama</text></g><circle cx="44" cy="14" r="5" fill="#ff6b6b"/>'],
  trui: [218, 218, 164, 132, 'De trui', '<path d="M34 12C10 20 0 60 0 132h164c0-72-10-112-34-120-20-10-76-10-96 0z" fill="#1f8a70"/><text x="82" y="70" font-size="21" font-weight="800" text-anchor="middle" fill="#fff">KOMPAS</text><text x="82" y="89" font-size="13" font-weight="700" text-anchor="middle" fill="#c6f432">COLLEGE</text>'],
  plant: [162, 246, 56, 92, 'De plant', '<path d="M12 56h32l-5 34H17z" fill="#d06a3a"/><path d="M28 60C28 24 6 26 2 4c20 0 28 16 26 40 0-26 10-38 26-36-2 22-22 22-26 52z" fill="#4cc38a"/>'],
  kat: [402, 270, 86, 66, 'De kat', '<ellipse cx="46" cy="46" rx="36" ry="20" fill="#e8954a"/><circle cx="18" cy="28" r="17" fill="#e8954a"/><path d="m5 18 1-15 12 9zm26 0 0-15-12 9z" fill="#e8954a"/><circle cx="13" cy="27" r="2.5" fill="#16182e"/><circle cx="23" cy="27" r="2.5" fill="#16182e"/><path d="M80 44c10-14 2-30-6-26" fill="none" stroke="#e8954a" stroke-width="9" stroke-linecap="round"/>'],
  lamp: [388, 0, 58, 92, 'De lamp', '<path d="M29 0v44" stroke="#fff" stroke-width="4"/><path d="M8 82c0-24 8-38 21-38s21 14 21 38z" fill="#ffb547"/><ellipse cx="29" cy="83" rx="21" ry="6" fill="#fff3c9"/>'],
  boek: [508, 296, 96, 40, 'De boeken', '<rect y="26" width="92" height="14" rx="2" fill="#ff6b6b"/><rect x="6" y="13" width="82" height="13" rx="2" fill="#3ddcff"/><rect x="2" width="76" height="13" rx="2" fill="#c6f432"/>'],
};
const hoofd = '<g transform="translate(300 160)"><path d="M-44 60C-62-60 62-60 44 60z" fill="#6b3a1e"/><ellipse cy="8" rx="34" ry="42" fill="#f0c3a0"/><path d="M-36-4C-30-50 30-50 36-4 14-14-10-22-36-4z" fill="#6b3a1e"/><circle cx="-13" cy="8" r="4" fill="#2b1a12"/><circle cx="13" cy="8" r="4" fill="#2b1a12"/><path d="M-12 26q12 12 24 0" stroke="#a5484a" stroke-width="4" fill="none" stroke-linecap="round"/></g>';
const plek = ([x, y, w, h, naam, svg], id, extra = '') => `<g class="fs-ding ${extra}" data-i="${id}" role="button" tabindex="0" aria-label="${naam}" transform="translate(${x} ${y})"><rect x="-6" y="-6" width="${w + 12}" height="${h + 12}" rx="10" fill="transparent"/>${svg}</g>`;
const scene = (extra = {}) => `<svg class="fs-foto" viewBox="0 0 640 400" role="group" aria-label="Selfie van Roos in haar kamer">${kamer}${['raam', 'lamp', 'spiegel', 'prikbord', 'boek', 'plant', 'trui'].map((k) => plek(DING[k], k, extra[k])).join('')}${hoofd}${plek(DING.kat, 'kat', extra.kat)}</svg>`;

const klik = (g, el, fn) => { g.on(el, 'click', (e) => { const d = e.target.closest('[data-i]'); if (d) fn(d.dataset.i, d); }); g.on(el, 'keydown', (e) => { const d = e.target.closest('[data-i]'); if (d && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); fn(d.dataset.i, d); } }); };

// ---------- Starter
const SPOOR = {
  raam: ['Molenweg', 'straat', 'Buiten staat een straatnaambord. Als je inzoomt, lees je "Molenweg".'],
  spiegel: ['Nummer 27', 'nummer', 'In de spiegel zie je de voordeur. Het huisnummer staat in spiegelbeeld: 27.'],
  prikbord: ['Di en do, 18.00 uur', 'weg', 'Een briefje van de manege. Dinsdag en donderdag om 18.00 uur zijn Roos en haar moeder daar.'],
  trui: ['Kompas College', 'school', 'Op de trui staat de naam van haar school.'],
  tag: ['Zonnedorp', 'dorp', 'De app zette zelf een locatie bij de foto. Dat staat vaak standaard aan.'],
};
const ONSCHULDIG = { plant: 'Een plant. Daar kan niemand iets mee.', kat: 'Een kat. Leuk! Let op: de naam van je huisdier is wel een slecht wachtwoord.', lamp: 'Een lamp uit een grote winkel. Die hangt in duizenden kamers.', boek: 'Boeken zonder naam erop. Geen probleem.' };
const VAKKEN = [['dorp', 'In welk dorp woont ze?'], ['straat', 'In welke straat?'], ['nummer', 'Op welk nummer?'], ['school', 'Waar zit ze op school?'], ['weg', 'Wanneer is er niemand thuis?']];
function selfie(g) {
  const gevonden = new Set(); const vast = {}; let kies = null; let fouten = 0; let klaar = false;
  g.root.innerHTML = `<div class="gk-head"><div><h3>Eén selfie van Roos</h3><p>Roos bestaat niet, maar dit soort foto's staat overal. Klik op alles wat iets over haar verraadt. Leg elke aanwijzing daarna bij de goede vraag.</p></div></div>
    <div class="fs"><article class="fs-post"><header><i></i><b>roos.rijdt</b><button type="button" class="fs-tag" data-tag>${icon('compass', { size: 14 })} Zonnedorp</button></header>${scene()}<footer><b>roos.rijdt</b> Eindelijk weekend! Nieuwe trui, wat vinden jullie?</footer><div class="fs-loep" hidden></div></article>
    <div class="fs-kant"><div class="gk-panel"><span class="gk-label">Aanwijzingen <b data-n></b></span><div class="fs-chips" aria-live="polite"></div></div><div class="fs-vakken">${VAKKEN.map(([k, t]) => `<button type="button" data-vak="${k}"><small>${t}</small><b>?</b></button>`).join('')}</div></div></div>`;
  const $ = (s) => g.root.querySelector(s); const loep = $('.fs-loep');
  const paint = () => {
    $('[data-n]').textContent = `${gevonden.size} van ${VAKKEN.length}`;
    $('.fs-chips').innerHTML = [...gevonden].filter((k) => !vast[SPOOR[k][1]]).map((k) => `<button type="button" data-chip="${k}" aria-pressed="${kies === k}">${esc(SPOOR[k][0])}</button>`).join('') || `<p>${gevonden.size ? 'Alles ligt op zijn plek. Is er nog iets te vinden?' : 'Nog niets. Zoom in op de foto.'}</p>`;
    VAKKEN.forEach(([k]) => { const b = $(`[data-vak="${k}"]`); b.classList.toggle('is-vol', Boolean(vast[k])); b.querySelector('b').textContent = vast[k] || '?'; });
  };
  const bekijk = (k, el) => {
    if (klaar) return; const s = SPOOR[k]; g.audio.play('click'); el?.classList.add('is-gezien'); loep.hidden = false;
    const d = DING[k]; loep.innerHTML = `${d ? `<svg viewBox="-8 -8 ${d[2] + 16} ${d[3] + 16}" aria-hidden="true">${d[5]}</svg>` : ''}<p>${esc(s ? s[2] : ONSCHULDIG[k])}</p>`; loep.classList.toggle('is-spoor', Boolean(s)); loep.classList.remove('gk-pop'); void loep.offsetWidth; loep.classList.add('gk-pop');
    if (s && !gevonden.has(k)) { gevonden.add(k); kies = k; if (gevonden.size === VAKKEN.length) g.say('Je hebt alle aanwijzingen. Leg ze nu bij de goede vraag.'); }
    paint();
  };
  klik(g, $('.fs-foto'), bekijk); g.on($('[data-tag]'), 'click', () => bekijk('tag'));
  g.on($('.fs-chips'), 'click', (e) => { const b = e.target.closest('[data-chip]'); if (b) { kies = b.dataset.chip; paint(); } });
  g.on($('.fs-vakken'), 'click', (e) => {
    const b = e.target.closest('[data-vak]'); if (!b || vast[b.dataset.vak] || klaar) return; if (!kies) { g.hint(gevonden.size ? 'Klik eerst op een aanwijzing.' : 'Zoek eerst een aanwijzing in de foto.'); return; }
    if (SPOOR[kies][1] !== b.dataset.vak) { fouten += 1; g.wrong(`"${SPOOR[kies][0]}" is geen antwoord op die vraag. Waar zegt het wel iets over?`); return; }
    vast[b.dataset.vak] = SPOOR[kies][0]; kies = null; g.good('', b); paint();
    if (Object.keys(vast).length === VAKKEN.length) { klaar = true; g.say('Compleet. Een vreemde weet nu waar Roos woont en wanneer het huis leeg is.'); g.after(3400, () => g.finish({ score: 100 - fouten * 8, stars: starsFor(fouten, 3), titel: 'Alles uit één foto', tekst: 'Roos schreef alleen iets over haar trui. De rest vertelde de achtergrond. Los is elk stukje onschuldig, samen is het een adres.', geleerd: 'Kijk voor je iets plaatst eerst naar de achtergrond: school, straat, papieren en de locatie die je app toevoegt.' })); }
  });
  paint();
}

// ---------- Pro en eindeloos: het dorp
const BR = 9; const HO = 6; const d = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
export const POSTS = [
  ['Alweer wakker door de eerste trein. Die rijdt zowat door onze tuin.', (h, k) => Math.abs(h.y - k.spoor) <= 1, 'Dit huis staat vlak bij het spoor.'],
  ['Wat een zonsopkomst! Precies achter de kerktoren, vanuit mijn bed.', (h, k) => h.x < k.kerk.x, 'De zon komt op in het oosten. De kerk ligt dus rechts van het huis.'],
  ['Zonsondergang met kerktoren. Geen filter gebruikt.', (h, k) => h.x > k.kerk.x, 'De zon gaat onder in het westen. De kerk ligt dus links van het huis.'],
  ['Cola op. Even naar de supermarkt, was binnen twee minuten weer thuis.', (h, k) => d(h, k.winkel) <= 2, 'Dit huis staat dicht bij de supermarkt, hooguit twee vakjes.'],
  ['Naar de supermarkt lopen? Veel te ver. Ik pak de fiets.', (h, k) => d(h, k.winkel) >= 4, 'Dit huis staat ver van de supermarkt, minstens vier vakjes.'],
  ['Eendjes voeren vanuit het keukenraam. Ze kennen me al.', (h, k) => d(h, k.vijver) <= 1, 'Dit huis grenst aan de vijver.'],
  ['Weer te laat op school. Ik stond tien minuten voor de spoorbomen.', (h, k) => (h.y < k.spoor) !== (k.school.y < k.spoor), 'Je moet het spoor over om bij school te komen. Dit huis staat dus aan de andere kant.'],
  ['Ik kan vanuit mijn kamer het schoolplein zien. Handig als je je verslaapt.', (h, k) => d(h, k.school) <= 2, 'Dit huis staat dicht bij school, hooguit twee vakjes.'],
];
export function maakDorp() {
  for (;;) {
    const vakjes = shuffle(Array.from({ length: BR * HO }, (_, i) => ({ x: i % BR, y: Math.floor(i / BR) }))); const spoor = rnd(1, HO - 2);
    const vrij = vakjes.filter((v) => v.y !== spoor); const k = { spoor, kerk: vrij.find((v) => v.x > 1 && v.x < BR - 2), winkel: null, vijver: null, school: null };
    const rest = vrij.filter((v) => v !== k.kerk); [k.winkel, k.vijver, k.school] = rest; const huizen = rest.slice(3, 15);
    const doel = pick(huizen); const waar = shuffle(POSTS.map((_, i) => i).filter((i) => POSTS[i][1](doel, k)));
    const past = (h, set) => set.every((i) => POSTS[i][1](h, k));
    for (let a = 0; a < waar.length; a++) for (let b = a + 1; b < waar.length; b++) for (let c = b + 1; c < waar.length; c++) {
      const set = [waar[a], waar[b], waar[c]]; const n = (s) => huizen.filter((h) => past(h, s)).length;
      if (n(set) === 1 && n([set[0], set[1]]) > 1 && n([set[0], set[2]]) > 1 && n([set[1], set[2]]) > 1) return { k, huizen, doel: huizen.indexOf(doel), posts: set };
    }
  }
}
const W = 70; const GEBOUW = {
  kerk: '<path d="M10 62V34h22v28zM32 62V24l12-20 12 20v38z" fill="#e9e4ff"/><path d="M44 2v-8M40-3h8" stroke="#fff" stroke-width="3"/><rect x="39" y="44" width="10" height="18" rx="5" fill="#5a4a9c"/>',
  winkel: '<rect x="8" y="26" width="54" height="36" rx="3" fill="#fff"/><path d="M5 14h60l-4 16H9z" fill="#ff6b6b"/><rect x="16" y="38" width="16" height="24" fill="#3ddcff"/><rect x="38" y="38" width="18" height="12" fill="#3ddcff"/>',
  vijver: '<ellipse cx="35" cy="38" rx="32" ry="24" fill="#3aa7e0"/><path d="M18 34q6-5 12 0t12 0M26 46q6-5 12 0t12 0" stroke="#fff" stroke-width="2.5" fill="none" opacity=".7"/>',
  school: '<rect x="6" y="24" width="58" height="38" rx="3" fill="#ffb547"/><path d="M22 24 35 10l13 14z" fill="#d9620b"/><rect x="30" y="44" width="11" height="18" fill="#7a3a07"/><path d="M12 32h10v9H12zm36 0h10v9H48z" fill="#fff"/>',
};
const NAAM = { kerk: 'Kerk', winkel: 'Supermarkt', vijver: 'Vijver', school: 'School' };
function dorp(g, aantal) {
  const eindeloos = !aantal; let n = 0; let fouten = 0; let s; let weg; let bezig = false;
  g.root.innerHTML = `<div class="gk-head"><div><span class="gk-label" data-nr></span><h3>In welk huis woont deze persoon?</h3><p>Drie posts zonder adres. Streep op de kaart de huizen weg die niet kunnen. Blijft er één over? Klik dan op de knop.</p></div><div data-d></div></div>
    <div class="fs fs--kaart"><div class="fs-kaart"></div><div class="fs-kant"><div class="fs-posts"></div><button type="button" class="btn btn--primary" data-act="ok">${icon('target', { size: 18 })} Hier is het</button><p class="gk-label" data-over aria-live="polite"></p></div></div>`;
  const $ = (q) => g.root.querySelector(q);
  const paint = () => { g.root.querySelectorAll('[data-i]').forEach((h) => { const x = weg.has(Number(h.dataset.i)); h.classList.toggle('is-weg', x); h.setAttribute('aria-label', `Huis ${Number(h.dataset.i) + 1}${x ? ', weggestreept' : ''}`); }); const o = s.huizen.length - weg.size; $('[data-over]').textContent = `Nog ${o} ${o === 1 ? 'huis' : 'huizen'} over`; };
  const nieuw = () => {
    s = maakDorp(); weg = new Set(); const { k, huizen } = s;
    $('[data-nr]').textContent = eindeloos ? `Dorp ${n + 1} · ${3 - fouten} kansen over` : `Dorp ${n + 1} van ${aantal}`; if (!eindeloos) $('[data-d]').innerHTML = dots(aantal, n);
    $('.fs-kaart').innerHTML = `<svg viewBox="0 0 ${BR * W} ${HO * W}" role="group" aria-label="Kaart van het dorp">${Array.from({ length: BR * HO }, (_, i) => `<rect x="${(i % BR) * W + 2}" y="${Math.floor(i / BR) * W + 2}" width="${W - 4}" height="${W - 4}" rx="9" fill="${(i + Math.floor(i / BR)) % 2 ? '#3f8f5f' : '#469a68'}"/>`).join('')}
      <g transform="translate(0 ${k.spoor * W + W / 2})"><path d="M0 0h${BR * W}" stroke="#4a3a2a" stroke-width="26" stroke-dasharray="6 9"/><path d="M0-8h${BR * W}M0 8h${BR * W}" stroke="#d6dae8" stroke-width="4"/></g>
      ${Object.keys(GEBOUW).map((b) => `<g transform="translate(${k[b].x * W} ${k[b].y * W})"><title>${NAAM[b]}</title>${GEBOUW[b]}</g>`).join('')}
      ${huizen.map((h, i) => `<g class="fs-huis" data-i="${i}" role="button" tabindex="0" transform="translate(${h.x * W} ${h.y * W})"><rect x="2" y="2" width="66" height="66" rx="9" fill="transparent"/><path d="M14 34h42v26H14z" fill="#fdf4e3"/><path d="M8 36 35 12l27 24z" fill="#b8443f"/><rect x="30" y="44" width="11" height="16" fill="#6b3a1e"/><path class="fs-kruis" d="M14 14l42 42M56 14 14 56" stroke="#16182e" stroke-width="8" stroke-linecap="round"/></g>`).join('')}
      <g transform="translate(${BR * W - 34} 34)"><circle r="25" fill="#0b0d1c" opacity=".8"/><path d="m0-17 7 17h-14z" fill="#ff6b6b"/><path d="m0 17 7-17h-14z" fill="#fff"/><text y="-7" font-size="0">N</text></g></svg><p>Noord is boven. Oost is rechts, west is links.</p>`;
    $('.fs-posts').innerHTML = s.posts.map((p, i) => `<article data-p="${i}"><i></i><p>${esc(POSTS[p][0])}</p></article>`).join('');
    klik(g, $('.fs-kaart'), (i) => { if (bezig) return; i = Number(i); if (weg.has(i)) weg.delete(i); else weg.add(i); g.audio.play('click'); paint(); }); paint();
  };
  g.on($('[data-act="ok"]'), 'click', () => {
    if (bezig) return; const over = s.huizen.map((_, i) => i).filter((i) => !weg.has(i));
    if (over.length !== 1) { g.hint(over.length ? `Er zijn nog ${over.length} huizen over. Kijk per post welke huizen niet kunnen.` : 'Je hebt alles weggestreept. Klik op een huis om het terug te zetten.'); return; }
    if (over[0] !== s.doel) { const i = s.posts.findIndex((p) => !POSTS[p][1](s.huizen[over[0]], s.k)); fouten += 1; const post = $(`[data-p="${i}"]`); post.classList.add('is-hint'); g.after(6000, () => post.classList.remove('is-hint')); g.wrong(`Dit huis past niet bij de post die oplicht. ${POSTS[s.posts[i]][2]}`); if (eindeloos) { $('[data-nr]').textContent = `Dorp ${n + 1} · ${3 - fouten} kansen over`; if (fouten >= 3) { bezig = true; g.after(2500, einde); } } return; }
    bezig = true; n += 1; $(`[data-i="${s.doel}"]`).classList.add('is-doel'); g.good('Gevonden. En er stond in geen enkele post een adres.', $('.fs-kaart'));
    g.after(2300, () => { bezig = false; if (eindeloos || n < aantal) nieuw(); else g.finish({ score: 100 - fouten * 8, stars: starsFor(fouten, 4), titel: 'Alle drie gevonden', tekst: 'Eén post zegt bijna niets. Pas samen verraden ze de plek. Zo werken echte speurders ook, en helaas ook mensen met slechte plannen.', geleerd: 'Een openbaar account vertelt meer dan je denkt. Zet je account op privé en ruim oude posts af en toe op.' }); });
  });
  const einde = () => g.finish({ score: n * 10, stars: n >= 7 ? 3 : n >= 4 ? 2 : n >= 1 ? 1 : 0, titel: `${n} ${n === 1 ? 'dorp' : 'dorpen'} opgelost`, tekst: n ? 'Je combineert steeds sneller.' : 'Neem de tijd. Lees één post en streep weg wat niet kan.', geleerd: 'Informatie combineren is een kracht. Gebruik hem om jezelf te beschermen, niet om iemand op te zoeken.' });
  nieuw();
}

// ---------- Master: je eigen post
const VERRAADT = /\d|kompas|college|molenweg|zonnedorp|manege|dinsdag|donderdag|elke|vakantie|alleen thuis|niemand thuis|weg dit/i;
function eigen(g) {
  const st = { sticker: new Set(), links: 0, rechts: 0, tag: true, nu: true }; let pogingen = 0; let bezig = false; const MIN = 58;
  g.root.innerHTML = `<div class="gk-head"><div><h3>Help Roos met een veilige post</h3><p>Plak stickers op dingen in de foto, snijd de randen bij en schrijf een bijschrift. Daarna zoekt de speurder-bot naar haar adres. Maak de foto niet kapot: hij moet minstens ${MIN} punten leuk blijven.</p></div></div>
    <div class="fs"><article class="fs-post"><header><i></i><b>roos.rijdt</b><span class="fs-tag" data-tagtxt></span></header><div class="fs-snij">${scene()}<b class="fs-rand" data-r="links"></b><b class="fs-rand" data-r="rechts"></b><b class="fs-scan" hidden></b></div><footer><input type="text" maxlength="90" placeholder="Schrijf een leuk bijschrift" aria-label="Bijschrift"></footer></article>
    <div class="fs-kant"><div class="gk-meter"><span>Zo leuk is je foto<b data-leuk></b></span><i style="--m:var(--c-amber)"></i></div>
      <label class="fs-schuif"><b>Links bijsnijden</b><input type="range" min="0" max="240" step="10" value="0" data-s="links"></label><label class="fs-schuif"><b>Rechts bijsnijden</b><input type="range" min="0" max="240" step="10" value="0" data-s="rechts"></label>
      <div class="fs-aan"><button type="button" class="btn" data-t="tag" aria-pressed="true"></button><button type="button" class="btn" data-t="nu" aria-pressed="true"></button></div>
      <button type="button" class="btn btn--primary" data-act="bot">${icon('radar', { size: 18 })} Laat de speurder-bot zoeken</button><div class="gk-panel fs-rapport" aria-live="polite"><p>Klik in de foto op iets om er een sticker op te plakken. Nog een keer klikken haalt hem weg.</p></div></div></div>`;
  const $ = (s) => g.root.querySelector(s); const leuk = () => Math.max(0, Math.round(100 - st.sticker.size * 12 - (st.links + st.rechts) / 12 - (st.sticker.has('kat') ? 10 : 0) - (st.rechts > 200 ? 8 : 0)));
  const weg = (k) => { const [x, , w] = DING[k]; return st.sticker.has(k) || x + w <= st.links + 12 || x >= 640 - st.rechts - 12; };
  const paint = () => {
    const l = leuk(); $('[data-leuk]').textContent = l; $('.gk-meter i').style.setProperty('--v', l / 100); $('.gk-meter i').style.setProperty('--m', l >= MIN ? 'var(--c-volt)' : 'var(--c-coral)');
    ['links', 'rechts'].forEach((r) => { $(`[data-r="${r}"]`).style.width = `${(st[r] / 640) * 100}%`; }); $('[data-tagtxt]').textContent = st.tag ? 'Zonnedorp' : ''; $('[data-t="tag"]').textContent = `Locatie: ${st.tag ? 'aan' : 'uit'}`; $('[data-t="nu"]').textContent = st.nu ? 'Plaatsen: nu meteen' : 'Plaatsen: morgen'; ['tag', 'nu'].forEach((k) => $(`[data-t="${k}"]`).setAttribute('aria-pressed', String(st[k])));
    g.root.querySelectorAll('.fs-foto [data-i]').forEach((e) => { const k = e.dataset.i; let p = e.querySelector('.fs-stick'); if (st.sticker.has(k) && !p) { const [, , w, h] = DING[k]; const r = Math.max(w, h) / 2 + 4; e.insertAdjacentHTML('beforeend', `<g class="fs-stick" transform="translate(${w / 2} ${h / 2})"><ellipse rx="${Math.min(r, w / 2 + 14)}" ry="${Math.min(r, h / 2 + 12)}" fill="#ff8fc7" stroke="#fff" stroke-width="5"/><path d="M0 14C-26-6-10-26 0-12 10-26 26-6 0 14z" fill="#fff"/></g>`); } else if (!st.sticker.has(k)) p?.remove(); });
  };
  klik(g, $('.fs-foto'), (k) => { if (bezig) return; if (st.sticker.has(k)) st.sticker.delete(k); else st.sticker.add(k); g.audio.play('click'); paint(); });
  g.root.querySelectorAll('[data-s]').forEach((i) => g.on(i, 'input', () => { st[i.dataset.s] = Number(i.value); paint(); })); g.root.querySelectorAll('[data-t]').forEach((b) => g.on(b, 'click', () => { st[b.dataset.t] = !st[b.dataset.t]; paint(); }));
  g.on($('[data-act="bot"]'), 'click', () => {
    if (bezig) return; const tekst = $('footer input').value.trim(); if (tekst.length < 12) { g.hint('Schrijf eerst een bijschrift van minstens een paar woorden.'); return; }
    bezig = true; pogingen += 1; $('.fs-scan').hidden = false; $('.fs-rapport').innerHTML = '<p>De bot zoekt...</p>';
    g.after(2200, () => {
      bezig = false; $('.fs-scan').hidden = true; const v = [];
      for (const k of ['trui', 'raam', 'spiegel', 'prikbord']) if (!weg(k)) v.push(SPOOR[k][2]);
      if (st.tag) v.push('De locatie staat nog aan: Zonnedorp.'); if (st.nu) v.push('Je plaatst hem nu meteen. Iedereen ziet dus waar je op dit moment bent.'); if (VERRAADT.test(tekst)) v.push(`In je bijschrift staat iets verklappends: "${tekst.match(VERRAADT)[0]}".`);
      $('.fs-rapport').innerHTML = `<span class="gk-label">Rapport van de bot</span>${v.length ? `<ul>${v.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p>Niets gevonden. Ik zie iemand met een blij gezicht, maar ik weet niet waar.</p>'}`;
      if (v.length) { g.wrong(v.length > 3 ? 'De bot vindt nog veel. Begin met de achtergrond.' : `Bijna. De bot vindt nog ${v.length === 1 ? 'één ding' : `${v.length} dingen`}.`); return; }
      if (leuk() < MIN) { g.hint('Veilig, maar er is weinig foto over. Met bijsnijden haal je twee dingen in één keer weg. Dan heb je minder stickers nodig.'); return; }
      bezig = true; g.good('Veilig en nog steeds leuk. Plaatsen maar.', $('.fs-post')); g.after(2600, () => g.finish({ score: 110 - pogingen * 10, stars: pogingen <= 3 ? 3 : pogingen <= 6 ? 2 : 1, titel: 'Jij bepaalt wat mensen zien', tekst: `De bot had ${pogingen} ${pogingen === 1 ? 'zoektocht' : 'zoektochten'} en gaf het op. Je laat zien wie je bent, zonder te vertellen waar je bent.`, geleerd: 'Drie vaste checks: de achtergrond, de locatie en het moment. Thuis pas posten is al een grote stap.' }));
    });
  });
  paint();
}
export default defineModule({ css: 'foto-speurder', levels: { starter: selfie, pro: (g) => dorp(g, 3), master: eigen, eindeloos: (g) => dorp(g, 0) } });
