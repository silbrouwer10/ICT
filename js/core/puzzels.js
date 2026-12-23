// Korte ICT-puzzels die De Datatoren en de duels allebei gebruiken. Elke puzzel wordt gemaakt uit een
// startgetal (seed): met hetzelfde getal krijgen twee leerlingen precies dezelfde puzzels.
//
//   const p = maakPuzzel('bits', 3, dobbel(1234));     soort, moeilijkheid 1 t/m 10, toevalsgenerator
//   toonPuzzel(el, p, { on, goed, fout, klik });       tekent en luistert; goed() één keer, fout(uitleg) vaker
//
// Een puzzel is een gewoon object: { soort, vraag, antwoord, ... }. `antwoord` gebruiken ook de tests.

import { icon } from './icons.js';
import { esc } from './ui.js';

/** Toevalsgenerator met startgetal (mulberry32). */
export function dobbel(seed) {
  let a = seed >>> 0;
  const r = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.tot = (van, tm) => van + Math.floor(r() * (tm - van + 1));
  r.kies = (l) => l[Math.floor(r() * l.length)];
  r.schud = (l) => { const a2 = [...l]; for (let i = a2.length - 1; i > 0; i -= 1) { const j = Math.floor(r() * (i + 1)); [a2[i], a2[j]] = [a2[j], a2[i]]; } return a2; };
  return r;
}

const zelfde = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

// ---------------------------------------------------------------- bits
const bits = {
  naam: 'Bits', icoon: 'binary', leer: 'Een computer telt met alleen nullen en enen. Elke plek is twee keer zoveel waard als de plek rechts ervan.',
  maak(n, r) { const b = Math.min(8, 4 + Math.floor(n / 3)); const doel = r.tot(2 ** (b - 1), 2 ** b - 1); return { b, doel, hex: n >= 7, waarden: n < 9, vraag: n >= 7 ? `Zet de schakelaars op ${doel.toString(16).toUpperCase()} (hexadecimaal)` : `Zet de schakelaars zo dat je ${doel} krijgt`, antwoord: [...doel.toString(2).padStart(b, '0')].map(Number) }; },
  toon(el, p, k) {
    const st = Array(p.b).fill(0);
    el.innerHTML = `<div class="pz-bits">${st.map((_, i) => `<button type="button" data-i="${i}" aria-pressed="false"><small>${p.waarden ? 2 ** (p.b - 1 - i) : ''}</small><b>0</b></button>`).join('')}</div><p class="pz-som" aria-live="polite"></p>${p.hex ? '<p class="pz-klein">Hexadecimaal telt door na 9: A is 10, B is 11, tot F is 15. Elke letter of elk cijfer is precies vier schakelaars.</p>' : ''}`;
    const som = el.querySelector('.pz-som'); const verf = () => { const v = parseInt(st.join(''), 2); som.textContent = p.hex ? `Nu: ${v.toString(16).toUpperCase()}` : `Nu: ${v}`; return v; }; verf();
    k.on(el, 'click', (e) => { const b = e.target.closest('[data-i]'); if (!b) return; const i = Number(b.dataset.i); st[i] = 1 - st[i]; b.setAttribute('aria-pressed', String(Boolean(st[i]))); b.querySelector('b').textContent = st[i]; k.klik(); if (verf() === p.doel) k.goed(); });
  },
  tip: (p) => `Begin links. Past ${p.waarden ? 2 ** (p.b - 1) : 'de grootste waarde'} in het getal? Zet hem dan aan en kijk wat er overblijft.`,
};

// ---------------------------------------------------------------- geheimschrift
const WOORDEN = ['ROBOT', 'PIXEL', 'WOLK', 'MUZIEK', 'VOETBAL', 'PAARD', 'GEHEIM', 'NETWERK', 'SERVER', 'KABEL', 'TOETSENBORD', 'DANSEN', 'RAKET', 'KOEKJE', 'MODEM', 'PLANEET', 'SLEUTEL', 'GITAAR', 'ALGORITME', 'DATABASE'];
const schuif = (w, s) => [...w].map((c) => String.fromCharCode(65 + (((c.charCodeAt(0) - 65 + s) % 26) + 26) % 26)).join('');
const geheim = {
  naam: 'Geheimschrift', icoon: 'key-round', leer: 'Versleutelen maakt een bericht onleesbaar voor wie de sleutel niet heeft. Het slotje in je browser doet dat ook, met een veel langere sleutel.',
  maak(n, r) { const w = r.kies(WOORDEN); const s = r.tot(1, n < 3 ? 5 : 25); const typ = n >= 6; const sl = typ ? r.tot(1, n < 9 ? 4 : 9) : s; return { typ, s: sl, code: schuif(w, sl), vraag: typ ? `Elke letter is ${sl} ${sl === 1 ? 'plek' : 'plekken'} opgeschoven. Welk woord staat er?` : 'Draai aan de sleutel tot je een woord kunt lezen', antwoord: typ ? w : s, w }; },
  toon(el, p, k) {
    if (p.typ) {
      el.innerHTML = `<div class="pz-code">${p.code}</div><div class="pz-abc" aria-hidden="true">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((c) => `<i>${c}</i>`).join('')}</div><form class="gk-bar"><input type="text" aria-label="Het woord" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="14"><button class="btn btn--primary">Klopt dit?</button></form>`;
      const inp = el.querySelector('input'); inp.focus({ preventScroll: true });
      el.querySelector('form').onsubmit = (e) => e.preventDefault();
      k.on(el.querySelector('form'), 'submit', () => { const v = inp.value.trim().toUpperCase(); if (!v) return; if (v === p.w) k.goed(); else k.fout(v.length !== p.w.length ? `Het woord heeft ${p.w.length} letters.` : `Schuif elke letter ${p.s} terug. De ${p.code[0]} wordt een ${p.w[0]}.`); });
      return;
    }
    el.innerHTML = `<div class="pz-code">${p.code}</div><div class="pz-code pz-code--uit" aria-live="polite">${p.code}</div><label class="pz-schuif"><span>Sleutel: <b>0</b></span><input type="range" min="0" max="25" value="0" aria-label="Sleutel"></label><button type="button" class="btn btn--primary" data-ok>Dit is het woord</button>`;
    const inp = el.querySelector('input'); const uit = el.querySelector('.pz-code--uit');
    k.on(inp, 'input', () => { uit.textContent = schuif(p.code, -Number(inp.value)); el.querySelector('label b').textContent = inp.value; });
    k.on(el.querySelector('[data-ok]'), 'click', () => { if (Number(inp.value) === p.s) k.goed(); else k.fout('Dit is nog geen Nederlands woord. Schuif rustig verder, een stap per keer.'); });
  },
  tip: (p) => (p.typ ? `Begin met de eerste letter: ${p.code[0]}, ${p.s} terug.` : 'Met de pijltjestoetsen ga je precies een stap per keer.'),
};

// ---------------------------------------------------------------- robot
const PIJL = { r: [1, 0, 'arrow-right'], l: [-1, 0, 'arrow-left'], o: [0, 1, 'arrow-right'], b: [0, -1, 'arrow-right'] };
const pijl = (d) => `<span class="pz-pijl pz-pijl--${d}">${icon(PIJL[d][2], { size: 20 })}</span>`;
const RICHTING = ['b', 'r', 'o', 'l'];
const robot = {
  naam: 'Robotroute', icoon: 'route', leer: 'Een computer voert opdrachten precies uit, een voor een. Met een herhaling schrijf je minder code.',
  maak(n, r) {
    const m = n < 4 ? 5 : 6; const draai = n >= 7;
    for (;;) {
      const x0 = r.tot(0, m - 1); const y0 = r.tot(0, m - 1); let x = x0; let y = y0; let d = 1; let ok = true; const stap = () => { x += PIJL[RICHTING[d]][0]; y += PIJL[RICHTING[d]][1]; if (x < 0 || y < 0 || x >= m || y >= m) ok = false; };
      const maakCmd = () => (draai ? r.kies(['v', 'v', 'rechts', 'links']) : r.kies(['r', 'l', 'o', 'b']));
      const doe = (c) => { if (c === 'v') stap(); else if (c === 'rechts') d = (d + 1) % 4; else if (c === 'links') d = (d + 3) % 4; else { d = RICHTING.indexOf(c); stap(); } };
      const blokken = []; const aantal = 3 + Math.floor(n / 2);
      for (let i = 0; i < aantal; i += 1) blokken.push(n >= 4 && i % 3 === 1 ? { x: r.tot(2, 3), cmds: [maakCmd(), maakCmd()].slice(0, r.tot(1, 2)) } : { x: 1, cmds: [maakCmd()] });
      for (const b of blokken) for (let i = 0; i < b.x; i += 1) b.cmds.forEach(doe);
      if (ok && (x !== x0 || y !== y0) && (!draai || blokken.flatMap((b) => b.cmds).filter((c) => c === 'v').length > 1)) return { m, x0, y0, draai, blokken, vraag: 'Waar stopt de robot? Tik op het vak', antwoord: y * m + x };
    }
  },
  toon(el, p, k) {
    const cmd = (c) => (c === 'v' ? '<span>vooruit</span>' : c === 'rechts' || c === 'links' ? `<span>draai ${c}</span>` : pijl(c));
    el.innerHTML = `<div class="pz-robot"><div class="pz-veld" style="--m:${p.m}">${Array.from({ length: p.m * p.m }, (_, i) => `<button type="button" data-i="${i}" aria-label="Rij ${Math.floor(i / p.m) + 1}, kolom ${(i % p.m) + 1}">${i === p.y0 * p.m + p.x0 ? icon('arrow-right', { size: 26 }) : ''}</button>`).join('')}</div>
      <ol class="pz-prog">${p.blokken.map((b) => `<li>${b.x > 1 ? `<em>herhaal ${b.x} keer</em>` : ''}${b.cmds.map(cmd).join('')}</li>`).join('')}</ol></div>${p.draai ? '<p class="pz-klein">De robot kijkt aan het begin naar rechts. Draaien doet hij op zijn plek.</p>' : ''}`;
    k.on(el, 'click', (e) => { const b = e.target.closest('[data-i]'); if (!b) return; if (Number(b.dataset.i) === p.antwoord) { b.classList.add('is-goed'); k.goed(); } else { b.classList.add('is-fout'); k.fout(p.blokken.some((x) => x.x > 1) ? 'Bijna. Voer een herhaling echt helemaal uit voordat je verdergaat.' : 'Loop de opdrachten met je vinger na, een voor een.'); } });
  },
  tip: () => 'Zet je vinger op de robot en volg elke regel van boven naar beneden.',
};

// ---------------------------------------------------------------- logische poorten
const waar = (x, v) => (typeof x === 'string' ? v[x] : x[0] === 'NIET' ? !waar(x[1], v) : x[0] === 'EN' ? waar(x[1], v) && waar(x[2], v) : waar(x[1], v) || waar(x[2], v));
const zin = (x, top = true) => (typeof x === 'string' ? `<b>${x}</b>` : x[0] === 'NIET' ? `<em>NIET</em> ${zin(x[1], false)}` : `${top ? '' : '( '}${zin(x[1], false)} <em>${x[0]}</em> ${zin(x[2], false)}${top ? '' : ' )'}`);
const poorten = {
  naam: 'Schakelingen', icoon: 'zap', leer: 'EN betekent dat allebei waar moeten zijn. Bij OF is een genoeg. NIET draait het om. Elke chip bestaat uit miljoenen van deze schakelingen.',
  maak(n, r) {
    const namen = ['A', 'B', 'C', 'D'].slice(0, n < 3 ? 2 : n < 7 ? 3 : 4); const lampen = n >= 5 ? 2 : 1;
    const bouw = (l) => { if (l.length === 1) return n >= 2 && r() < 0.4 ? ['NIET', l[0]] : l[0]; const i = r.tot(1, l.length - 1); return [r.kies(['EN', 'OF']), bouw(l.slice(0, i)), bouw(l.slice(i))]; };
    for (;;) {
      const uit = Array.from({ length: lampen }, (_, i) => ({ e: bouw(r.schud(namen)), aan: i === 0 || r() < 0.5 }));
      const standen = Array.from({ length: 2 ** namen.length }, (_, i) => Object.fromEntries(namen.map((x, j) => [x, Boolean((i >> j) & 1)]))); const ok = standen.filter((v) => uit.every((l) => waar(l.e, v) === l.aan));
      if (ok.length && ok.length <= standen.length / 2 && !ok.some((v) => !Object.values(v).some(Boolean))) return { namen, uit, live: n < 4, vraag: lampen === 1 ? 'Zet de schakelaars zo dat de lamp brandt' : `Lamp 1 moet aan, lamp 2 moet ${uit[1].aan ? 'ook aan' : 'uit'}`, antwoord: namen.filter((x) => ok[0][x]) };
    }
  },
  toon(el, p, k) {
    const v = Object.fromEntries(p.namen.map((x) => [x, false]));
    el.innerHTML = `<div class="pz-lampen">${p.uit.map((l, i) => `<div class="pz-lamp" data-l="${i}"><i></i><span>${p.uit.length > 1 ? `Lamp ${i + 1} ${l.aan ? 'aan' : 'uit'}: ` : ''}${zin(l.e)}</span></div>`).join('')}</div>
      <div class="pz-schak">${p.namen.map((x) => `<button type="button" data-s="${x}" aria-pressed="false"><b>${x}</b><span>uit</span></button>`).join('')}</div>${p.live ? '' : '<button type="button" class="btn btn--primary" data-ok>Stroom erop</button>'}`;
    const lampen = (aan) => el.querySelectorAll('[data-l]').forEach((d, i) => d.classList.toggle('is-aan', aan && waar(p.uit[i].e, v))); const klopt = () => p.uit.every((l) => waar(l.e, v) === l.aan); if (p.live) lampen(true);
    k.on(el, 'click', (e) => {
      const s = e.target.closest('[data-s]');
      if (s) { const x = s.dataset.s; v[x] = !v[x]; s.setAttribute('aria-pressed', String(v[x])); s.querySelector('span').textContent = v[x] ? 'aan' : 'uit'; k.klik(); lampen(p.live); if (p.live && klopt()) k.goed(); return; }
      if (e.target.closest('[data-ok]')) { lampen(true); if (klopt()) k.goed(); else k.fout('Nog niet. Reken eerst uit wat tussen de haakjes staat.'); }
    });
  },
  tip: () => 'Bij EN moeten beide kanten aan. Bij NIET moet de schakelaar juist uit.',
};

// ---------------------------------------------------------------- nepadres
const ADRESSEN = ['schoolplein', 'mijnmanege', 'filmhuis', 'muziekwinkel', 'voetbalclub', 'bibliotheek', 'sneakershop', 'dierenarts', 'zwemles', 'spelletjes', 'kledingkast', 'pretpark', 'telefoonhoek', 'dansstudio'];
const LIJKT = { o: ['0'], l: ['1', 'i'], i: ['l', '1'], e: ['3', 'c'], a: ['e', '4'], s: ['5'], b: ['6', 'd'], u: ['v'], n: ['m'], m: ['n'], c: ['e'], t: ['f'], g: ['q'], k: ['h'] };
const nepadres = {
  naam: 'Nepadres', icoon: 'globe', leer: 'Oplichters maken een adres dat bijna klopt. Een teken anders en je zit op hun site.',
  maak(n, r) {
    const echt = r.kies(ADRESSEN); const kan = [...echt].map((c, i) => [c, i]).filter(([c]) => LIJKT[c]); const [c, i] = r.kies(kan); const cijfer = LIJKT[c].filter((x) => /\d/.test(x)); const nieuw = n < 4 && cijfer.length ? r.kies(cijfer) : r.kies(LIJKT[c]);
    const voor = 'https://'; const nep = echt.slice(0, i) + nieuw + echt.slice(i + 1); const na = n >= 6 ? `.voorbeeld/${r.kies(['inloggen', 'account', 'betalen', 'prijs'])}` : '.voorbeeld';
    return { echt, tonen: n < 6, tekst: voor + nep + na, vraag: 'Een teken in dit adres is nep. Tik het aan', antwoord: voor.length + i, was: c, werd: nieuw };
  },
  toon(el, p, k) {
    el.innerHTML = `${p.tonen ? `<p class="pz-klein">Het echte adres: <b>${esc(p.echt)}.voorbeeld</b></p>` : ''}<div class="pz-url">${[...p.tekst].map((c, i) => `<button type="button" data-i="${i}">${esc(c)}</button>`).join('')}</div>`;
    k.on(el, 'click', (e) => { const b = e.target.closest('[data-i]'); if (!b) return; if (Number(b.dataset.i) === p.antwoord) { b.classList.add('is-goed'); k.goed(); } else { b.classList.add('is-fout'); k.fout('Dat teken klopt. Lees het adres letter voor letter hardop in je hoofd.'); } });
  },
  tip: (p) => `Welk woord hoort er te staan? ${p.tonen ? 'Vergelijk het met het echte adres.' : `Het begint met "${p.echt.slice(0, 3)}".`}`,
};

// ---------------------------------------------------------------- sneltoetsen
const COMBI = [['Kopieer', 'Ctrl', 'C'], ['Plak', 'Ctrl', 'V'], ['Knip', 'Ctrl', 'X'], ['Maak ongedaan', 'Ctrl', 'Z'], ['Selecteer alles', 'Ctrl', 'A'], ['Sla op', 'Ctrl', 'S'], ['Zoek op deze pagina', 'Ctrl', 'F'], ['Print', 'Ctrl', 'P'], ['Maak tekst vet', 'Ctrl', 'B'],
  ['Open een nieuw tabblad', 'Ctrl', 'T'], ['Doe opnieuw wat je net terugdraaide', 'Ctrl', 'Y'], ['Wissel van programma', 'Alt', 'Tab'], ['Open Verkenner', 'Windows', 'E'], ['Vergrendel je laptop', 'Windows', 'L'], ['Maak een schermafbeelding van een stukje scherm', 'Windows', 'Shift', 'S'], ['Haal een gesloten tabblad terug', 'Ctrl', 'Shift', 'T'], ['Plak zonder opmaak', 'Ctrl', 'Shift', 'V'], ['Ga naar je bureaublad', 'Windows', 'D']];
const toetsen = {
  naam: 'Sneltoetsen', icoon: 'keyboard', leer: 'Met sneltoetsen ben je sneller dan met de muis. Ctrl+Z redt je vaker dan je denkt.',
  maak(n, r) { const [taak, ...t] = r.kies(COMBI.slice(n < 3 ? 0 : n < 6 ? 4 : 9, n < 3 ? 9 : n < 6 ? 14 : 18)); const letters = r.schud([...new Set([t.at(-1), ...'CVXZASFPBTYELD'].filter((x) => x.length === 1))]).filter((x) => x !== t.at(-1)).slice(0, 7); if (t.at(-1).length === 1) letters.push(t.at(-1)); return { taak, letters: r.schud(letters), vraag: `${taak}. Welke toetsen druk je samen in?`, antwoord: t }; },
  toon(el, p, k) {
    let in2 = [];
    el.innerHTML = `<div class="pz-toets">${['Ctrl', 'Shift', 'Alt', 'Windows', 'Tab', ...p.letters].map((t) => `<button type="button" data-t="${t}" aria-pressed="false">${t}</button>`).join('')}</div>`;
    k.on(el, 'click', (e) => {
      const b = e.target.closest('[data-t]'); if (!b) return; const t = b.dataset.t; in2 = in2.includes(t) ? in2.filter((x) => x !== t) : [...in2, t]; k.klik(); el.querySelectorAll('[data-t]').forEach((x) => x.setAttribute('aria-pressed', String(in2.includes(x.dataset.t))));
      if (in2.length < p.antwoord.length) return;
      if (p.antwoord.every((x) => in2.includes(x))) { k.goed(); return; }
      in2 = []; el.querySelectorAll('[data-t]').forEach((x) => x.setAttribute('aria-pressed', 'false')); k.fout(`Deze combinatie begint met ${p.antwoord[0]} en heeft ${p.antwoord.length} toetsen.`);
    });
  },
  tip: (p) => `De eerste toets is ${p.antwoord[0]}. De letter lijkt vaak op het Engelse woord, zoals de C van copy.`,
};

// ---------------------------------------------------------------- bestandsgrootte op volgorde
const DINGEN = ['liedje', 'foto', 'film', 'werkstuk', 'game', 'filmpje', 'presentatie', 'podcast', 'tekening', 'back-up'];
const maat = (kb, r, n) => { const k = (x) => String(Math.round(x * 100) / 100).replace('.', ','); if (n >= 6) { const e = r.kies(['KB', 'MB', 'GB']); if (e === 'GB' && kb >= 1e4) return `${k(kb / 1e6)} GB`; if (e === 'KB' && kb < 1e7) return `${kb} KB`; } return kb >= 1e6 ? `${k(kb / 1e6)} GB` : kb >= 1000 ? `${k(kb / 1000)} MB` : `${kb} KB`; };
const volgorde = {
  naam: 'Klein naar groot', icoon: 'archive', leer: '1000 KB is 1 MB, en 1000 MB is 1 GB. Zo weet je of iets nog in een mail past.',
  maak(n, r) {
    const a = Math.min(6, 4 + Math.floor(n / 4)); const maten = new Set(); while (maten.size < a) { const e = 10 ** r.tot(1, 5) * r.tot(1, 9) * r.kies([1, 1, 1.5]); if (e >= 10 && ![...maten].some((x) => x / e < 1.3 && e / x < 1.3)) maten.add(Math.round(e)); }
    const namen = r.schud(DINGEN); const items = [...maten].map((kb, i) => ({ naam: namen[i], kb, t: maat(kb, r, n) })); return { items, vraag: 'Tik de bestanden aan van klein naar groot', antwoord: items.map((x, i) => i).sort((x, y) => items[x].kb - items[y].kb) };
  },
  toon(el, p, k) {
    let stap = 0; el.innerHTML = `<div class="pz-maten">${p.items.map((x, i) => `<button type="button" data-i="${i}"><b>${x.t}</b><span>${esc(x.naam)}</span><em></em></button>`).join('')}</div>`;
    k.on(el, 'click', (e) => { const b = e.target.closest('[data-i]'); if (!b || b.disabled) return; if (Number(b.dataset.i) !== p.antwoord[stap]) { k.fout('Er is nog iets kleiners. Kijk eerst naar KB, dan MB, dan GB. En reken om als dat nodig is.'); return; } stap += 1; b.disabled = true; b.querySelector('em').textContent = stap; k.klik(); if (stap === p.items.length) k.goed(); });
  },
  tip: () => 'Zet alles in je hoofd om naar MB: deel KB door 1000 en doe GB keer 1000.',
};

// ---------------------------------------------------------------- foutloos typen
const REGELS = [['wachtwoord', 'browser', 'toetsenbord', 'bestand', 'download', 'computer', 'internet'], ['back-up maken', 'twee vensters', 'naam@school', 'map/bestand', 'v1.2-nieuw', 'Ctrl + Z'], ['print("hoi")', '<h1>Welkom</h1>', 'score = score + 1', 'if (x > 10)', 'color: #ff5500;'], ['<a href="over.html">', 'for (let i = 0; i < 5; i++)', 'margin: 0 auto; {', "naam = input('Hoe heet je?')", 'SELECT * FROM spelers;']];
const typen = {
  naam: 'Precies typen', icoon: 'keyboard', leer: 'Code werkt alleen als elk teken klopt. Een vergeten haakje is genoeg om alles te laten stoppen.',
  maak(n, r) { const t = r.kies(REGELS[Math.min(3, Math.floor((n - 1) / 2.5))]); return { t, vraag: 'Typ dit precies na', antwoord: t }; },
  toon(el, p, k) {
    el.innerHTML = `<div class="pz-typ" aria-hidden="true">${[...p.t].map((c) => `<i>${c === ' ' ? '&nbsp;' : esc(c)}</i>`).join('')}</div><form><input type="text" aria-label="Typ na: ${esc(p.t)}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="60"></form>`;
    const inp = el.querySelector('input'); const tek = el.querySelectorAll('.pz-typ i'); inp.focus({ preventScroll: true }); el.querySelector('form').onsubmit = (e) => e.preventDefault(); inp.onpaste = (e) => e.preventDefault(); let was = 0;
    k.on(inp, 'input', () => { const v = inp.value.replace(/[‘’]/g, "'").replace(/[“”]/g, '"'); tek.forEach((t, i) => { t.className = i < v.length ? (v[i] === p.t[i] ? 'ok' : 'mis') : ''; }); const mis = [...v].findIndex((c, i) => c !== p.t[i]); if (mis >= 0 && !was) k.fout(`Teken ${mis + 1} klopt niet. Haal het weg met Backspace.`); was = mis >= 0; if (v === p.t) k.goed(); });
  },
  tip: () => 'Voor < en > houd je Shift vast. De " zit meestal naast Enter, samen met Shift.',
};

// ---------------------------------------------------------------- pixelcode
const pixels = {
  naam: 'Pixelcode', icoon: 'image', leer: 'Zo slaat een computer een plaatje kleiner op: niet elk vakje apart, maar hoeveel vakjes achter elkaar dezelfde kleur hebben.',
  maak(n, r) { const w = n < 4 ? 5 : n < 8 ? 6 : 8; const h = 2 + Math.floor(n / 3); const rij = () => { for (;;) { const x = Array.from({ length: w }, () => (r() < 0.55 ? 1 : 0)); if (x.includes(1) && x.includes(0)) return x; } }; const veld = Array.from({ length: h }, rij); const code = veld.map((x) => { const uit = []; let i = 0; while (i < w) { let j = i; while (j < w && x[j] === x[i]) j += 1; uit.push([j - i, x[i]]); i = j; } return uit; }); return { w, code, kort: n >= 7, vraag: 'Kleur de vakjes zoals de code zegt', antwoord: veld.flat() }; },
  toon(el, p, k) {
    const st = Array(p.antwoord.length).fill(0); const tekst = (c) => (p.kort ? `${c[0][1] ? '0, ' : ''}${c.map((x) => x[0]).join(', ')}` : c.map(([a, z]) => `${a} ${z ? 'vol' : 'leeg'}`).join(', '));
    el.innerHTML = `${p.kort ? '<p class="pz-klein">De getallen wisselen steeds: eerst leeg, dan vol, dan weer leeg.</p>' : ''}<div class="pz-pix">${p.code.map((c, y) => `<div><span>${tekst(c)}</span><div style="--m:${p.w}">${Array.from({ length: p.w }, (_, x) => `<button type="button" data-i="${y * p.w + x}" aria-pressed="false" aria-label="Rij ${y + 1}, vakje ${x + 1}"></button>`).join('')}</div></div>`).join('')}</div>`;
    k.on(el, 'click', (e) => { const b = e.target.closest('[data-i]'); if (!b) return; const i = Number(b.dataset.i); st[i] = 1 - st[i]; b.setAttribute('aria-pressed', String(Boolean(st[i]))); k.klik(); if (zelfde(st, p.antwoord)) k.goed(); });
  },
  tip: () => 'Doe een rij tegelijk en tel van links naar rechts.',
};

// ---------------------------------------------------------------- vind de fout
const FOUTEN = [
  (r) => { const n = r.tot(3, 9); return { doel: `Tel van 1 tot en met ${n}`, regels: ['getal = 1', `herhaal ${n} keer:`, '  laat getal zien', '  getal = getal - 1'], fout: 3, w: 'Zo telt hij terug. Er moet + 1 staan.' }; },
  (r) => { const z = r.kies([[4, 'vierkant', 90], [3, 'driehoek', 120], [6, 'zeshoek', 60]]); return { doel: `Teken een ${z[1]}`, regels: ['pen omlaag', `herhaal ${z[0] - 1} keer:`, '  vooruit 100', `  draai ${z[2]} graden`], fout: 1, w: `Een ${z[1]} heeft ${z[0]} zijden, dus ook ${z[0]} herhalingen.` }; },
  (r) => { const l = r.tot(12, 18); return { doel: `Alleen wie ${l} is of ouder mag naar binnen`, regels: ['vraag leeftijd', `als leeftijd < ${l}:`, '  open de deur', 'anders:', '  houd de deur dicht'], fout: 1, w: 'Nu mogen juist de jongeren naar binnen. Het teken moet >= zijn.' }; },
  () => ({ doel: 'Zet de lamp aan als het donker is', regels: ['meet het licht', 'als het licht is:', '  lamp aan', 'anders:', '  lamp uit'], fout: 1, w: 'De lamp brandt nu overdag. Er moet "donker" staan.' }),
  (r) => { const p = r.tot(5, 10); return { doel: `Elke raak geeft ${p} punten`, regels: ['punten = 0', 'als bal in doel:', `  punten = ${p}`, 'laat punten zien'], fout: 2, w: `Zo blijf je altijd op ${p} staan. Je moet erbij optellen: punten = punten + ${p}.` }; },
  () => ({ doel: 'Vraag het wachtwoord, hooguit drie keer', regels: ['pogingen = 0', 'herhaal zolang pogingen < 3:', '  vraag wachtwoord', '  als goed: stop met herhalen', '  pogingen = 0'], fout: 4, w: 'De teller gaat steeds terug naar 0, dus het houdt nooit op. Er moet pogingen + 1 staan.' }),
  (r) => { const k = r.tot(10, 30); return { doel: `Boven de ${k} euro geen verzendkosten`, regels: ['kosten = 4', `als bedrag > ${k}:`, '  kosten = 4', 'totaal = bedrag + kosten'], fout: 2, w: 'Boven die grens moeten de kosten 0 worden.' }; },
  () => ({ doel: 'Zoek het hoogste cijfer in een lijst', regels: ['hoogste = 0', 'voor elk cijfer in de lijst:', '  als cijfer < hoogste:', '    hoogste = cijfer', 'laat hoogste zien'], fout: 2, w: 'Hij onthoudt nu nooit iets. Een cijfer moet groter zijn dan het hoogste tot nu toe.' }),
  () => ({ doel: 'Reken het gemiddelde van een lijst uit', regels: ['som = 0', 'voor elk getal in de lijst:', '  som = som + getal', 'gemiddelde = som x aantal'], fout: 3, w: 'Een gemiddelde krijg je door te delen: som / aantal.' }),
  () => ({ doel: 'Wissel de inhoud van beker A en beker B', regels: ['leeg = A', 'A = B', 'B = A'], fout: 2, w: 'A is op dat moment al overschreven. In B moet wat je in "leeg" bewaarde.' }),
];
const debug = {
  naam: 'Vind de fout', icoon: 'bug', leer: 'Fouten zoeken heet debuggen. Programmeurs doen dat elke dag: rustig regel voor regel nalopen wat er echt gebeurt.',
  maak(n, r) { const x = r.kies(n < 4 ? FOUTEN.slice(0, 5) : n < 7 ? FOUTEN.slice(2, 8) : FOUTEN.slice(5))(r); return { ...x, vraag: `${x.doel}. Welke regel is fout?`, antwoord: x.fout }; },
  toon(el, p, k) {
    el.innerHTML = `<div class="pz-debug">${p.regels.map((t, i) => `<button type="button" data-i="${i}"><small>${i + 1}</small><code>${esc(t).replace(/^ +/, (s) => '&nbsp;'.repeat(s.length * 2))}</code></button>`).join('')}</div>`;
    k.on(el, 'click', (e) => { const b = e.target.closest('[data-i]'); if (!b) return; if (Number(b.dataset.i) === p.fout) { b.classList.add('is-goed'); k.goed(p.w); } else { b.classList.add('is-fout'); k.fout('Deze regel klopt. Doe alsof jij de computer bent en voer elke regel uit.'); } });
  },
  tip: (p) => `Wat moet er gebeuren? ${p.doel}. Voer het in je hoofd een keer uit.`,
};

// ---------------------------------------------------------------- filteren met regels
const KLEUR = ['rood', 'blauw', 'groen']; const SPUL = ['pet', 'trui', 'bal', 'tas', 'schoen', 'sjaal'];
const filter = {
  naam: 'Datafilter', icoon: 'funnel', leer: 'Een webwinkel zoekt zo in duizenden producten. Met EN blijft er minder over, met OF juist meer.',
  maak(n, r) {
    const a = n < 5 ? 6 : 8;
    for (;;) {
      const rijen = Array.from({ length: a }, () => ({ wat: r.kies(SPUL), kleur: r.kies(KLEUR), prijs: r.tot(3, 40) })); const p = r.tot(10, 30); const kl = r.kies(KLEUR); const kl2 = r.kies(KLEUR.filter((x) => x !== kl)); const sp = r.kies(SPUL);
      const [tekst, f] = r.kies(n < 3 ? [[`prijs < ${p}`, (x) => x.prijs < p], [`kleur = ${kl}`, (x) => x.kleur === kl]] : n < 6 ? [[`kleur = ${kl} EN prijs < ${p}`, (x) => x.kleur === kl && x.prijs < p], [`kleur = ${kl} OF prijs > ${p}`, (x) => x.kleur === kl || x.prijs > p]] : [[`(kleur = ${kl} OF kleur = ${kl2}) EN prijs < ${p}`, (x) => x.kleur !== KLEUR.find((y) => y !== kl && y !== kl2) && x.prijs < p], [`NIET kleur = ${kl} EN prijs >= ${p}`, (x) => x.kleur !== kl && x.prijs >= p], [`wat = ${sp} OF (kleur = ${kl} EN NIET prijs > ${p})`, (x) => x.wat === sp || (x.kleur === kl && x.prijs <= p)]]);
      const goed = rijen.map((x, i) => (f(x) ? i : -1)).filter((i) => i >= 0); if (goed.length >= 2 && goed.length <= a - 2) return { rijen, regel: tekst, vraag: 'Tik alle rijen aan die bij deze regel horen', antwoord: goed };
    }
  },
  toon(el, p, k) {
    const st = new Set(); el.innerHTML = `<div class="pz-regel">${esc(p.regel)}</div><div class="pz-tabel">${p.rijen.map((x, i) => `<button type="button" data-i="${i}" aria-pressed="false"><i class="pz-kl pz-kl--${x.kleur}"></i><b>${x.wat}</b><span>${x.kleur}</span><span>${x.prijs} euro</span></button>`).join('')}</div><button type="button" class="btn btn--primary" data-ok>Klaar</button>`;
    k.on(el, 'click', (e) => {
      const b = e.target.closest('[data-i]'); if (b) { const i = Number(b.dataset.i); if (st.has(i)) st.delete(i); else st.add(i); b.setAttribute('aria-pressed', String(st.has(i))); k.klik(); return; }
      if (!e.target.closest('[data-ok]')) return; const teveel = [...st].filter((i) => !p.antwoord.includes(i)).length; const mist = p.antwoord.filter((i) => !st.has(i)).length;
      if (!teveel && !mist) k.goed(); else k.fout([teveel && `${teveel} te veel`, mist && `${mist} te weinig`].filter(Boolean).join(' en ').replace(/^./, (c) => c.toUpperCase()) + '. Loop elke rij na met de regel ernaast.');
    });
  },
  tip: () => 'Kijk eerst naar wat tussen haakjes staat. Bij EN moet alles kloppen, bij OF is een genoeg.',
};

export const PUZZELS = { bits, toetsen, nepadres, robot, pixels, volgorde, poorten, geheim, typen, filter, debug };
export const PUZZELSOORTEN = Object.keys(PUZZELS);

export function maakPuzzel(soort, n, r) { return { soort, n, ...PUZZELS[soort].maak(Math.max(1, Math.min(10, n)), r) }; }

/** Tekent een puzzel. k: { on(doel, type, fn), goed(extra?), fout(uitleg), klik() }. Na goed() reageert hij niet meer. */
export function toonPuzzel(el, p, k) {
  let klaar = false; const vak = document.createElement('div'); vak.className = `pz pz--${p.soort}`;
  vak.innerHTML = `<p class="pz-vraag">${esc(p.vraag)}</p><div class="pz-vak"></div>`; el.replaceChildren(vak);
  PUZZELS[p.soort].toon(vak.lastElementChild, p, {
    on: (d, t, f) => k.on(d, t, (e) => { if (!klaar) f(e); }), klik: () => k.klik?.(),
    goed: (extra) => { klaar = true; vak.classList.add('is-klaar'); k.goed(extra); },
    fout: (t) => { vak.classList.remove('gk-shake'); void vak.offsetWidth; vak.classList.add('gk-shake'); k.fout(t); },
  });
}
