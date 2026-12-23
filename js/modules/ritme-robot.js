// Ritme Robot: programmeer een danser met blokken. Elke tel is één beweging.
//
// Starter    Een dans nadoen. Al snel heb je de herhaal-lus nodig.
// Pro        Het refrein: maak één keer een eigen blok en gebruik het steeds opnieuw.
// Master     Zoek de fout in de dans van een ander, en gebruik "elke zoveelste tel" (als-dan).
// Eindeloos  Steeds nieuwe dansen. Kun jij ze net zo kort schrijven als de computer?
//
// Leerdoelen: 22A-1, 22B-1, 22B-3, 22B-4, 22B-5. Werkt zonder geluid: de maat zie je als lichtpuls.

import { defineModule, dots, pick, rnd, starsFor } from '../core/game-kit.js';
import { icon } from '../core/icons.js';

// Houding: [opzij, omhoog, draai, arm links, arm rechts, been links, been rechts, platdrukken]
export const MOVES = {
  klap:   ['Klap', [0, 0, 0, 150, -150, 0, 0, 1], '#3ddcff'],
  links:  ['Links', [-26, 0, -6, 70, 20, 26, -6, 1], '#ffb547'],
  rechts: ['Rechts', [26, 0, 6, -20, -70, 6, -26, 1], '#c6f432'],
  spring: ['Spring', [0, -30, 0, 120, -120, 30, -30, 1], '#ff6b6b'],
  draai:  ['Draai', [0, -4, 360, 85, -85, 10, -10, 1], '#b79bff'],
  buk:    ['Buk', [0, 16, 0, 35, -35, 38, -38, .82], '#ff8fc7'],
};
const RUST = [0, 0, 0, 12, -12, 0, 0, 1];
const danser = (h, kleur = '#7c5cff') => `<g class="rr-lijf" style="transform:translate(${h[0]}px,${h[1]}px) rotate(${h[2]}deg) scaleY(${h[7]})">
  <g class="rr-been" style="transform:rotate(${h[5]}deg)"><rect x="-19" y="24" width="13" height="44" rx="6.5" fill="#dfe3ff"/><rect x="-25" y="60" width="21" height="11" rx="5.5" fill="${kleur}"/></g>
  <g class="rr-been" style="transform:rotate(${h[6]}deg)"><rect x="6" y="24" width="13" height="44" rx="6.5" fill="#dfe3ff"/><rect x="4" y="60" width="21" height="11" rx="5.5" fill="${kleur}"/></g>
  <g class="rr-arm" style="transform-origin:-24px -12px;transform:rotate(${h[3]}deg)"><rect x="-32" y="-14" width="12" height="46" rx="6" fill="#aab2ff"/><circle cx="-26" cy="34" r="8" fill="${kleur}"/></g>
  <g class="rr-arm" style="transform-origin:24px -12px;transform:rotate(${h[4]}deg)"><rect x="20" y="-14" width="12" height="46" rx="6" fill="#aab2ff"/><circle cx="26" cy="34" r="8" fill="${kleur}"/></g>
  <rect x="-26" y="-20" width="52" height="50" rx="16" fill="${kleur}"/><rect x="-13" y="-7" width="26" height="16" rx="6" fill="#fff" opacity=".28"/>
  <rect x="-24" y="-64" width="48" height="40" rx="16" fill="#eef0ff"/><rect x="-17" y="-53" width="34" height="17" rx="8.5" fill="#12142b"/><circle cx="-8" cy="-44.5" r="3.5" fill="#c6f432"/><circle cx="8" cy="-44.5" r="3.5" fill="#c6f432"/><path d="M0-64v-10" stroke="#eef0ff" stroke-width="4"/><circle cy="-77" r="5" fill="#ffb547"/></g>`;
const mini = (m) => { const h = [...MOVES[m][1]]; if (m === 'draai') h[2] = 24; return `<svg viewBox="-62 -112 124 196" aria-hidden="true">${danser(h, MOVES[m][2])}</svg>`; };

// ---------- het programma
// Blok: { m: 'klap' } | { r: 4, b: [...] } herhaal | { k: 4, b: [...], e: [...] } elke k-de tel, anders | { f: true } refrein
export const tel = (lijst) => lijst.reduce((n, x) => n + 1 + (x.b ? tel(x.b) : 0) + (x.e ? tel(x.e) : 0), 0);
export function speel(prog, refrein = [], max = 200) {
  const uit = []; // [{ m, x }] met het blok erbij, zodat we het kunnen laten oplichten
  const loop = (lijst, diep) => {
    for (const x of lijst) {
      if (uit.length > max || diep > 8) return;
      if (x.m) uit.push({ m: x.m, x });
      else if (x.r) for (let i = 0; i < x.r; i++) { const voor = uit.length; loop(x.b, diep + 1); if (uit.length === voor) break; }
      else if (x.k) loop((uit.length + 1) % x.k === 0 ? x.b : x.e, diep + 1);
      else if (x.f) loop(refrein, diep + 1);
    }
  };
  loop(prog, 0); return uit;
}
const M = (...n) => n.map((m) => ({ m })); const R = (r, ...b) => ({ r, b }); const K = (k, b, e) => ({ k, b, e }); const F = () => ({ f: true });
const plat = (p, f) => speel(p, f).map((s) => s.m);

export const RONDES = {
  starter: [
    { t: 'Doe deze dans na', u: 'Klik op bewegingen. Ze komen onder elkaar in je programma. De robot doet ze van boven naar beneden.', prog: M('klap', 'klap', 'spring', 'draai'), max: 4, blok: [] },
    { t: 'Nu met een lus', u: 'Acht tellen, maar je krijgt maar vier blokken. Zet bewegingen in een herhaal-blok.', prog: [R(4, ...M('klap')), R(4, ...M('links'))], max: 4, blok: ['r'], tip: 'Klik op Herhaal. Alles wat je daarna toevoegt komt in de lus. Met plus en min kies je hoe vaak.' },
    { t: 'Heen en weer', u: 'Welk stukje komt steeds terug? Dat hoort in de lus.', prog: [R(4, ...M('links', 'rechts'))], max: 3, blok: ['r'] },
    { t: 'De finale', u: 'Zoek het patroon dat twee keer voorkomt.', prog: [R(2, ...M('klap', 'spring', 'spring', 'draai'))], max: 5, blok: ['r'] },
  ],
  pro: [
    { t: 'Maak een refrein', u: 'Een liedje heeft een refrein, je code ook. Zet het stukje dat terugkomt in het refrein-vak. Daarna is het één blok.', refrein: M('klap', 'spring', 'draai'), prog: [F(), ...M('links'), F(), ...M('rechts'), F()], max: 8, blok: ['r', 'f'], tip: 'Klik op het vak Refrein om daar blokken in te zetten. Klik daarna op Mijn dans en voeg het refrein-blok toe.' },
    { t: 'Dubbel refrein', u: 'Combineer een lus met je refrein.', refrein: M('klap', 'klap', 'spring', 'draai'), prog: [R(2, F()), ...M('links', 'links'), R(2, F())], max: 10, blok: ['r', 'f'] },
    { t: 'Lus in je refrein', u: 'Twintig tellen in acht blokken. Dat kan, als je refrein zelf ook slim is.', refrein: [R(3, ...M('klap', 'buk'))], prog: [F(), ...M('draai'), F(), ...M('spring'), F()], max: 8, blok: ['r', 'f'] },
  ],
  master: [
    { t: 'Uit de maat', u: 'Dit programma is van een teamgenoot, maar er zit een fout in. Speel het af, kijk waar het misgaat en herstel alleen dat.', prog: [R(3, ...M('klap', 'klap', 'spring', 'draai'))], begin: [R(3, ...M('klap', 'spring', 'klap', 'draai'))], max: 5, blok: ['r'], tip: 'Dit heet debuggen. Speel af tot de fout. Verplaats een blok met het pijltje, of haal het weg.' },
    { t: 'Elke vierde tel', u: 'Zestien tellen in vier blokken. Gebruik het blok "Elke 4 tellen", met iets voor die tel en iets voor de rest.', prog: [R(16, K(4, M('spring'), M('klap')))], max: 4, blok: ['r', 'k'], tip: 'Zet "Elke 4 tellen" in een lus van 16. In "dan" komt de sprong, in "anders" de klap.' },
    { t: 'Twee helften', u: 'Halverwege verandert de dans. Je hebt twee lussen nodig, met in elke lus een keuze.', prog: [R(8, K(2, M('draai'), M('links'))), R(8, K(2, M('rechts'), M('spring')))], max: 8, blok: ['r', 'k'] },
  ],
};
function maakRonde(n) {
  const mv = () => pick(Object.keys(MOVES)); const stuk = (k) => { const s = []; while (s.length < k) { const m = mv(); if (s[s.length - 1]?.m !== m) s.push({ m }); } return s; };
  const soort = n < 2 ? 0 : n < 5 ? rnd(0, 1) : rnd(0, 3); let r;
  if (soort === 0) r = { prog: [R(rnd(3, 4 + Math.min(4, n)), ...stuk(2))], blok: ['r'] };
  else if (soort === 1) r = { prog: [R(rnd(2, 4), ...stuk(3)), R(rnd(3, 6), ...stuk(1))], blok: ['r'] };
  else if (soort === 2) { const f = stuk(4); r = { refrein: f, prog: [F(), ...stuk(1), F(), ...stuk(1), F()], blok: ['r', 'f'] }; }
  else { const [a, b] = stuk(2); r = { prog: [R(pick([8, 12, 16]), K(pick([2, 4]), [a], [b]))], blok: ['r', 'k'] }; }
  return { ...r, t: `Dans ${n + 1}`, u: 'Een nieuwe dans. Zoek het patroon en schrijf het zo kort mogelijk.', max: tel(r.prog) + tel(r.refrein || []) };
}

function spel(g, rondes) {
  const eindeloos = !rondes; let n = 0; let fouten = 0; let r; let prog; let refrein; let plek; let bezig = false; let doel; let stap = null;
  g.root.innerHTML = `<div class="gk-head"><div><span class="gk-label" data-nr></span><h3 data-t aria-live="polite"></h3><p data-u></p></div><div data-d></div></div>
    <div class="rr"><div class="rr-links"><div class="rr-podium"><div class="rr-licht" aria-hidden="true"><i></i><i></i><i></i><i></i></div><svg viewBox="-110 -105 220 190" role="img" aria-label="De robot op het podium"><ellipse cx="0" cy="74" rx="62" ry="9" fill="#000" opacity=".35"/><g data-r></g></svg></div>
      <div><span class="gk-label">Zo moet de dans worden</span><ol class="rr-doel"></ol></div></div>
      <div class="rr-code"><div class="rr-bakje" role="group" aria-label="Blokken om toe te voegen"></div><div data-code></div></div></div>
    <div class="gk-bar"><button type="button" class="btn btn--primary" data-act="speel">${icon('play', { size: 18 })} Dansen maar</button><button type="button" class="btn" data-act="wis">${icon('rotate-ccw', { size: 18 })} Opnieuw</button><span class="spacer"></span><b class="rr-aantal" data-n aria-live="polite"></b></div>`;
  const $ = (s) => g.root.querySelector(s); const pop = $('[data-r]'); const kopie = (x) => JSON.parse(JSON.stringify(x));
  // Eerst één keer tekenen, daarna alleen de houding aanpassen. Zo bewegen armen en benen vloeiend.
  pop.innerHTML = danser(RUST); const [lijf, bl, br, al, ar] = ['.rr-lijf', '.rr-been', '.rr-been:nth-of-type(2)', '.rr-arm', '.rr-arm:nth-of-type(4)'].map((s) => pop.querySelector(s)); let draai = 0;
  const zet = (h) => { if (h[2] === 360) draai += 360; const hoek = h[2] === 360 ? draai : draai + h[2]; lijf.style.transform = `translate(${h[0]}px,${h[1]}px) rotate(${hoek}deg) scaleY(${h[7]})`; al.style.transform = `rotate(${h[3]}deg)`; ar.style.transform = `rotate(${h[4]}deg)`; bl.style.transform = `rotate(${h[5]}deg)`; br.style.transform = `rotate(${h[6]}deg)`; };

  // Alle blokken krijgen een adres, zoals "p.0.b.2": programma, eerste blok, vak b, derde blok.
  const lijstVan = (adres) => adres.split('.').reduce((o, k) => (k === 'p' ? prog : k === 'f' ? refrein : o[k]), null);
  const vak = (lijst, adres, naam) => `<div class="rr-vak ${plek === adres ? 'is-plek' : ''}"><button type="button" class="rr-vak__kop" data-plek="${adres}" aria-pressed="${plek === adres}">${naam}<small>${plek === adres ? 'hier komt je volgende blok' : 'klik om hier toe te voegen'}</small></button>
    <div class="rr-lijst">${lijst.map((x, i) => blok(x, `${adres}.${i}`, i)).join('')}</div></div>`;
  const knoppen = (a, i) => `<span class="rr-kn">${i ? `<button type="button" data-op="${a}" aria-label="Omhoog"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 16V5M5 9.5 10 4.5l5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>` : ''}<button type="button" data-weg="${a}" aria-label="Verwijder blok">${icon('x', { size: 16 })}</button></span>`;
  const getal = (a, v, k) => `<span class="rr-getal"><button type="button" data-min="${a}.${k}" aria-label="Minder">${icon('minus', { size: 14 })}</button><b>${v}</b><button type="button" data-plus="${a}.${k}" aria-label="Meer">${icon('plus', { size: 14 })}</button></span>`;
  const blok = (x, a, i) => {
    const aan = stap === x ? 'is-aan' : '';
    if (x.m) return `<div class="rr-blok ${aan}" style="--k:${MOVES[x.m][2]}">${mini(x.m)}<b>${MOVES[x.m][0]}</b>${knoppen(a, i)}</div>`;
    if (x.f) return `<div class="rr-blok rr-blok--f" style="--k:#ff5fa8">${icon('music', { size: 20 })}<b>Refrein</b>${knoppen(a, i)}</div>`;
    if (x.r) return `<div class="rr-groep" style="--k:#7c5cff"><div class="rr-groep__kop"><b>Herhaal</b>${getal(a, x.r, 'r')}<span>keer</span>${knoppen(a, i)}</div>${vak(x.b, `${a}.b`, 'In de lus')}</div>`;
    return `<div class="rr-groep" style="--k:#d9620b"><div class="rr-groep__kop"><b>Elke</b>${getal(a, x.k, 'k')}<span>tellen</span>${knoppen(a, i)}</div>${vak(x.b, `${a}.b`, 'Dan')}${vak(x.e, `${a}.e`, 'Anders')}</div>`;
  };
  const code = () => {
    $('[data-code]').innerHTML = (r.blok.includes('f') ? vak(refrein, 'f', 'Refrein') : '') + vak(prog, 'p', 'Mijn dans');
    const t = tel(prog) + tel(refrein); $('[data-n]').textContent = `${t} van ${r.max} blokken`; $('[data-n]').classList.toggle('is-veel', t > r.max);
  };
  const rust = () => { stap = null; zet(RUST); g.root.querySelectorAll('.rr-doel li').forEach((l) => { l.className = ''; }); };
  const nieuw = () => {
    r = eindeloos ? maakRonde(n) : rondes[n]; doel = plat(r.prog, r.refrein); prog = kopie(r.begin || []); refrein = []; plek = r.blok.includes('f') ? 'f' : 'p';
    $('[data-nr]').textContent = eindeloos ? `Dans ${n + 1} · ${3 - fouten} kansen over` : `${doel.length} tellen`; $('[data-t]').textContent = r.t; $('[data-u]').textContent = r.u; $('[data-d]').innerHTML = eindeloos ? '' : dots(rondes.length, n);
    $('.rr-doel').innerHTML = doel.map((m, i) => `<li style="--k:${MOVES[m][2]}" title="Tel ${i + 1}: ${MOVES[m][0]}">${mini(m)}<small>${i + 1}</small></li>`).join('');
    $('.rr-bakje').innerHTML = Object.entries(MOVES).map(([m, [naam, , k]]) => `<button type="button" data-m="${m}" style="--k:${k}">${mini(m)}<span>${naam}</span></button>`).join('')
      + (r.blok.includes('r') ? `<button type="button" data-b="r" style="--k:#7c5cff">${icon('undo-2', { size: 22 })}<span>Herhaal</span></button>` : '') + (r.blok.includes('k') ? `<button type="button" data-b="k" style="--k:#d9620b">${icon('route', { size: 22 })}<span>Elke 4 tellen</span></button>` : '') + (r.blok.includes('f') ? `<button type="button" data-b="f" style="--k:#ff5fa8">${icon('music', { size: 22 })}<span>Refrein</span></button>` : '');
    rust(); code(); if (r.tip) g.after(1200, () => g.hint(r.tip));
  };
  const erbij = (x) => {
    if (bezig) return; const lijst = lijstVan(plek);
    if (x.f && plek.startsWith('f')) { g.hint('Een refrein kan niet in zichzelf zitten. Dan zou het nooit stoppen. Klik eerst op "Mijn dans".'); return; }
    if (tel(prog) + tel(refrein) >= 30) { g.hint('Zoveel blokken heb je niet nodig. Haal er eerst een paar weg.'); return; }
    lijst.push(x); g.audio.play('click'); if (x.b) plek = `${plek}.${lijst.length - 1}.b`; code();
  };
  g.on($('.rr-bakje'), 'click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) erbij({ m: b.dataset.m }); else erbij({ r: { r: 4, b: [] }, k: { k: 4, b: [], e: [] }, f: { f: true } }[b.dataset.b]); });
  g.on($('[data-code]'), 'click', (e) => {
    const b = e.target.closest('button'); if (!b || bezig) return; const d = b.dataset;
    if (d.plek) plek = d.plek;
    const knip = (a) => { const i = a.lastIndexOf('.'); return [lijstVan(a.slice(0, i)), Number(a.slice(i + 1)), a.slice(0, i)]; };
    if (d.weg) { const [l, i, ouder] = knip(d.weg); l.splice(i, 1); if (plek.startsWith(`${ouder}.`)) plek = ouder; }
    if (d.op) { const [l, i, ouder] = knip(d.op); [l[i - 1], l[i]] = [l[i], l[i - 1]]; if (plek.startsWith(`${ouder}.`)) plek = ouder; }
    if (d.plus || d.min) { const a = d.plus || d.min; const i = a.lastIndexOf('.'); const x = lijstVan(a.slice(0, i)); const k = a.slice(i + 1); x[k] = Math.max(2, Math.min(k === 'r' ? 20 : 8, x[k] + (d.plus ? 1 : -1))); }
    g.audio.play('click'); code();
  });
  g.on($('[data-act="wis"]'), 'click', () => { if (bezig) return; prog = kopie(r.begin || []); refrein = []; plek = r.blok.includes('f') ? 'f' : 'p'; rust(); code(); });
  const mis = (tekst) => { bezig = false; fouten += 1; g.wrong(tekst); g.root.querySelector('.rr-podium').classList.add('gk-shake'); g.after(450, () => $('.rr-podium')?.classList.remove('gk-shake')); if (eindeloos) { $('[data-nr]').textContent = `Dans ${n + 1} · ${3 - fouten} kansen over`; if (fouten >= 3) g.after(1600, einde); } g.after(900, () => { if (!bezig) { rust(); code(); } }); };
  const einde = () => g.finish({ score: n * 10, stars: n >= 8 ? 3 : n >= 4 ? 2 : n >= 1 ? 1 : 0, titel: n ? `${n} ${n === 1 ? 'dans' : 'dansen'} op rij` : 'De robot moet nog oefenen', tekst: n ? 'Je zag steeds sneller welk stukje terugkomt.' : 'Zoek eerst het stukje dat terugkomt. Probeer daarna nog eens.', geleerd: 'Een programmeur zoekt altijd naar herhaling. Korte code is makkelijker te lezen en te repareren.' });
  g.on($('[data-act="speel"]'), 'click', () => {
    if (bezig) return; const uit = speel(prog, refrein); const t = tel(prog) + tel(refrein);
    if (!uit.length) { g.hint(prog.length ? 'Er zit nog geen beweging in je dans.' : r.blok.includes('f') && refrein.length ? 'Je refrein is klaar, maar "Mijn dans" is nog leeg. Zet het refrein-blok daarin.' : 'Je programma is nog leeg. Klik op een beweging.'); return; }
    bezig = true; rust(); const cel = [...g.root.querySelectorAll('.rr-doel li')]; const tempo = uit.length > 12 ? 380 : 520; const licht = $('.rr-licht');
    const maat = (i) => {
      cel[i - 1]?.classList.remove('nu');
      if (i >= uit.length || i >= doel.length) {
        if (uit.length < doel.length) { mis(`De dans stopt na ${uit.length} tellen, maar er zijn er ${doel.length}. Moet er iets vaker?`); return; }
        if (uit.length > doel.length) { mis(`De robot danst door na tel ${doel.length}. Herhaal je iets te vaak?`); return; }
        zet(RUST);
        if (t > r.max) { bezig = false; g.hint(`De dans klopt! Alleen gebruik je ${t} blokken en het kan in ${r.max}. Zie je een stukje dat steeds terugkomt?`); stap = null; code(); return; }
        g.good(eindeloos ? 'Precies op de maat.' : ['Strak op de maat.', 'Ja! Zo kort kan het dus.', 'Mooi. Dit is hoe animators en programmeurs denken.'][n % 3], $('.rr-podium')); n += 1;
        g.after(1500, () => { bezig = false; if (eindeloos || n < rondes.length) nieuw(); else g.finish({ score: 100 - fouten * 5, stars: starsFor(fouten, 5), ...SLOT[g.level] }); }); return;
      }
      stap = uit[i].x; zet(MOVES[uit[i].m][1]); licht.dataset.tel = i % 4; g.audio.play('click'); code();
      if (uit[i].m !== doel[i]) { cel[i].className = 'fout'; g.after(tempo, () => mis(`Tel ${i + 1} gaat mis. Daar hoort ${MOVES[doel[i]][0].toLowerCase()}, maar jouw code zegt ${MOVES[uit[i].m][0].toLowerCase()}. Het blok dat oplichtte is de plek om te kijken.`)); return; }
      cel[i].className = 'goed nu'; g.after(tempo, () => maat(i + 1));
    };
    maat(0);
  });
  nieuw();
}
const SLOT = {
  starter: { titel: 'Jouw robot danst', tekst: 'Je schreef een programma: stappen in een vaste volgorde. Met een lus hoefde je veel minder te schrijven.', geleerd: 'Komt iets steeds terug? Dan hoort het in een lus. Dat geldt voor dansen, games en apps.' },
  pro: { titel: 'Hitmaker', tekst: 'Je refrein is een eigen blok. Programmeurs noemen dat een functie. Verander je het refrein, dan verandert de hele dans mee.', geleerd: 'Schrijf iets één keer en gebruik het vaker. Dan hoef je een fout ook maar één keer te herstellen.' },
  master: { titel: 'Choreograaf van de code', tekst: 'Je vond een fout in de code van een ander en je liet het programma zelf kiezen met als en anders.', geleerd: 'Debuggen doe je stap voor stap: kijk precies waar het misgaat en verander één ding tegelijk.' },
};
export default defineModule({ css: 'ritme-robot', levels: { starter: (g) => spel(g, RONDES.starter), pro: (g) => spel(g, RONDES.pro), master: (g) => spel(g, RONDES.master), eindeloos: (g) => spel(g, null) } });
