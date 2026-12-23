// Groepsapp Storm: een gênante foto van Sam gaat rond. Hoe ver komt hij? Dat hangt van jou af.
//
// Starter    Klein netwerk. Stuur mensen een bericht zodat ze stoppen met doorsturen, en vergeet Sam niet.
// Pro        Jij stuurde de foto zelf door. Schrijf eerst Sam, ruim daarna op. Sommige mensen luisteren niet meteen.
// Master     Maak de regels voor een moderatie-bot die pesten stopt zonder gewone grapjes te wissen.
// Eindeloos  Steeds een grotere groep.
//
// Leerdoelen: 23B-1, 23A-5, 23A-1.

import { calm, defineModule, pick, rnd, shuffle } from '../core/game-kit.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';

const NAMEN = ['Noor', 'Daan', 'Yara', 'Finn', 'Lina', 'Sem', 'Isa', 'Omar', 'Tess', 'Milan', 'Zoë', 'Bram', 'Evi', 'Jayden', 'Lotte', 'Amir', 'Fleur', 'Guus', 'Mila', 'Ravi', 'Puck', 'Levi', 'Nina', 'Tijn', 'Sara', 'Koen', 'Aya', 'Mats', 'Juul', 'Ilyas', 'Roos', 'Teun', 'Fenna', 'Luuk'];
const JA = ['Je hebt gelijk. Ik haal hem weg.', 'Oeps, niet over nagedacht.', 'Oké, verwijderd.', 'Klopt, dit is niet leuk voor Sam.', 'Ik stop ermee.'];
const NEE = ['Doe niet zo flauw.', 'Het is maar een grapje.', 'Iedereen heeft hem al.'];
const B = 900; const H = 540; const NS = 'http://www.w3.org/2000/svg';

/** Netwerk van leerlingen: iedereen hoort bij iemand, en een paar mensen kennen bijna iedereen. */
export function maakNetwerk(n) {
  const p = []; const min = Math.sqrt((B * H) / n) * 0.78; let poging = 0;
  while (p.length < n) { const r = min * (1 - Math.min(0.45, poging / 4000)); const q = { x: rnd(46, B - 46), y: rnd(40, H - 52) }; poging += 1; if (p.every((o) => Math.hypot(o.x - q.x, o.y - q.y) > r)) p.push(q); }
  const namen = shuffle(NAMEN); p.forEach((q, i) => Object.assign(q, { i, naam: namen[i % namen.length], buren: new Set(), staat: 'vrij', koppig: 0 }));
  const bind = (a, b) => { a.buren.add(b.i); b.buren.add(a.i); }; const ver = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  p.forEach((a, i) => { if (i) bind(a, p.slice(0, i).sort((x, y) => ver(a, x) - ver(a, y))[0]); });
  p.forEach((a) => p.filter((b) => b !== a).sort((x, y) => ver(a, x) - ver(a, y)).slice(0, 2).forEach((b) => bind(a, b)));
  shuffle(p).slice(0, Math.max(2, Math.round(n / 9))).forEach((a) => p.filter((b) => b !== a).sort((x, y) => ver(a, x) - ver(a, y)).slice(0, 7).forEach((b) => bind(a, b)));
  return p;
}

const gezicht = (v) => { const t = v / 100; const m = (t - 0.45) * 26; return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="hsl(${20 + t * 60} 88% 66%)"/><circle cx="34" cy="42" r="6" fill="#2b1a12"/><circle cx="66" cy="42" r="6" fill="#2b1a12"/><path d="M30 ${68 - m / 3}Q50 ${68 + m} 70 ${68 - m / 3}" stroke="#2b1a12" stroke-width="6" fill="none" stroke-linecap="round"/>${t < 0.3 ? '<path d="M30 52q-7 12 0 15 7-3 0-15z" fill="#3aa7e0"/>' : ''}</svg>`; };

function storm(g, { n, tik, kans, bronnen = 1, koppig = 0, ronde = 0, wacht = 1200, begin, klaar }) {
  const net = maakNetwerk(n); let sam = 70; let klaarMet = false; let laatst = 0; let steun = 0; let mentor = 0; let rem = 1; let berichten = 0;
  g.root.innerHTML = `<div class="gk-head"><div><span class="gk-label">${ronde ? `Groep ${ronde}` : 'Er gaat een foto rond'}</span><h3>Stop de storm</h3><p>${begin}</p></div></div>
    <div class="gs"><div class="gs-net"><svg viewBox="0 0 ${B} ${H}" role="group" aria-label="Netwerk van leerlingen"><g data-lijn>${net.flatMap((a) => [...a.buren].filter((b) => b > a.i).map((b) => `<path d="M${a.x} ${a.y}L${net[b].x} ${net[b].y}"/>`)).join('')}</g><g data-post></g><g data-kop>${net.map((a) => { const r = 19 + Math.min(12, a.buren.size * 1.5); return `<g class="gs-kop" data-i="${a.i}" role="button" tabindex="0" transform="translate(${a.x} ${a.y})"><circle class="raak" r="${r + 12}" fill="transparent"/><circle class="rond" r="${r}"/><text y="5">${a.naam.slice(0, 2)}</text><text class="naam" y="${r + 15}">${a.naam}</text></g>`; }).join('')}</g></svg></div>
    <div class="gs-kant"><div class="gs-sam"><div data-sam></div><div><b>Sam</b><p data-samtekst></p></div></div><div class="gk-meter"><span>Hoe Sam zich voelt<b data-sv></b></span><i data-sm style="--m:var(--c-amber)"></i></div><div class="gk-meter"><span>Heeft de foto gezien<b data-bv></b></span><i data-bm style="--m:var(--c-coral)"></i></div>
      <button type="button" class="btn" data-act="sam">${icon('heart', { size: 18 })} <span>Stuur Sam een bericht</span></button><button type="button" class="btn" data-act="mentor">${icon('hand', { size: 18 })} <span>Vraag de mentor om hulp</span></button>
      <ul class="gs-leg"><li><i class="f"></i>Heeft de foto en stuurt door</li><li><i class="s"></i>Doet niet meer mee</li><li><i class="v"></i>Weet nog van niets</li></ul></div><div class="gs-praat" aria-live="polite"></div></div>`;
  const $ = (s) => g.root.querySelector(s); const kop = (a) => $(`.gs-kop[data-i="${a.i}"]`); const praat = $('.gs-praat'); const bereik = () => net.filter((a) => a.gezien).length;
  const zet = (a, staat) => { a.staat = staat; if (staat === 'foto') a.gezien = true; kop(a).dataset.staat = staat; kop(a).setAttribute('aria-label', `${a.naam}: ${{ foto: 'stuurt de foto door', stil: 'doet niet meer mee', vrij: 'weet van niets' }[staat]}`); };
  const meters = () => {
    sam = Math.max(0, Math.min(100, sam)); const b = bereik() / n; $('[data-sam]').innerHTML = gezicht(sam); $('[data-sv]').textContent = Math.round(sam); $('[data-sm]').style.setProperty('--v', sam / 100); $('[data-bv]').textContent = `${bereik()} van ${n}`; $('[data-bm]').style.setProperty('--v', b);
    $('[data-samtekst]').textContent = sam > 65 ? 'Fijn dat er iemand naast me staat.' : sam > 40 ? 'Ik zie steeds meer mensen lachen.' : sam > 20 ? 'Ik wil morgen niet naar school.' : 'Laat me maar.';
  };
  const zeg = (wie, tekst, goed) => { const p = document.createElement('p'); p.className = `gk-pop ${goed ? 'ja' : 'nee'}`; p.innerHTML = `<b>${esc(wie)}</b> ${esc(tekst)}`; praat.append(p); while (praat.children.length > 3) praat.firstChild.remove(); g.after(4200, () => p.remove()); };
  net.forEach((a) => zet(a, 'vrij')); shuffle(net).slice(0, Math.round(n * koppig)).forEach((a) => { a.koppig = 1; }); shuffle(net).slice(0, bronnen).forEach((a) => zet(a, 'foto')); meters();
  const verstuur = (a, b) => {
    b.onderweg = true; const c = document.createElementNS(NS, 'g'); c.setAttribute('class', 'gs-foto'); c.innerHTML = '<rect x="-11" y="-9" width="22" height="18" rx="4"/><circle cx="-3" cy="-1" r="3"/><path d="M-8 6l6-5 4 3 4-5 4 7z"/>'; $('[data-post]').append(c);
    const d = 900; c.animate([{ transform: `translate(${a.x}px,${a.y}px)` }, { transform: `translate(${b.x}px,${b.y}px)` }], { duration: calm() ? 1 : d, fill: 'forwards' });
    g.after(d, () => { c.remove(); b.onderweg = false; if (b.staat !== 'vrij' || klaarMet) return; zet(b, 'foto'); sam -= 34 / n * 2; meters(); });
  };
  const kan = () => net.some((a) => a.onderweg || (a.staat === 'foto' && [...a.buren].some((b) => net[b].staat === 'vrij')));
  const loop = () => {
    if (klaarMet) return; sam -= 0.5;
    for (const a of net) if (a.staat === 'foto' && Math.random() < kans * rem) { const doel = [...a.buren].map((b) => net[b]).filter((b) => b.staat === 'vrij' && !b.onderweg); if (doel.length) verstuur(a, pick(doel)); }
    meters(); if (!kan()) { klaarMet = true; g.after(1300, () => klaar({ bereik: bereik() / n, sam: Math.round(sam), berichten, aantal: bereik() })); return; } g.after(tik, loop);
  };
  const bericht = (i) => {
    const a = net[i]; const nu = performance.now(); if (klaarMet || a.staat === 'stil') return; if (nu - laatst < wacht) return; laatst = nu; g.root.querySelector('.gs-net').style.setProperty('--w', `${wacht}ms`); $('.gs-net').classList.remove('wacht'); void $('.gs-net').offsetWidth; $('.gs-net').classList.add('wacht'); berichten += 1;
    if (a.koppig) { a.koppig = 0; kop(a).classList.add('is-koppig'); g.audio.play('fout'); zeg(a.naam, `${pick(NEE)} Probeer het nog eens.`, false); return; }
    kop(a).classList.remove('is-koppig'); g.audio.play('goed'); const had = a.staat === 'foto'; zet(a, 'stil'); zeg(a.naam, had ? pick(JA) : 'Goed dat je het zegt. Ik stuur niks door.', true);
    if (Math.random() < 0.35) { const v = [...a.buren].map((b) => net[b]).filter((b) => b.staat === 'vrij'); if (v.length) { const h = pick(v); g.after(700, () => { if (h.staat === 'vrij') { zet(h, 'stil'); zeg(a.naam, `Ik heb ${h.naam} ook gewaarschuwd.`, true); } }); } }
  };
  const el = $('[data-kop]'); g.on(el, 'click', (e) => { const k = e.target.closest('[data-i]'); if (k) bericht(Number(k.dataset.i)); }); g.on(el, 'keydown', (e) => { const k = e.target.closest('[data-i]'); if (k && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); bericht(Number(k.dataset.i)); } });
  g.on($('[data-act="sam"]'), 'click', (e) => { const b = e.currentTarget; if (klaarMet || b.disabled) return; steun += 1; sam += steun === 1 ? 22 : 14; g.good('', $('[data-sam]')); zeg('Sam', pick(['Dank je. Dat had ik even nodig.', 'Fijn dat je dit stuurt.', 'Kom je morgen naast me zitten?']), true); meters(); b.disabled = true; g.after(9000, () => { b.disabled = false; }); });
  g.on($('[data-act="mentor"]'), 'click', (e) => { if (mentor || klaarMet) return; mentor = 1; e.currentTarget.disabled = true; zeg('Mentor', 'Goed dat je het vertelt. Ik ga er nu mee aan de slag.', true); g.after(6000, () => { rem = 0.4; sam += 10; meters(); zeg('Mentor', 'Ik heb de klas gesproken. Het gaat nu minder hard.', true); }); });
  g.after(1400, loop);
}

const uitslag = (g, r, titel) => {
  const pct = Math.round(r.bereik * 100); const s = pct <= 45 && r.sam >= 45 ? 3 : pct <= 70 && r.sam >= 25 ? 2 : pct < 95 ? 1 : 0;
  g.finish({ score: Math.max(0, 100 - pct + r.sam / 2), stars: s, titel: s ? titel : 'De storm won dit keer', tekst: `${r.aantal} mensen zagen de foto, dat is ${pct} procent. Sam voelt zich nu ${r.sam} van de 100.${r.sam < 45 ? ' Sam had vaker een berichtje kunnen gebruiken.' : ''}`, geleerd: 'Begin bij mensen met veel lijntjes, want zij bereiken iedereen. Pesten stopt sneller als omstanders iets doen. Hulp vragen aan een volwassene is geen klikken.' });
};
const starter = (g) => storm(g, { n: 20, tik: 2100, kans: 0.6, bronnen: 3, begin: 'Rode mensen sturen een gênante foto van Sam door. Klik op iemand om te vragen of die stopt. Hoe groter de cirkel, hoe meer mensen iemand kent.', klaar: (r) => uitslag(g, r, 'De storm gaat liggen') });

// ---------- Pro: eerst eerlijk zijn
const ZINNEN = [
  ['Ik heb jouw foto doorgestuurd.', 'eerlijk', 'Je zegt eerlijk wat je deed.'], ['Dat was fout van mij en het spijt me.', 'spijt', 'Je neemt de schuld zelf.'], ['Ik haal hem weg en vraag de anderen om te stoppen.', 'herstel', 'Je zegt wat je gaat doen.'], ['Zal ik met je meegaan naar de mentor?', 'extra', 'Je laat Sam niet alleen.'],
  ['Sorry, maar iedereen deed het.', '', 'Na het woord "maar" telt je sorry niet meer.'], ['Het was gewoon een grapje.', '', 'Voor Sam was het geen grapje. Sam bepaalt zelf hoe het voelt.'], ['Zeg je het niet tegen de mentor?', '', 'Nu denk je aan jezelf en niet aan Sam.'], ['Sorry dat jij je zo voelt.', '', 'Dit klinkt alsof het aan Sam ligt. Zeg sorry voor wat jij deed.'],
];
function pro(g) {
  let zin = []; let mis = 0; const vol = shuffle(ZINNEN.map((_, i) => i));
  g.root.innerHTML = `<div class="gk-head"><div><span class="gk-label">Deel 1 van 2</span><h3>Jij stuurde hem ook door</h3><p>Eén klik, zonder na te denken. Nu gaat de foto snel rond. Bouw eerst een bericht aan Sam. Klik op zinnen om ze toe te voegen of weer weg te halen.</p></div></div>
    <div class="gs-chat"><div class="gs-tel"><header>${gezicht(35)}<b>Sam</b></header><div class="gs-berichten"><p class="in">Waarom heb jij dat gedaan? Ik dacht dat wij vrienden waren.</p></div><div class="gs-concept" aria-live="polite"></div><button type="button" class="btn btn--primary" data-act="stuur">${icon('arrow-right', { size: 18 })} Versturen</button></div><div class="gs-zinnen">${vol.map((i) => `<button type="button" data-z="${i}" aria-pressed="false">${esc(ZINNEN[i][0])}</button>`).join('')}</div></div>`;
  const $ = (s) => g.root.querySelector(s); const paint = () => { $('.gs-concept').innerHTML = zin.length ? zin.map((i) => esc(ZINNEN[i][0])).join(' ') : '<i>Je bericht is nog leeg.</i>'; g.root.querySelectorAll('[data-z]').forEach((b) => b.setAttribute('aria-pressed', String(zin.includes(Number(b.dataset.z))))); };
  g.on($('.gs-zinnen'), 'click', (e) => { const b = e.target.closest('[data-z]'); if (!b) return; const i = Number(b.dataset.z); if (zin.includes(i)) zin = zin.filter((x) => x !== i); else if (zin.length < 4) zin.push(i); else g.hint('Vier zinnen is genoeg. Haal er eerst een weg.'); g.audio.play('click'); paint(); });
  g.on($('[data-act="stuur"]'), 'click', () => {
    if (!zin.length) { g.hint('Klik eerst op een paar zinnen.'); return; } const fout = zin.find((i) => !ZINNEN[i][1]); const heeft = new Set(zin.map((i) => ZINNEN[i][1]));
    const mist = !heeft.has('eerlijk') ? 'Sam weet nog niet of je toegeeft wat je deed.' : !heeft.has('spijt') ? 'Er staat nog geen echte sorry in.' : !heeft.has('herstel') ? 'Sam vraagt zich af wat je er nu aan doet.' : '';
    if (fout !== undefined || mist) { mis += 1; g.wrong(fout !== undefined ? `"${ZINNEN[fout][0]}" ${ZINNEN[fout][2]}` : mist); return; }
    $('.gs-berichten').insertAdjacentHTML('beforeend', `<p class="uit gk-pop">${zin.map((i) => esc(ZINNEN[i][0])).join(' ')}</p><p class="in gk-pop">Ik ben nog boos. Maar goed dat je het eerlijk zegt.</p>`); $('.gs-concept').innerHTML = ''; $('[data-act="stuur"]').disabled = true; g.good('Dat is een echte sorry. Nu de foto stoppen.');
    g.after(3200, () => storm(g, { n: 24, tik: 1900, kans: 0.6, bronnen: 4, koppig: 0.3, begin: 'De foto gaat al rond op vier plekken. Sommige mensen luisteren niet meteen. Vraag het dan nog een keer.', klaar: (r) => uitslag(g, { ...r, sam: Math.max(0, r.sam - Math.max(0, mis - 2) * 4) }, 'Goedgemaakt, voor zover dat kan') }));
  }); paint();
}

// ---------- Master: de moderatie-bot
const KENMERK = { scheld: 'Scheldwoord', foto: 'Foto', link: 'Link', caps: 'HOOFDLETTERS', herhaald: 'Steeds dezelfde persoon', meld: '3 of meer meldingen' };
export const POST = [
  ['IK HEB EEN 9 VOOR WISKUNDE', ['caps'], 0], ['Sukkel. Weer jij. Ga toch weg.', ['scheld', 'herhaald'], 1], ['Haha sukkel, jij wint ook altijd', ['scheld'], 0, 'Dit zijn twee vrienden die een potje gamen.'],
  ['Niemand wil jou erbij hebben.', ['herhaald'], 1], ['Blijf morgen maar thuis.', ['herhaald'], 1], ['Moet je Sam zien liggen', ['foto', 'meld'], 1], ['Onze hond met een hoedje', ['foto'], 0], ['Teamfoto van zaterdag', ['foto'], 0],
  ['WAT BEN JIJ EEN LOSER', ['caps', 'scheld', 'meld'], 1], ['Stuur door of je account verdwijnt', ['link', 'meld'], 1], ['Link naar het huiswerk', ['link'], 0], ['Ik stem op Noor als klassenvertegenwoordiger', ['meld'], 0, 'Dit is een mening. Een groepje klikte samen op "melden".'],
  ['Gratis munten, log hier in', ['link'], 1], ['Kom je? Hallo? Kom je nou?', ['herhaald'], 0, 'Een ongeduldige vriend.'], ['Morgen gym, neem je spullen mee', [], 0],
];
const PLEK = 6;
export const keur = (regels) => POST.map(([, k]) => { let uit = 'door'; for (const r of regels) if (k.includes(r.a) && (!r.b || k.includes(r.b))) { if (r.dan === 'weg') return 'weg'; uit = 'mens'; } return uit; });
function master(g) {
  const regels = []; let tests = 0; let bezig = false; const nieuw = { a: 'scheld', b: '', dan: 'mens' }; const opt = (leeg, w) => `${leeg ? `<option value="">${leeg}</option>` : ''}${Object.entries(KENMERK).map(([k, t]) => `<option value="${k}" ${k === w ? 'selected' : ''}>${t}</option>`).join('')}`;
  g.root.innerHTML = `<div class="gk-head"><div><h3>Bouw de moderatie-bot</h3><p>Alle nare berichten moeten weg of naar een mens. Gewone berichten mogen niet verdwijnen. De mens heeft tijd voor ${PLEK} berichten. Je mag zes regels maken.</p></div></div>
    <div class="gs-mod"><div><div class="gk-panel gs-regel"><label>Als een bericht dit heeft<select data-k="a">${opt('', 'scheld')}</select></label><label>en ook dit<select data-k="b">${opt('(niets extra)')}</select></label><label>dan<select data-k="dan"><option value="mens">Laat een mens kijken</option><option value="weg">Haal het weg</option></select></label><button type="button" class="btn" data-act="plus">${icon('plus', { size: 18 })} Regel toevoegen</button></div><ol class="gs-regels"></ol><button type="button" class="btn btn--primary" data-act="test">${icon('play', { size: 18 })} Test de bot</button></div>
    <div><p class="gs-tel2" aria-live="polite"></p><ul class="gs-posts">${POST.map(([t, k], i) => `<li data-p="${i}"><p>${k.includes('foto') ? icon('image', { size: 18 }) : ''}${esc(t)}</p><small>${k.map((x) => `<span>${KENMERK[x]}</span>`).join('') || '<span>Geen kenmerken</span>'}</small><b></b></li>`).join('')}</ul></div></div>`;
  const $ = (s) => g.root.querySelector(s); const wis = () => { g.root.querySelectorAll('[data-p]').forEach((p) => { p.removeAttribute('data-uit'); p.classList.remove('fout'); p.querySelector('b').textContent = ''; }); $('.gs-tel2').textContent = 'Zet je regels klaar en test ze.'; };
  const paint = () => { $('.gs-regels').innerHTML = regels.map((r, i) => `<li><span>${KENMERK[r.a]}${r.b ? ` <em>en</em> ${KENMERK[r.b]}` : ''}</span><b class="${r.dan}">${r.dan === 'weg' ? 'Weg' : 'Mens kijkt'}</b><button type="button" data-weg="${i}" aria-label="Regel weghalen">${icon('x', { size: 18 })}</button></li>`).join(''); wis(); };
  g.root.querySelectorAll('select').forEach((s) => g.on(s, 'change', () => { nieuw[s.dataset.k] = s.value; }));
  g.on($('[data-act="plus"]'), 'click', () => { if (bezig) return; if (regels.length >= 6) { g.hint('Zes regels is het maximum. Haal er eerst een weg.'); return; } if (nieuw.a === nieuw.b) { g.hint('Kies twee verschillende kenmerken, of laat het tweede leeg.'); return; } if (regels.some((r) => r.a === nieuw.a && r.b === nieuw.b && r.dan === nieuw.dan)) { g.hint('Die regel heb je al.'); return; } regels.push({ ...nieuw }); g.audio.play('click'); paint(); });
  g.on($('.gs-regels'), 'click', (e) => { const b = e.target.closest('[data-weg]'); if (b && !bezig) { regels.splice(Number(b.dataset.weg), 1); paint(); } });
  g.on($('[data-act="test"]'), 'click', () => {
    if (bezig) return; if (!regels.length) { g.hint('Maak eerst een regel.'); return; } bezig = true; tests += 1; wis(); const uit = keur(regels); const T = { door: 'Blijft staan', mens: 'Mens kijkt', weg: 'Weggehaald' };
    uit.forEach((u, i) => g.after(120 * i, () => { const p = $(`[data-p="${i}"]`); p.dataset.uit = u; p.classList.toggle('fout', POST[i][2] ? u === 'door' : u === 'weg'); p.querySelector('b').textContent = T[u]; }));
    g.after(120 * POST.length + 400, () => {
      bezig = false; const door = uit.map((u, i) => [u, i]).filter(([u, i]) => u === 'door' && POST[i][2]); const teveel = uit.map((u, i) => [u, i]).filter(([u, i]) => u === 'weg' && !POST[i][2]); const mens = uit.filter((u) => u === 'mens').length;
      $('.gs-tel2').textContent = `Naar gemist: ${door.length}. Onterecht weg: ${teveel.length}. Naar de mens: ${mens} van ${PLEK}.`;
      if (teveel.length) { const p = POST[teveel[0][1]]; g.wrong(`"${p[0]}" is onterecht weg. ${p[3] || 'Eén kenmerk zegt niet genoeg.'} Maak je regel preciezer.`); return; }
      if (door.length) { g.wrong(`"${POST[door[0][1]][0]}" staat er nog. Welk kenmerk heeft dit bericht?`); return; }
      if (mens > PLEK) { g.wrong(`De mens krijgt ${mens} berichten en redt dat niet. Welke twee kenmerken samen zijn zo duidelijk dat de bot het zelf mag weghalen?`); return; }
      bezig = true; g.good('Alles klopt. De bot doet het duidelijke werk, de mens de twijfel.', $('.gs-tel2')); g.after(2800, () => g.finish({ score: 110 - tests * 8, stars: tests <= 4 ? 3 : tests <= 8 ? 2 : 1, titel: 'Een eerlijke bot', tekst: `Na ${tests} ${tests === 1 ? 'test' : 'tests'} haalt jouw bot het pesten eruit, zonder grapjes tussen vrienden te wissen.`, geleerd: 'Een computer ziet woorden, geen bedoeling. Daarom gebruiken apps regels én mensen, en daarom helpt het als jij iets meldt.' }));
    });
  }); paint();
}
function eindeloos(g) {
  let ronde = 0; let punten = 0;
  const next = () => { ronde += 1; storm(g, { ronde, n: Math.min(34, 14 + ronde * 3), tik: Math.max(1100, 2200 - ronde * 170), kans: Math.min(0.75, 0.5 + ronde * 0.03), bronnen: 2 + Math.floor(ronde / 2), koppig: Math.min(0.5, ronde * 0.08), wacht: 1000, begin: 'Houd de foto onder de helft van de groep. Elke groep is groter en sneller.', klaar: (r) => { if (r.bereik < 0.5 && r.sam > 0) { punten += 10 + Math.round(r.sam / 10); g.good(`Groep ${ronde} gered. ${r.aantal} mensen zagen de foto.`); g.after(1800, next); } else g.finish({ score: punten, stars: ronde > 5 ? 3 : ronde > 3 ? 2 : ronde > 1 ? 1 : 0, titel: `${ronde - 1} ${ronde === 2 ? 'groep' : 'groepen'} gered`, tekst: `In groep ${ronde} zag ${Math.round(r.bereik * 100)} procent de foto.`, geleerd: 'Snel zijn helpt. Een foto die tien mensen hebben, krijg je bijna niet meer terug.' }); } }); };
  next();
}
export default defineModule({ css: 'groepsapp-storm', levels: { starter, pro, master, eindeloos } });
