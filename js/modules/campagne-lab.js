// Campagne Lab: maak een poster waar mensen echt iets door gaan doen.
//
// De voorbijgangers zijn nagebootst. Ze letten op opvallen, snappen, voelen en doen. Teksten blijven in de browser.
//
// Starter    Knap een zwakke poster voor een goed doel op.
// Pro        Hetzelfde doel, twee heel verschillende groepen.
// Master     A/B-test: verander steeds één ding en ontdek wat werkt.
// Eindeloos  Steeds een ander doel en een andere groep.
//
// Leerdoelen: 23C-1, 22A-1.

import { calm, defineModule, dots, pick, rnd, starsFor } from '../core/game-kit.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';

const KLEUR = [
  { id: 'geel', naam: 'Fel geel', bg: '#ffd43b', fg: '#1b1530', ac: '#d6336c', fel: true }, { id: 'roze', naam: 'Fel roze', bg: '#c2255c', fg: '#ffffff', ac: '#ffd43b', fel: true }, { id: 'blauw', naam: 'Donkerblauw', bg: '#1c3d6e', fg: '#ffffff', ac: '#8ce0c4', fel: false },
  { id: 'zand', naam: 'Rustig zand', bg: '#f3ead7', fg: '#2d2a24', ac: '#1f7a5c', fel: false }, { id: 'grijs', naam: 'Grijs op grijs', bg: '#b9bec9', fg: '#8c93a3', ac: '#a3a9b8', fel: false }, { id: 'lime', naam: 'Geel op wit', bg: '#ffffff', fg: '#ffe066', ac: '#ffec99', fel: true },
];
const licht = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const [x, y] = [licht(a), licht(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
// tekeningen van 200 bij 160
const BEELD = {
  afval: ['Prullenbak', '<path d="M62 62h76l-8 88H70z" fill="#2f8f5d"/><rect x="54" y="48" width="92" height="16" rx="6" fill="#1c6b45"/><path d="M82 76l4 62M100 76v62M118 76l-4 62" stroke="#fff" stroke-width="5" opacity=".6"/><g class="los"><rect x="86" y="8" width="26" height="34" rx="5" fill="#e23f56" transform="rotate(18 99 25)"/><path d="M89 16l20 6" stroke="#fff" stroke-width="5"/></g>'],
  hond: ['Hond', '<path d="M56 160c0-44 18-62 44-62s44 18 44 62z" fill="#c98f5c"/><circle cx="100" cy="66" r="38" fill="#dba774"/><path d="M66 40c-22 0-24 44-12 56 12-6 18-30 18-50zm68 0c22 0 24 44 12 56-12-6-18-30-18-50z" fill="#8a5a34"/><circle cx="86" cy="60" r="6" fill="#1b1530"/><circle cx="114" cy="60" r="6" fill="#1b1530"/><ellipse cx="100" cy="76" rx="10" ry="7" fill="#1b1530"/><path d="M100 82v8m-12 0q12 12 24 0" stroke="#1b1530" stroke-width="4" fill="none"/>'],
  samen: ['Twee vrienden', '<path d="M30 160c0-42 14-56 36-56s36 14 36 56zM98 160c0-42 14-56 36-56s36 14 36 56z" fill="#7c5cff"/><path d="M98 160c0-42 14-56 36-56s36 14 36 56z" fill="#ff8a3d"/><circle cx="66" cy="72" r="28" fill="#f0c3a0"/><circle cx="134" cy="72" r="28" fill="#a8704a"/><path d="M38 68c0-42 56-42 56 0-16-14-40-14-56 0z" fill="#d9822b"/><path d="M106 68c0-42 56-42 56 0-16-14-40-14-56 0z" fill="#1b1530"/><path d="M56 80q10 10 20 0M124 80q10 10 20 0" stroke="#1b1530" stroke-width="4" fill="none" stroke-linecap="round"/>'],
  eten: ['Boodschappentas', '<path d="M50 60h100l8 100H42z" fill="#e2b06f"/><path d="M76 60c0-38 48-38 48 0" stroke="#8a5a34" stroke-width="7" fill="none"/><path d="M58 60c0-32 14-42 22-46 6 10 8 30 4 46z" fill="#ffb547"/><circle cx="104" cy="46" r="18" fill="#e23f56"/><path d="M104 28q4-10 12-12" stroke="#1c6b45" stroke-width="5" fill="none"/><path d="M124 60c0-26 8-40 18-44 6 12 6 30 2 44z" fill="#2f8f5d"/><path d="M86 108c-14 0-8 24 14 34 22-10 28-34 14-34-8 0-12 6-14 10-2-4-6-10-14-10z" fill="#fff"/>'],
  taart: ['Taart', '<path d="M40 90h120v60H40z" fill="#ffc9de"/><path d="M40 90h120v18q-10 14-20 0-10 14-20 0-10 14-20 0-10 14-20 0-10 14-20 0-10 14-20 0-10 10-20 0z" fill="#fff"/><path d="M100 90V60" stroke="#7c5cff" stroke-width="8"/><path d="M100 36c10 12 8 22 0 22s-10-10 0-22z" fill="#ffb547"/>'],
  raket: ['Raket', '<path d="M100 8c26 24 32 60 24 96H76C68 68 74 32 100 8z" fill="#e8eaff"/><circle cx="100" cy="60" r="14" fill="#3ddcff" stroke="#7c5cff" stroke-width="6"/><path d="M76 82 52 114l24-4zM124 82l24 32-24-4z" fill="#e23f56"/><path d="M86 108h28l-14 44z" fill="#ffb547"/>'],
};
export const DOEL = [
  { id: 'afval', t: 'Een schoon schoolplein', beeld: 'afval', info: 'Donderdag 15.00 uur, verzamelen bij de fietsenstalling', w: /afval|rommel|troep|schoon|plein|vuil|blikje|natuur|dier|zwerf/i, kop: 'Mededeling inzake het gezamenlijk schoonmaken van het schoolterrein' },
  { id: 'asiel', t: 'Helpers voor het dierenasiel', beeld: 'hond', info: 'Zaterdag 10.00 uur, Asiel De Poot, Dorpsweg 5', w: /dier|hond|asiel|poot|kat|wandel|maatje|knuffel/i, kop: 'Informatie over vrijwilligerswerk in de sector dierenwelzijn' },
  { id: 'plein', t: 'Niemand alleen in de pauze', beeld: 'samen', info: 'Elke pauze, bij de groene bank op het plein', w: /alleen|samen|vriend|pauze|erbij|hoi|praat|bank|naast/i, kop: 'Aandachtspunten met betrekking tot sociale omgang tijdens pauzes' },
  { id: 'voedsel', t: 'Eten voor de voedselbank', beeld: 'eten', info: 'Inleveren tot vrijdag 12.00 uur bij de balie', w: /eten|honger|voedsel|pak|bord|tas|blik|delen|maaltijd|boodschap/i, kop: 'Verzoek tot het aanleveren van houdbare levensmiddelen' },
];
export const GROEP = {
  brug: { naam: 'Brugklassers', hoe: 'Lopen snel voorbij. Houden van felle kleuren en een korte kop.', fel: true, kop: 6, infog: 13 },
  opa: { naam: 'Opa’s en oma’s', hoe: 'Lezen rustig, maar zien slecht. Willen grote informatie en geen schreeuwende kleuren.', fel: false, kop: 9, infog: 20 },
  ouder: { naam: 'Ouders', hoe: 'Hebben weinig tijd. Willen een rustige poster en meteen weten waar en wanneer.', fel: false, kop: 8, infog: 16 },
  sport: { naam: 'Sportclub', hoe: 'Staan met een bal in de hand. Fel, kort en goed te lezen van een afstand.', fel: true, kop: 5, infog: 17 },
};
const DOE = /^(kom|doe|help|geef|ruim|breng|meld|loop|neem|pak|schrijf|bel|scan|zeg|sluit|word|maak|deel|ga|steun|red|vul|lever|vraag|schuif|stap|wandel|start|klik|praat|ontmoet|gooi|raap|adopteer|verzamel)\b/i;
const tel = (t) => t.trim().split(/\s+/).filter(Boolean).length;

/** Vier cijfers van 0 tot 100, met bij elk cijfer een tip als het beter kan. */
export function oordeel(p, doel, groep) {
  const k = KLEUR.find((x) => x.id === p.kleur); const c = contrast(k.bg, k.fg); const n = tel(p.kop); const r = {}; const eis = (naam, delen) => { let s = 0; let tip = ''; delen.forEach(([ok, punt, t]) => { if (ok) s += punt; else tip ||= t; }); r[naam] = { s, tip }; };
  eis('zien', [[p.kopg >= 34, 35, 'De kop is klein. Van een afstand ziet niemand hem.'], [p.beeldg >= 2, 30, 'Het plaatje mag groter. Daar kijken mensen als eerste naar.'], [k.fel === groep.fel, 35, groep.fel ? 'Deze groep loopt snel voorbij. Een felle kleur helpt.' : 'Deze kleur is te schreeuwerig voor deze groep.']]);
  eis('snappen', [[c >= 4.5, 35, 'De letters vallen weg tegen de achtergrond. Kies meer contrast.'], [n >= 2 && n <= groep.kop, 35, n < 2 ? 'Schrijf een kop van minstens twee woorden.' : `De kop is te lang. Houd het op ${groep.kop} woorden of minder.`], [p.infog >= groep.infog, 30, 'De informatie onderaan is te klein voor deze groep.']]);
  eis('voelen', [[p.beeld === doel.beeld, 45, 'Dit plaatje past niet bij het doel. Mensen moeten het in één blik snappen.'], [doel.w.test(p.kop) || /\?$/.test(p.kop.trim()) || /\b(jij|je|jouw|wij|we|ons|onze|samen)\b/i.test(p.kop), 35, 'De kop raakt niemand. Gebruik "jij" of "samen", stel een vraag of noem waar het om gaat.'], [!/iedereen|niemand|altijd|nooit|100 ?%|schuld|schaam|stom/i.test(p.kop + p.roep), 20, 'Overdrijven of een schuldgevoel geven werkt averechts. Haal dat woord weg.']]);
  eis('doen', [[p.info, 35, 'Waar en wanneer? Zet de informatie aan.'], [DOE.test(p.roep.trim()), 45, 'Begin de knop met een doe-woord, zoals kom, help, breng of neem.'], [tel(p.roep) >= 2 && tel(p.roep) <= 6, 20, 'Maak de knop twee tot zes woorden lang.']]);
  return r;
}
const wikkel = (t, max) => { const r = ['']; t.split(/\s+/).forEach((w) => { if ((r[r.length - 1] + w).length > max && r[r.length - 1]) r.push(''); r[r.length - 1] += `${r[r.length - 1] ? ' ' : ''}${w}`; }); return r; };
function poster(p, doel) {
  const k = KLEUR.find((x) => x.id === p.kleur); const regels = wikkel(p.kop || 'Jouw kop hier', Math.floor(330 / (p.kopg * 0.55))).slice(0, 5); const y = 26 + p.kopg; const onder = y + (regels.length - 1) * p.kopg * 1.08 + 16; const inf = p.info ? wikkel(doel.info, Math.floor(330 / (p.infog * 0.52))) : []; const infH = inf.length * p.infog * 1.25; const ruimte = Math.max(40, 440 - onder - infH - 14); const maat = Math.min(ruimte / 160, [0.7, 1.05, 1.6][p.beeldg - 1]);
  return `<svg class="cl-poster" viewBox="0 0 370 520" role="img" aria-label="Jouw poster"><rect width="370" height="520" fill="${k.bg}"/><circle cx="185" cy="${onder + ruimte / 2}" r="${maat * 92}" fill="${k.ac}" opacity=".28"/><g transform="translate(${185 - 100 * maat} ${onder + (ruimte - 160 * maat) / 2}) scale(${maat})">${BEELD[p.beeld][1]}</g><g fill="${k.fg}" text-anchor="middle"><g font-size="${p.kopg}" font-weight="800">${regels.map((r, i) => `<text x="185" y="${y + i * p.kopg * 1.08}">${esc(r)}</text>`).join('')}</g><g font-size="${p.infog}" font-weight="600">${inf.map((r, i) => `<text x="185" y="${446 - infH + p.infog + i * p.infog * 1.25}">${esc(r)}</text>`).join('')}</g></g><rect x="30" y="454" width="310" height="50" rx="25" fill="${k.fg}"/><text x="185" y="486" text-anchor="middle" font-size="${Math.min(22, 520 / Math.max(10, p.roep.length + 2))}" font-weight="800" fill="${k.bg}">${esc(p.roep || 'Jouw oproep')}</text></svg>`;
}
const HUID = ['#f0c3a0', '#a8704a', '#e2a878', '#6b4430']; const JAS = ['#7c5cff', '#ff8a3d', '#2fbf8a', '#e23f56', '#3aa7e0'];
const mens = (blij) => `<svg viewBox="0 0 60 100" aria-hidden="true"><path d="M20 66h8v32h-8zm12 0h8v32h-8z" fill="#2d2a44"/><path d="M12 72c0-28 6-36 18-36s18 8 18 36z" fill="${pick(JAS)}"/><circle cx="30" cy="22" r="14" fill="${pick(HUID)}"/><path d="M16 20c0-22 28-22 28 0-8-7-20-7-28 0z" fill="${pick(['#1b1530', '#6b3a1e', '#d9822b', '#e8e8ee'])}"/>${blij ? '<path class="hart" d="M46 2c-6 0-4 9 4 14 8-5 10-14 4-14-2 0-4 2-4 4 0-2-2-4-4-4z" fill="#e23f56"/>' : ''}</svg>`;
const straat = (el, deel) => { el.innerHTML = Array.from({ length: 10 }, (_, i) => `<i class="${i < Math.round(deel * 10) ? 'stopt' : ''}" style="--i:${i}">${mens(i < Math.round(deel * 10))}</i>`).join(''); };
const VAK = { zien: 'Valt het op?', snappen: 'Snapt men het?', voelen: 'Raakt het iemand?', doen: 'Gaat men iets doen?' };

function opdracht(g, { doel, groep, label, stip = '', norm = 80, kapot = false, klaar, mis: opMis }) {
  const G = GROEP[groep]; const p = { kop: kapot ? doel.kop : '', roep: kapot ? 'Meer informatie volgt' : '', kleur: kapot ? 'grijs' : 'zand', beeld: kapot ? 'taart' : 'raket', kopg: kapot ? 22 : 30, infog: 12, beeldg: 1, info: !kapot }; let mis = 0; let bezig = false;
  g.root.innerHTML = `<div class="gk-head"><div><span class="gk-label" data-nr>${label}</span><h3>${doel.t}</h3><p>Voor: <b>${G.naam}</b>. ${G.hoe} Haal bij alle vier de vragen minstens ${norm} punten.</p></div><div>${stip}</div></div>
    <div class="cl"><div class="cl-links"><div data-poster></div><div class="cl-straat" aria-hidden="true"></div></div>
    <div class="cl-werk"><label>Kop<input type="text" data-t="kop" maxlength="80" value="${esc(p.kop)}" placeholder="Schrijf een kop"></label><label>Knop onderaan<input type="text" data-t="roep" maxlength="40" value="${esc(p.roep)}" placeholder="Wat moet men doen?"></label>
      <fieldset><legend>Plaatje</legend><div class="cl-beeld">${Object.entries(BEELD).map(([id, [n, s]]) => `<button type="button" data-k="beeld" data-v="${id}" aria-label="${n}"><svg viewBox="0 0 200 160">${s}</svg></button>`).join('')}</div></fieldset>
      <fieldset><legend>Kleur</legend><div class="cl-kleur">${KLEUR.map((k) => `<button type="button" data-k="kleur" data-v="${k.id}" aria-label="${k.naam}" style="background:${k.bg};color:${k.fg}">Aa</button>`).join('')}</div></fieldset>
      <div class="cl-schuif"><label>Grootte kop<input type="range" data-s="kopg" min="18" max="58" value="${p.kopg}"></label><label>Grootte plaatje<input type="range" data-s="beeldg" min="1" max="3" value="${p.beeldg}"></label><label>Grootte informatie<input type="range" data-s="infog" min="10" max="26" value="${p.infog}"></label></div>
      <button type="button" class="btn" data-act="info" aria-pressed="${p.info}">Waar en wanneer tonen</button><button type="button" class="btn btn--primary" data-act="hang">${icon('users', { size: 18 })} Hang de poster op</button>
      <div class="cl-uit">${Object.entries(VAK).map(([k, t]) => `<div class="gk-meter" data-m="${k}"><span>${t}<b>?</b></span><i></i><p></p></div>`).join('')}</div></div></div>`;
  const $ = (s) => g.root.querySelector(s); const paint = () => { $('[data-poster]').innerHTML = poster(p, doel); g.root.querySelectorAll('[data-k]').forEach((b) => b.setAttribute('aria-pressed', String(p[b.dataset.k] === b.dataset.v))); $('[data-act="info"]').setAttribute('aria-pressed', String(p.info)); };
  g.root.querySelectorAll('[data-t]').forEach((i) => g.on(i, 'input', () => { p[i.dataset.t] = i.value; paint(); })); g.root.querySelectorAll('[data-s]').forEach((i) => g.on(i, 'input', () => { p[i.dataset.s] = Number(i.value); paint(); }));
  g.root.querySelectorAll('[data-k]').forEach((b) => g.on(b, 'click', () => { p[b.dataset.k] = b.dataset.v; g.audio.play('click'); paint(); })); g.on($('[data-act="info"]'), 'click', () => { p.info = !p.info; g.audio.play('click'); paint(); });
  g.on($('[data-act="hang"]'), 'click', () => {
    if (bezig) return; if (!p.kop.trim() || !p.roep.trim()) { g.hint('Schrijf eerst een kop en een tekst voor de knop.'); return; } bezig = true; const o = oordeel(p, doel, G); const som = Object.values(o).reduce((n, x) => n + x.s, 0) / 400; straat($('.cl-straat'), som);
    g.after(calm() ? 200 : 1500, () => {
      Object.entries(o).forEach(([k, { s, tip }]) => { const m = $(`[data-m="${k}"]`); m.querySelector('b').textContent = s; m.querySelector('i').style.setProperty('--v', s / 100); m.querySelector('i').style.setProperty('--m', s >= norm ? 'var(--c-volt)' : 'var(--c-coral)'); m.querySelector('p').textContent = tip; });
      const fout = Object.entries(o).filter(([, x]) => x.s < norm); if (fout.length) { bezig = false; mis += 1; g.wrong(`${Math.round(som * 10)} van de 10 mensen stoppen. ${fout[0][1].tip}`); if (opMis?.()) bezig = true; return; }
      g.good(`${Math.round(som * 10)} van de 10 mensen stoppen en doen mee.`, $('[data-poster]')); g.after(3200, () => klaar(mis));
    });
  }); paint();
}
const starter = (g) => opdracht(g, { doel: pick(DOEL), groep: 'brug', label: 'Knap deze poster op', kapot: true, klaar: (mis) => g.finish({ score: 100 - mis * 7, stars: mis <= 3 ? 3 : mis <= 6 ? 2 : 1, titel: 'Mensen blijven staan', tekst: 'Van een saaie mededeling naar een poster die iets losmaakt. Je kunt dit ook echt doen, voor iets wat jij belangrijk vindt.', geleerd: 'Een goede poster doet vier dingen: opvallen, duidelijk zijn, iemand raken en zeggen wat je kunt doen.' }) });
function pro(g) { const doel = pick(DOEL); let i = 0; let mis = 0; const rij = [pick(['brug', 'sport']), pick(['opa', 'ouder'])]; const next = () => opdracht(g, { doel, groep: rij[i], stip: dots(2, i), label: `Poster ${i + 1} van 2`, klaar: (m) => { mis += m; i += 1; if (i < 2) next(); else g.finish({ score: 100 - mis * 7, stars: starsFor(Math.max(0, mis - 1), 5), titel: 'Eén doel, twee posters', tekst: 'Dezelfde boodschap werkt niet voor iedereen. Jij paste de vorm aan en niet het doel.', geleerd: 'Denk altijd eerst aan wie je wilt bereiken. Kies daarna pas je woorden, kleur en letters.' }); } }); next(); }
function eindeloos(g) { let r = 0; let hart = 3; const next = () => { const nr = () => `Poster ${r + 1} · ${hart} kansen over`; opdracht(g, { doel: pick(DOEL), groep: pick(Object.keys(GROEP)), label: nr(), norm: r < 3 ? 80 : 100, klaar: () => { r += 1; next(); }, mis: () => { hart -= 1; g.root.querySelector('[data-nr]').textContent = nr(); if (hart > 0) return false; g.after(3000, () => g.finish({ score: r * 14, stars: r >= 5 ? 3 : r >= 3 ? 2 : r ? 1 : 0, titel: `${r} ${r === 1 ? 'poster' : 'posters'} geslaagd`, tekst: 'Lees eerst goed voor wie de poster is.', geleerd: 'Controleer je poster van een afstand. Knijp je ogen half dicht: wat zie je dan nog?' })); return true; } }); }; next(); }

// ---------- Master: A/B-test
const KNOP = { kleur: ['Kleur', [['geel', 'Fel'], ['blauw', 'Rustig']]], beeldg: ['Plaatje', [[1, 'Klein'], [3, 'Groot']]], kop: ['Kop', [[0, 'Een vraag'], [1, 'Een oproep']]], roep: ['Knop', [[0, 'Ik help mee'], [1, 'Kom ook helpen']]] };
const KOPPEN = { afval: ['Lig jij graag in de rommel?', 'Samen maken we het schoon'], asiel: ['Wie laat Bobbie uit?', 'Geef een hond een wandeling'], plein: ['Zit jij ook wel eens alleen?', 'Schuif aan op de groene bank'], voedsel: ['Wat eet jij vanavond?', 'Vul een tas voor een ander'] };
export const smaak = () => Object.fromEntries(Object.entries(KNOP).map(([k, [, o]]) => [k, pick(o)[0]]));
function master(g) {
  const doel = pick(DOEL); const lief = smaak(); const A = {}; Object.entries(KNOP).forEach(([k, [, o]]) => { A[k] = lief[k] === o[0][0] ? o[1][0] : o[0][0]; }); const gelijk = pick(Object.keys(KNOP)); A[gelijk] = lief[gelijk]; const B = { ...A }; let over = 7; let bezig = false; let mis = 0; const log = [];
  const kans = (v) => 14 + Object.keys(KNOP).filter((k) => v[k] === lief[k]).length * 17; const vol = (v) => ({ kleur: v.kleur, beeldg: v.beeldg, beeld: doel.beeld, kop: KOPPEN[doel.id][v.kop], roep: KNOP.roep[1][v.roep][1], kopg: 36, infog: 15, info: true });
  g.root.innerHTML = `<div class="gk-head"><div><h3>Welke poster werkt beter?</h3><p>Niemand weet vooraf wat mensen mooi vinden. Dus test je het. Links hangt jouw beste poster tot nu toe. Verander rechts iets en laat van allebei 100 mensen voorbijlopen. Vind de beste mix. Je hebt 7 tests.</p></div></div>
    <div class="cl-ab"><section><span class="gk-label">Poster A, nu de beste</span><div data-a></div><b class="cl-tel" data-ta></b></section><section><span class="gk-label">Poster B, jouw idee</span><div data-b></div><b class="cl-tel" data-tb></b></section>
    <aside>${Object.entries(KNOP).map(([k, [n, o]]) => `<fieldset><legend>${n} van B</legend>${o.map(([v, t]) => `<button type="button" data-k="${k}" data-v="${v}">${t}</button>`).join('')}</fieldset>`).join('')}<button type="button" class="btn btn--primary" data-act="test">${icon('users', { size: 18 })} <span>Test A tegen B (${over})</span></button><button type="button" class="btn" data-act="klaar">${icon('check', { size: 18 })} Poster A is de beste</button><ol class="cl-log"></ol></aside></div>`;
  const $ = (s) => g.root.querySelector(s); const paint = () => { $('[data-a]').innerHTML = poster(vol(A), doel); $('[data-b]').innerHTML = poster(vol(B), doel); g.root.querySelectorAll('[data-k]').forEach((b) => { b.setAttribute('aria-pressed', String(String(B[b.dataset.k]) === b.dataset.v)); b.classList.toggle('anders', String(B[b.dataset.k]) === b.dataset.v && B[b.dataset.k] !== A[b.dataset.k]); }); };
  g.on($('aside'), 'click', (e) => { const b = e.target.closest('[data-k]'); if (!b || bezig) return; const k = b.dataset.k; B[k] = k === 'kleur' ? b.dataset.v : Number(b.dataset.v); $('[data-ta]').textContent = ''; $('[data-tb]').textContent = ''; g.audio.play('click'); paint(); });
  g.on($('[data-act="test"]'), 'click', () => {
    if (bezig) return; const anders = Object.keys(KNOP).filter((k) => A[k] !== B[k]); if (!anders.length) { g.hint('De posters zijn hetzelfde. Verander eerst iets aan B.'); return; } if (!over) { g.hint('Je tests zijn op. Lever je beste poster in.'); return; } bezig = true; over -= 1; $('[data-act="test"] span').textContent = `Test A tegen B (${over})`; const a = kans(A) + rnd(-2, 2); const b = kans(B) + rnd(-2, 2); const stap = calm() ? 1 : 12; let i = 0;
    const loop = () => { i += 1; $('[data-ta]').textContent = `${Math.round((a * i) / stap)} van de 100 doen mee`; $('[data-tb]').textContent = `${Math.round((b * i) / stap)} van de 100 doen mee`; if (i < stap) { g.after(80, loop); return; }
      const naam = anders.map((k) => KNOP[k][0].toLowerCase()).join(' en '); log.unshift(`${naam}: ${b > a ? 'B wint' : b < a ? 'A blijft' : 'gelijk'} (${a} tegen ${b})`); $('.cl-log').innerHTML = log.map((l) => `<li>${l}</li>`).join('');
      if (anders.length > 1) g.say('Je veranderde meer dan één ding. Je ziet wel wie wint, maar je weet niet waardoor.'); else if (b > a) g.good(`B wint. Dit komt door de ${naam}, want de rest was gelijk.`); else g.say(`A blijft beter. Die ${naam} kun je dus laten zoals hij was.`);
      g.after(1900, () => { if (b > a) Object.assign(A, B); else Object.assign(B, A); bezig = false; paint(); }); }; loop();
  });
  g.on($('[data-act="klaar"]'), 'click', () => { if (bezig) return; const n = Object.keys(KNOP).filter((k) => A[k] === lief[k]).length; if (n < 4) { mis += 1; g.wrong(over ? `Het kan nog beter. ${4 - n === 1 ? 'Eén onderdeel is' : `${4 - n} onderdelen zijn`} nog niet ideaal. Welke heb je nog niet los getest?` : 'Het kan nog beter, maar je tests zijn op.'); if (!over) { bezig = true; g.after(2600, () => g.finish({ score: n * 15, stars: n === 3 ? 1 : 0, titel: 'Bijna de beste poster', tekst: `Je vond ${n} van de 4 beste keuzes. Test volgende keer steeds één ding tegelijk.`, geleerd: 'Verander je twee dingen tegelijk, dan weet je niet welke hielp.' })); } return; }
    bezig = true; g.good('Beter wordt het niet.', $('[data-a]')); g.after(2300, () => g.finish({ score: 70 + over * 8 - mis * 10, stars: starsFor(mis, 2), titel: 'Bewezen de beste', tekst: `Met ${7 - over} tests ging je van ${14 + 17} naar ${kans(A)} meedoeners per 100 mensen.`, geleerd: 'Dit heet een A/B-test. Grote apps doen dit de hele dag, ook met jou. Zo ontdekken ze waar jij op klikt.' })); }); paint();
}
export default defineModule({ css: 'campagne-lab', levels: { starter, pro, master, eindeloos } });
