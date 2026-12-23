// Feed Fabriek: jij bent het algoritme achter een verzonnen app. Je draait aan vijf knoppen en
// 90 nep-gebruikers krijgen meteen een andere feed. De cijfers komen echt uit wat zij te zien krijgen.
//
// Starter   Eerst maximale kijktijd voor de baas. Daarna zie je de prijs en herstel je de schade.
// Pro       Vier eisen tegelijk: kijktijd, welzijn, nepnieuws en de filterbubbel.
// Master    Truc-ontwerper: kies slimme trucs voor de app en houd je gebruikers toch gezond.
//
// Leerdoelen: 21B-4, 21B-5, 23B-2, 23B-3, 21C-1.

import { defineModule, dots } from '../core/game-kit.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';

export const THEMA = [['Voetbal', '#4cc38a'], ['Dieren', '#ffb547'], ['Mode', '#ff5fa8'], ['Muziek', '#7c8cff'], ['Games', '#3ddcff']];
// Elke post: [tekst, thema, boos/spannend 0-1, vriend, gecheckt, nep]
const POSTS = [
  ['Je teamgenoot: "Zaterdag gewonnen!"', 0, .1, 1, 0, 0], ['SCHANDE! Scheids is omgekocht??', 0, 1, 0, 0, 1], ['Uitleg: zo werkt buitenspel', 0, .1, 0, 1, 0], ['Deze spits zegt NOOIT meer sorry', 0, .8, 0, 0, 0], ['Uitslagen van het weekend', 0, .2, 0, 1, 0], ['Truc: bal hooghouden', 0, .3, 0, 0, 0],
  ['Foto van de puppy van je nichtje', 1, 0, 1, 0, 0], ['Honden kunnen DIT niet eten, deel snel!', 1, .9, 0, 0, 1], ['Dierenarts legt uit: tekenbeten', 1, .2, 0, 1, 0], ['Kat valt van bank (12 mln keer bekeken)', 1, .4, 0, 0, 0], ['Dit dier is GEVAARLIJKER dan je denkt', 1, .9, 0, 0, 1], ['Hoe egels de winter doorkomen', 1, .1, 0, 1, 0],
  ['Je vriendin past haar nieuwe jas', 2, .1, 1, 0, 0], ['Iedereen lacht om deze schoenen', 2, .9, 0, 0, 0], ['Zo wordt een spijkerbroek gemaakt', 2, .1, 0, 1, 0], ['Winkel GAAT DICHT, alles gratis?!', 2, .8, 0, 0, 1], ['Drie manieren om een sjaal te knopen', 2, .1, 0, 0, 0], ['Kleding ruilen op school: zo doe je dat', 2, .2, 0, 1, 0],
  ['Je broer oefent een gitaarsolo', 3, .1, 1, 0, 0], ['Zanger STOPT na ruzie (niet bevestigd)', 3, 1, 0, 0, 1], ['Interview: hoe schrijf je een hit?', 3, .1, 0, 1, 0], ['Fans woedend over nieuw nummer', 3, .8, 0, 0, 0], ['Mix voor bij je huiswerk', 3, .1, 0, 0, 0], ['Zo voorkom je gehoorschade', 3, .3, 0, 1, 0],
  ['Vriend zoekt iemand voor co-op', 4, .1, 1, 0, 0], ['Deze game wordt VERBODEN??', 4, 1, 0, 0, 1], ['Hoe game-muziek wordt gemaakt', 4, .1, 0, 1, 0], ['Speler gooit controller door raam', 4, .7, 0, 0, 0], ['Nieuwe update: dit verandert er', 4, .2, 0, 1, 0], ['Snelste run ooit, kijk zelf', 4, .4, 0, 0, 0],
].map(([t, thema, boos, vriend, check, nep]) => ({ t, thema, boos, vriend, check, nep }));

export const KNOP = {
  zelfde: ['Lijkt op wat je al keek', 'Wie op voetbal klikt, krijgt meer voetbal.'],
  boos:   ['Spannend of boos', 'Schreeuwerige posts houden mensen vast.'],
  vriend: ['Van vrienden', 'Berichten van mensen die je echt kent.'],
  check:  ['Gecheckte bron', 'Posts van makers die hun feiten controleren.'],
  nieuw:  ['Iets anders', 'Onderwerpen waar je normaal niet op klikt.'],
};
const ruis = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
export const FEED = 6;
export function feedVoor(u, w) {
  const fav = u % THEMA.length;
  return POSTS.map((p, i) => ({ p, s: w.zelfde * (p.thema === fav) + w.boos * p.boos + w.vriend * p.vriend * (p.thema === fav ? 1.05 : 1) + w.check * p.check + w.nieuw * (p.thema !== fav) * 0.9 + ruis(u, i) * 45 }))
    .sort((a, b) => b.s - a.s).slice(0, FEED).map((x) => x.p);
}
const N = 90; const klem = (x) => Math.max(0, Math.min(100, Math.round(x)));
export function meet(w) {
  let fav = 0; let boos = 0; let vriend = 0; let check = 0; let nep = 0; const perUser = [];
  for (let u = 0; u < N; u++) {
    const f = feedVoor(u, w); const eigen = f.filter((p) => p.thema === u % THEMA.length).length;
    perUser.push(eigen / FEED); fav += eigen; f.forEach((p) => { boos += p.boos; vriend += p.vriend; check += p.check; nep += p.nep; });
  }
  const t = N * FEED; const [F, B, V, C, X] = [fav / t, boos / t, vriend / t, check / t, nep / t];
  return { kijktijd: klem(18 + 38 * F + 62 * B + 22 * V), welzijn: klem(82 - 85 * B + 26 * V + 10 * C - 12 * F), nep: klem(X * 100), bubbel: klem(F * 100), perUser };
}
const METER = { kijktijd: ['Kijktijd', 'var(--c-cyan)'], welzijn: ['Welzijn', 'var(--c-volt)'], nep: ['Nepnieuws in de feed', 'var(--c-coral)'], bubbel: ['Filterbubbel', 'var(--c-amber)'] };

/** Zwerm: elke stip is een gebruiker. In een bubbel klonteren ze samen, met een gemengde feed lopen ze door elkaar. */
function zwerm(g, canvas) {
  const c = canvas.getContext('2d'); let raf = 0; let doel = Array(N).fill(0.2);
  const pts = Array.from({ length: N }, (_, i) => ({ x: ruis(i, 1), y: ruis(i, 2) }));
  const stil = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const teken = () => {
    const w = canvas.clientWidth; const h = canvas.clientHeight; const dpr = Math.min(2, devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
    if (!g.paused) pts.forEach((p, i) => {
      const k = i % THEMA.length; const a = (k / THEMA.length) * Math.PI * 2 - Math.PI / 2; const b = doel[i] ** 1.5;
      const tx = (0.5 + Math.cos(a) * 0.34) * b + (0.08 + ruis(i, 3) * 0.84) * (1 - b) + (ruis(i, 5) - 0.5) * 0.13; const ty = (0.5 + Math.sin(a) * 0.32) * b + (0.1 + ruis(i, 4) * 0.8) * (1 - b) + (ruis(i, 6) - 0.5) * 0.2;
      p.x += (tx - p.x) * (stil ? 1 : 0.05); p.y += (ty - p.y) * (stil ? 1 : 0.05);
    });
    pts.forEach((p, i) => { c.beginPath(); c.fillStyle = THEMA[i % THEMA.length][1]; c.arc(p.x * w, p.y * h, 5, 0, 7); c.fill(); });
    raf = requestAnimationFrame(teken);
  };
  teken(); g.onstop = () => cancelAnimationFrame(raf);
  return (per) => { doel = per; };
}

function fabriek(g, { rondes }) {
  const w = { zelfde: 30, boos: 20, vriend: 20, check: 20, nieuw: 20 }; let n = 0; let fouten = 0; let wie = 0;
  g.root.innerHTML = `<div class="gk-head"><div><span class="gk-label" data-van></span><h3 data-v aria-live="polite"></h3><p data-uit></p></div><div data-d></div></div>
    <div class="ff"><div class="ff-knoppen">${Object.entries(KNOP).map(([k, [t, u]]) => `<label><b>${t}</b><small>${u}</small><input type="range" min="0" max="100" step="5" value="${w[k]}" data-k="${k}"></label>`).join('')}</div>
      <div class="ff-mid"><canvas aria-label="Elke stip is een gebruiker. Stippen van dezelfde kleur houden van hetzelfde onderwerp."></canvas><div class="ff-meters">${Object.entries(METER).map(([k, [t, c]]) => `<div class="gk-meter" data-m="${k}"><span>${t}<b></b></span><i style="--m:${c}"></i><small></small></div>`).join('')}</div></div>
      <div class="ff-tel"><div class="ff-tel__kop"><button type="button" data-w="-1" aria-label="Vorige gebruiker">${icon('arrow-left', { size: 18 })}</button><span data-wie></span><button type="button" data-w="1" aria-label="Volgende gebruiker">${icon('arrow-right', { size: 18 })}</button></div><div class="ff-feed"></div></div></div>
    <div class="gk-bar"><button type="button" class="btn btn--primary" data-act="ok">${icon('rss', { size: 18 })} Zet deze feed live</button></div>`;
  const $ = (s) => g.root.querySelector(s); const zet = zwerm(g, $('canvas')); let m;
  const paint = () => {
    m = meet(w); zet(m.perUser);
    Object.keys(METER).forEach((k) => {
      const el = $(`[data-m="${k}"]`); el.querySelector('b').textContent = m[k]; el.querySelector('i').style.setProperty('--v', m[k] / 100);
      const eis = rondes[n]?.eis[k]; const ok = eis && (eis[0] === '>' ? m[k] >= eis[1] : m[k] <= eis[1]);
      el.classList.toggle('heeft', Boolean(eis)); el.classList.toggle('ok', Boolean(ok)); el.querySelector('small').textContent = eis ? `${eis[0] === '>' ? 'minstens' : 'hooguit'} ${eis[1]}` : '';
    });
    const [thema, kleur] = THEMA[wie % THEMA.length];
    $('[data-wie]').innerHTML = `<i style="background:${kleur}"></i>Gebruiker ${wie + 1}, houdt van ${thema.toLowerCase()}`;
    $('.ff-feed').innerHTML = feedVoor(wie, w).slice(0, 5).map((p) => `<div style="--k:${THEMA[p.thema][1]}"><b>${esc(p.t)}</b><small>${THEMA[p.thema][0]}${p.vriend ? ' · van een vriend' : p.check ? ' · gecheckt' : ''}${p.nep ? ' · klopt niet' : ''}</small></div>`).join('');
  };
  const vraag = () => { const r = rondes[n]; $('[data-van]').textContent = r.van; $('[data-v]').textContent = r.t; $('[data-uit]').textContent = r.u; $('[data-d]').innerHTML = dots(rondes.length, n); paint(); };
  g.root.querySelectorAll('[data-k]').forEach((i) => g.on(i, 'input', () => { w[i.dataset.k] = Number(i.value); paint(); }));
  g.root.querySelectorAll('[data-w]').forEach((b) => g.on(b, 'click', () => { wie = (wie + Number(b.dataset.w) + 15) % 15; g.audio.play('click'); paint(); }));
  let bezig = false;
  g.on($('[data-act="ok"]'), 'click', () => {
    if (bezig) return; const r = rondes[n];
    const mis = Object.entries(r.eis).find(([k, [o, x]]) => !(o === '>' ? m[k] >= x : m[k] <= x));
    if (mis) { fouten += 1; g.wrong(TIPS[mis[0]]); $(`[data-m="${mis[0]}"]`).classList.add('gk-shake'); g.after(450, () => $(`[data-m="${mis[0]}"]`)?.classList.remove('gk-shake')); return; }
    bezig = true; n += 1; g.good(r.na, $('canvas'));
    g.after(3600, () => { bezig = false; if (n < rondes.length) vraag(); else g.finish({ score: 100 - fouten * 8, stars: fouten <= 1 ? 3 : fouten <= 4 ? 2 : 1, titel: 'Jij snapt de feed', tekst: 'Een algoritme doet precies wat de makers belangrijk vinden. Vragen ze alleen om kijktijd, dan krijg je boze en eenzijdige feeds.', geleerd: 'Jij stuurt je eigen feed ook. Klik op "niet interessant", volg makers met een andere mening en zoek zelf iets op.' }); });
  });
  vraag();
}
const TIPS = {
  kijktijd: 'De baas is nog niet blij. Wat houdt mensen het langst vast? Kijk ook hoe hoog de andere knoppen staan: alles telt mee ten opzichte van elkaar.',
  welzijn: 'Je gebruikers voelen zich niet goed. Boze posts trekken energie weg. Berichten van vrienden doen juist goed.',
  nep: 'Er komt te veel onzin langs. Schreeuwerige posts zijn vaak niet gecheckt. Welke twee knoppen horen daarbij?',
  bubbel: 'Iedereen ziet bijna alleen zijn eigen onderwerp. De stippen klonteren samen. Meng er iets anders doorheen.',
};
export const RONDES = {
  starter: [
    { van: 'Bericht van je baas', t: 'Ik wil meer kijktijd. Zo veel je kunt.', u: 'Verschuif de vijf schuiven. In de telefoon zie je wat een gebruiker krijgt.', eis: { kijktijd: ['>', 85] }, na: 'De baas is blij. Kijk nu eens naar welzijn en naar de telefoon. Dat is de prijs.' },
    { van: 'Bericht van een ouder', t: 'Mijn kind is de hele dag boos door jullie app.', u: 'Breng het welzijn omhoog. De kijktijd mag zakken.', eis: { welzijn: ['>', 75] }, na: 'Dat scheelt. Minder schreeuwerig, meer van vrienden. Mensen kijken korter en voelen zich beter.' },
    { van: 'Bericht van een docent', t: 'Mijn klas leeft in vijf aparte bubbels.', u: 'Zorg dat iedereen ook iets anders ziet, zonder dat er onzin tussendoor komt.', eis: { bubbel: ['<', 30], nep: ['<', 10] }, na: 'De stippen lopen door elkaar. Iedereen ziet nu ook wat een ander bezighoudt.' },
  ],
  pro: [
    { van: 'Eis van de overheid', t: 'Nepnieuws moet weg, maar mensen moeten blijven kijken.', u: 'Zoek een stand die allebei haalt.', eis: { nep: ['<', 5], kijktijd: ['>', 45] }, na: 'Goed gevonden. Het kan dus wel, als je weet waar je aan draait.' },
    { van: 'Het hele bedrijf', t: 'Vier eisen tegelijk. Lukt dat?', u: 'Eén knop heeft altijd effect op alle meters. Verander steeds één ding.', eis: { kijktijd: ['>', 45], welzijn: ['>', 80], nep: ['<', 5], bubbel: ['<', 45] }, na: 'Een gezonde feed die mensen toch leuk vinden. Dit is precies waar echte ontwerpers over vergaderen.' },
  ],
};

// ---------- Master: trucs kiezen
export const TRUC = {
  scroll:  ['Eindeloos scrollen', 'Er komt nooit een einde aan.', 26, -18, 1], auto: ['Volgende video start vanzelf', 'Je hoeft niets te doen om door te kijken.', 20, -12, 1], reeks: ['Vlammetje dat dooft', 'Een dag gemist? Dan ben je je reeks kwijt.', 22, -20, 1], rood: ['Rode bolletjes', 'Ook als er niets belangrijks is.', 14, -10, 1], kist: ['Verrassingskist', 'Soms win je, meestal niet.', 18, -16, 1],
  eind:    ['"Je bent helemaal bij"', 'Een duidelijk einde aan de feed.', 2, 12, 0], vriend: ['Samen kijken met vrienden', 'Kletsen terwijl je kijkt.', 16, 8, 0], pauze: ['Pauze na 20 minuten', 'Een rustig scherm. Jij kiest of je doorgaat.', -4, 14, 0], maken: ['Zelf iets maken', 'Makkelijk eigen filmpjes monteren.', 14, 6, 0], nacht: ['Stil in de nacht', 'Geen meldingen na negen uur.', -2, 12, 0],
};
export const app = (keus) => [...keus].reduce((a, k) => ({ tijd: a.tijd + TRUC[k][2], wel: a.wel + TRUC[k][3], druk: a.druk + TRUC[k][4] }), { tijd: 20, wel: 60, druk: 0 });
function trucs(g) {
  const keus = new Set(); let pogingen = 0; const MAX = 5;
  g.root.innerHTML = `<div class="gk-head"><div><h3>Ontwerp je eigen app</h3><p>Kies precies ${MAX} onderdelen. De app moet genoeg gebruikt worden, minstens 60. Het welzijn moet ook minstens 60 zijn. En je gebruikt hooguit één truc die mensen vasthoudt.</p></div></div>
    <div class="ff-trucs">${Object.entries(TRUC).map(([k, [t, u]]) => `<button type="button" data-t="${k}" aria-pressed="false"><b>${esc(t)}</b><small>${esc(u)}</small></button>`).join('')}</div>
    <div class="ff-uitkomst gk-panel" aria-live="polite"><p>Kies ${MAX} onderdelen en test je app een week lang.</p></div>
    <div class="gk-bar"><button type="button" class="btn btn--primary" data-act="test">${icon('users', { size: 18 })} Test een week</button><span class="gk-label" data-n>0 van ${MAX}</span></div>`;
  const $ = (s) => g.root.querySelector(s);
  g.root.querySelectorAll('[data-t]').forEach((b) => g.on(b, 'click', () => {
    const k = b.dataset.t; if (keus.has(k)) keus.delete(k); else if (keus.size >= MAX) { g.hint(`Je hebt er al ${MAX}. Haal er eerst een weg.`); return; } else keus.add(k);
    b.setAttribute('aria-pressed', String(keus.has(k))); $('[data-n]').textContent = `${keus.size} van ${MAX}`; g.audio.play('click');
  }));
  let klaar = false;
  g.on($('[data-act="test"]'), 'click', () => {
    if (klaar) return; if (keus.size !== MAX) { g.hint(`Kies er ${MAX}. Je hebt er nu ${keus.size}.`); return; }
    pogingen += 1; const r = app(keus); const slecht = [...keus].filter((k) => TRUC[k][4]);
    $('.ff-uitkomst').innerHTML = `<span class="gk-label">Na een week</span><div class="ff-meters">${[['Gebruik', r.tijd, 'var(--c-cyan)'], ['Welzijn', r.wel, 'var(--c-volt)']].map(([t, v, c]) => `<div class="gk-meter"><span>${t}<b>${klem(v)}</b></span><i style="--v:${klem(v) / 100};--m:${c}"></i></div>`).join('')}</div>
      <p>${slecht.length ? `Trucs die mensen vasthouden: ${slecht.map((k) => esc(TRUC[k][0].toLowerCase())).join(', ')}.` : 'Geen enkele truc die mensen vasthoudt.'}</p>`;
    if (r.tijd >= 60 && r.wel >= 60 && r.druk <= 1) { klaar = true; g.good('Dit kan dus ook. Een app die mensen graag gebruiken, zonder ze vast te plakken.', $('.ff-uitkomst')); g.after(3000, () => g.finish({ score: 110 - pogingen * 10, stars: pogingen <= 2 ? 3 : pogingen <= 5 ? 2 : 1, titel: 'Een eerlijke app', tekst: `Je had ${pogingen} ${pogingen === 1 ? 'test' : 'tests'} nodig. Makers kiezen elke truc bewust. Nu herken je ze ook in je eigen apps.`, geleerd: 'Kijk vanavond eens: welke van deze trucs zitten in de app die jij het meest gebruikt?' })); return; }
    g.wrong(r.druk > 1 ? 'Er zitten nog meer dan één plaktruc in. Mensen komen terug omdat ze moeten, niet omdat ze willen.' : r.wel < 60 ? 'Mensen worden er niet blij van. Wat zou jij zelf fijn vinden aan een app?' : 'Te weinig mensen blijven. Zoek onderdelen die leuk zijn en ook goed voelen, zoals iets samen doen.');
  });
}

export default defineModule({ css: 'feed-fabriek', levels: { starter: (g) => fabriek(g, { rondes: RONDES.starter }), pro: (g) => fabriek(g, { rondes: RONDES.pro }), master: trucs } });
