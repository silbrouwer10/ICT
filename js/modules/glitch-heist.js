// Glitch Heist: jij bent een ethische hacker. Het nepbedrijf "Nepp & Zonen" heeft je ingehuurd
// om te laten zien hoe je binnenkomt, en om daarna de gaten te dichten. Alles is verzonnen.
//
// Starter    Het kantoor: zoek aanwijzingen, raad drie slechte wachtwoorden en maak er zelf een sterke.
// Pro        Geheimtaal: draai aan de codeschijf en lees onderschepte berichten.
// Master     De nachtwacht: verdeel je budget over beveiliging en doorsta de aanvallen.
// Eindeloos  Kluiskraker: kraak steeds langere codes en zie hoeveel mogelijkheden er overblijven.
//
// Leerdoelen: 23A-2, 23A-3, 23A-4, 23A-6.

import { defineModule, dots, rnd, shuffle, starsFor } from '../core/game-kit.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';

// ---------- Starter
const DING = {
  lijst: '<rect x="4" y="6" width="72" height="60" rx="5" fill="#8a5a2b"/><rect x="11" y="13" width="58" height="46" fill="#cfe8ff"/><path d="M28 52c0-16 24-16 24 0z" fill="#444"/><circle cx="40" cy="33" r="10" fill="#444"/><path d="m31 28 2-9 6 6m10 3-2-9-6 6" fill="#444"/>',
  mok: '<path d="M12 20h44v38a8 8 0 0 1-8 8H20a8 8 0 0 1-8-8z" fill="#ff6b6b"/><path d="M56 28h8a8 8 0 0 1 0 24h-8" fill="none" stroke="#ff6b6b" stroke-width="6"/><path d="M22 34h24M22 43h16" stroke="#fff" stroke-width="4"/>',
  briefje: '<path d="M8 8h62v48L56 70H8z" fill="#ffe27a"/><path d="M70 56H56v14z" fill="#d9b63f"/><path d="M18 24h40M18 36h32M18 48h24" stroke="#7a6212" stroke-width="4"/>',
  kalender: '<rect x="6" y="10" width="68" height="60" rx="6" fill="#fff"/><path d="M6 16a6 6 0 0 1 6-6h56a6 6 0 0 1 6 6v10H6z" fill="#7c5cff"/>' + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${14 + (i % 4) * 14}" y="${34 + (i > 3 ? 16 : 0)}" width="9" height="9" rx="2" fill="${i === 5 ? '#ff6b6b' : '#c5c9de'}"/>`).join(''),
  telefoon: '<rect x="20" y="4" width="40" height="70" rx="8" fill="#22274a" stroke="#fff" stroke-width="2"/><rect x="25" y="13" width="30" height="48" rx="3" fill="#3ddcff"/><circle cx="40" cy="37" r="8" fill="#fff"/>',
  brief: '<rect x="4" y="16" width="72" height="48" rx="5" fill="#f1f2fa"/><path d="m4 20 36 26 36-26" fill="none" stroke="#8a90b0" stroke-width="4"/>',
  kast: '<rect x="10" y="2" width="60" height="74" rx="5" fill="#262b4f" stroke="#fff" stroke-opacity=".4"/>' + [0, 1, 2, 3].map((i) => `<rect x="16" y="${9 + i * 16}" width="48" height="11" rx="2" fill="#0d1022"/><circle cx="23" cy="${14.5 + i * 16}" r="2.5" fill="${i === 2 ? '#ff6b6b' : '#c6f432'}"/>`).join(''),
  boek: '<path d="M10 12h54a6 6 0 0 1 6 6v50H16a6 6 0 0 1-6-6z" fill="#2f9e5b"/><path d="M10 62a6 6 0 0 1 6-6h54" fill="none" stroke="#fff" stroke-width="4"/><path d="M24 26h32M24 36h20" stroke="#fff" stroke-width="4"/>',
  plant: '<path d="M24 50h32l-5 24H29z" fill="#c8693a"/><path d="M40 50C40 20 14 24 14 12c18-2 26 10 26 24 0-20 10-30 26-28 2 18-18 16-26 42z" fill="#3fbf6f"/>',
  scherm: '<rect x="4" y="8" width="72" height="46" rx="5" fill="#10142e" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><path d="M30 66h20M40 54v12" stroke="#fff" stroke-width="5"/><path d="M14 22h30M14 31h42M14 40h20" stroke="#c6f432" stroke-width="3"/>',
};
const KAMERS = [
  { naam: 'De receptie', wie: 'Account: receptie', kleur: '#6a3fd0', code: 'moppie2015', delen: ['moppie', '2015'],
    dingen: [['lijst', 'Foto: "Moppie, liefste kat van de wereld".'], ['mok', 'Mok: "Beste receptionist sinds 2015".'], ['briefje', 'Briefje: "Wachtwoord niet vergeten! Kat + jaar dat ik hier begon."'], ['plant', 'Een plastic plant. Hij heeft wel stof, maar geen geheimen.']],
    les: 'Een huisdier en een jaartal staan vaak gewoon online. Een hacker probeert die als eerste.' },
  { naam: 'Het kantoor van de baas', wie: 'Account: directeur', kleur: '#b8443f', code: 'texel48!', delen: ['texel', '48', '!'],
    dingen: [['kalender', 'Twee weken omcirkeld: "Eindelijk weer naar Texel!"'], ['telefoon', 'Voicemail: "Je wachtwoord is toch nog steeds je vakantie-eiland met je huisnummer?"'], ['brief', 'Envelop, gericht aan: Dorpsstraat 48.'], ['briefje', 'Briefje: "Van de computer moest er een leesteken bij. Dus: ! aan het eind."'], ['mok', 'Mok: "De baas". Dat wist je al.']],
    les: 'Een uitroepteken aan het eind maakt een zwak wachtwoord niet sterk. Dat doet bijna iedereen, dus dat weten hackers ook.' },
  { naam: 'De serverruimte', wie: 'Apparaat: slimme camera', kleur: '#1f6f8f', code: 'admin-rx200', delen: ['admin', 'rx200'],
    dingen: [['kast', 'Sticker op de camera: "Model RX200".'], ['boek', 'Handleiding: "Het standaardwachtwoord is admin-modelnummer, bijvoorbeeld admin-AB100. Verander dit meteen!"'], ['scherm', 'Scherm: "Laatste update: 3 jaar geleden".'], ['brief', 'Een reclamefolder voor nog meer camera\'s.']],
    les: 'Slimme apparaten hebben een standaardwachtwoord dat in de handleiding staat. Die handleiding kan iedereen downloaden.' },
];
/** Hoe lang doet een snelle kraakcomputer erover? Grove schatting, met straf voor bekende patronen. */
export function kraak(w) {
  const laag = w.toLowerCase();
  const soorten = [[/[a-z]/, 26], [/[A-Z]/, 26], [/[0-9]/, 10], [/[^a-zA-Z0-9]/, 32]].reduce((a, [r, n]) => a + (r.test(w) ? n : 0), 0) || 1;
  let bits = w.length * Math.log2(soorten);
  const woorden = w.split(/[^a-zA-ZÀ-ÿ]+/).filter((x) => x.length > 3);
  if (woorden.length) bits = Math.min(bits, new Set(woorden.map((x) => x.toLowerCase())).size * 13 + (w.match(/[^a-zA-Z\s]/g) || []).length * 3.5);
  if (/^(wachtwoord|welkom|password|qwerty|admin|123|geheim)/.test(laag) || /(.)\1{3,}/.test(laag) || KAMERS.some((k) => laag.includes(k.code) || laag.includes(k.delen[0]))) bits = Math.min(bits, 14);
  const sec = 2 ** bits / 1e8; // honderd miljoen pogingen per seconde
  const jaar = sec / 31557600;
  const tekst = sec < 1 ? 'meteen gekraakt' : sec < 180 ? 'een paar minuten' : sec < 3600 ? `${Math.round(sec / 60)} minuten` : sec < 86400 * 2 ? `${Math.round(sec / 3600)} uur` : jaar < 1 ? `${Math.round(sec / 86400)} dagen` : jaar < 1e6 ? `${Math.round(jaar).toLocaleString('nl-NL')} jaar` : 'langer dan de mensheid bestaat';
  return { bits, tekst, sterk: Math.min(1, bits / 56), goed: jaar >= 1 };
}
function kantoor(g) {
  let n = 0; let fouten = 0;
  const kamer = () => {
    if (n >= KAMERS.length) { smederij(); return; }
    const k = KAMERS[n]; const gevonden = new Set();
    g.root.innerHTML = `<div class="gk-head"><div><span class="gk-label">Opdracht van Nepp &amp; Zonen: test onze beveiliging</span><h3>${esc(k.naam)}</h3><p>Klik op spullen in de kamer. Wat vertellen ze over het wachtwoord?</p></div>${dots(KAMERS.length + 1, n)}</div>
      <div class="gh-kamer" style="--k:${k.kleur}"><div class="gh-raam" aria-hidden="true"></div><div class="gh-bureau">${k.dingen.map(([d], i) => `<button type="button" data-d="${i}" aria-label="Bekijk: ${d}" style="--i:${i}"><svg viewBox="0 0 80 78" aria-hidden="true">${DING[d]}</svg></button>`).join('')}</div></div>
      <div class="gh-onder"><div class="gk-panel"><span class="gk-label">Jouw notities</span><ul class="gh-notes"><li>Nog niets gevonden.</li></ul></div>
      <form class="gh-login"><span class="gk-label">${esc(k.wie)}</span><input type="text" maxlength="40" placeholder="Wachtwoord" aria-label="Wachtwoord" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn btn--primary">${icon('key-round', { size: 18 })} Log in</button></form></div>`;
    const $ = (s) => g.root.querySelector(s); let klaar = false;
    g.root.querySelectorAll('[data-d]').forEach((b) => g.on(b, 'click', () => {
      const i = Number(b.dataset.d); gevonden.add(i); b.classList.add('is-gezien'); g.audio.play('click');
      $('.gh-notes').innerHTML = [...gevonden].map((x) => `<li>${esc(k.dingen[x][1])}</li>`).join('');
    }));
    g.on($('form'), 'submit', (e) => {
      e.preventDefault(); if (klaar) return;
      const w = $('input').value.trim().toLowerCase().replace(/\s/g, '');
      if (!w) { g.hint('Typ het wachtwoord dat je denkt te hebben gevonden.'); return; }
      if (w === k.code) { klaar = true; n += 1; $('.gh-login').classList.add('is-open'); g.good(`Je bent binnen. ${k.les}`, $('.gh-login')); g.after(3200, kamer); return; }
      fouten += 1; $('.gh-login').classList.remove('gk-shake'); void $('.gh-login').offsetWidth; $('.gh-login').classList.add('gk-shake');
      const goed = k.delen.filter((d) => w.includes(d)).length;
      g.wrong(goed ? `Bijna. ${goed} van de ${k.delen.length} delen klopt. Lees je notities nog eens goed.` : gevonden.size < 3 ? 'Klopt niet. Er liggen nog spullen waar je niet naar hebt gekeken.' : 'Klopt niet. Eén aanwijzing vertelt hoe het wachtwoord is opgebouwd. De andere geven de delen.');
    });
  };
  const smederij = () => {
    g.root.innerHTML = `<div class="gk-head"><div><h3>Nu jij: smeed een wachtzin</h3><p>Nepp &amp; Zonen wil een wachtwoord dat jij niet zou kunnen raden. Verzin iets nieuws. Gebruik nooit een wachtwoord dat je echt hebt.</p></div>${dots(KAMERS.length + 1, KAMERS.length)}</div>
      <form class="gh-smid"><input type="text" maxlength="60" placeholder="Typ een nieuwe wachtzin" aria-label="Nieuwe wachtzin" autocomplete="off" autocapitalize="off" spellcheck="false">
      <div class="gk-meter"><span>Zo lang duurt kraken (geschat)<b data-t>-</b></span><i data-m></i></div><button class="btn btn--primary">${icon('lock', { size: 18 })} Beveilig het bedrijf</button></form>`;
    const inp = g.root.querySelector('input'); const m = g.root.querySelector('[data-m]'); inp.focus();
    const paint = () => { const r = kraak(inp.value); g.root.querySelector('[data-t]').textContent = inp.value ? r.tekst : '-'; m.style.setProperty('--v', inp.value ? r.sterk : 0); m.style.setProperty('--m', r.goed ? 'var(--c-volt)' : r.sterk > 0.45 ? 'var(--c-amber)' : 'var(--c-coral)'); };
    g.on(inp, 'input', paint);
    g.on(g.root.querySelector('form'), 'submit', (e) => {
      e.preventDefault(); const r = kraak(inp.value);
      if (!r.goed) { fouten += 1; g.wrong(inp.value.length < 12 ? 'Te kort. Lengte helpt het meest. Plak vier of vijf gekke woorden achter elkaar.' : 'Lang genoeg, maar nog te voorspelbaar. Gebruik vier of vijf woorden die niets met elkaar te maken hebben, met een spatie ertussen.'); return; }
      g.finish({ score: 100 - fouten * 7, stars: starsFor(fouten, 5), titel: 'Rapport ingeleverd', tekst: 'Je brak drie keer in en liet zien hoe het beter kan. Dat is het werk van een ethische hacker, met toestemming van de eigenaar.', geleerd: 'Zonder toestemming inloggen op het account van een ander is strafbaar, ook als het wachtwoord makkelijk te raden is.' });
    });
  };
  g.root.onsubmit = (e) => e.preventDefault();
  kamer();
}

// ---------- Pro: codeschijf (Caesar)
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const schuif = (t, k) => [...t.toUpperCase()].map((c) => (ABC.includes(c) ? ABC[(ABC.indexOf(c) + k + 26 * 9) % 26] : c)).join('');
const BERICHTEN = [
  { t: 'DE LEVERING KOMT DINSDAG. HET WACHTWOORD IS ZEESTER.', code: 'ZEESTER' },
  { t: 'NIEMAND MAG WETEN DAT WE DE OUDE SERVER NOG GEBRUIKEN. SLEUTEL: KOMEET.', code: 'KOMEET' },
  { t: 'ZET DE CAMERA BIJ DE ACHTERDEUR EVEN UIT. DE CODE VAN DE DEUR IS LANTAARN.', code: 'LANTAARN' },
  { t: 'DE KLANTENLIJST STAAT GEWOON OP HET BUREAUBLAD. HET BESTAND HEET PINDAKAAS.', code: 'PINDAKAAS' },
];
function geheimtaal(g) {
  const set = shuffle(BERICHTEN).slice(0, 3); let n = 0; let fouten = 0;
  const ronde = () => {
    if (n >= set.length) { g.finish({ score: 100 - fouten * 8, stars: starsFor(fouten), titel: 'Alle berichten gekraakt', tekst: 'Er zijn maar 25 manieren om deze schijf te draaien. Een computer probeert ze allemaal in minder dan een seconde.', geleerd: 'Het slotje bij https gebruikt ook een sleutel. Alleen zijn daar meer mogelijkheden dan alle computers samen ooit kunnen proberen.' }); return; }
    const b = set[n]; const sleutel = rnd(3, 23); const geheim = schuif(b.t, sleutel); let k = 0; let klaar = false;
    const tel = [...ABC].map((c) => [...geheim].filter((x) => x === c).length); const max = Math.max(...tel);
    const ring = (r, id) => [...ABC].map((c, i) => { const a = (i / 26) * Math.PI * 2 - Math.PI / 2; return `<text x="${150 + Math.cos(a) * r}" y="${150 + Math.sin(a) * r}" transform="rotate(${(i / 26) * 360} ${150 + Math.cos(a) * r} ${150 + Math.sin(a) * r})" class="gh-${id}">${c}</text>`; }).join('');
    g.root.innerHTML = `<div class="gk-head"><div><h3>Onderschept bericht ${n + 1}</h3><p>Elke letter is een vast aantal plaatsen opgeschoven. Draai de schijf tot je gewoon Nederlands leest.</p></div>${dots(set.length, n)}</div>
      <div class="gh-code"><div class="gh-schijf"><svg viewBox="0 0 300 300" role="img" aria-label="Codeschijf"><circle cx="150" cy="150" r="146" class="gh-buiten"/>${ring(127, 'uit')}<circle cx="150" cy="150" r="106" class="gh-binnen"/><g data-ring>${ring(87, 'in')}</g><circle cx="150" cy="150" r="60" class="gh-hart"/><text x="150" y="160" class="gh-k" data-k>0</text><path d="m150 46-7-11h14z" fill="#c6f432"/></svg>
        <div class="gk-bar gh-draai"><button type="button" class="btn btn--icon" data-r="-1" aria-label="Terugdraaien">${icon('minus', { size: 20 })}</button><input type="range" min="0" max="25" value="0" aria-label="Draai de schijf"><button type="button" class="btn btn--icon" data-r="1" aria-label="Verder draaien">${icon('plus', { size: 20 })}</button></div></div>
        <div class="gh-tekst"><span class="gk-label">Versleuteld</span><p class="gh-raw">${geheim}</p><span class="gk-label">Met deze stand</span><p class="gh-klaar" data-uit></p>
        <span class="gk-label">Hoe vaak komt elke letter voor?</span><div class="gh-tel">${[...ABC].map((c, i) => `<span style="--h:${tel[i] / max}"><i class="${tel[i] === max ? 'top' : ''}"></i>${c}</span>`).join('')}</div>
        <form class="gk-bar"><input type="text" placeholder="Geheim woord uit het bericht" aria-label="Geheim woord" autocomplete="off" spellcheck="false" maxlength="24"><button class="btn btn--primary">${icon('lock-open', { size: 18 })} Open</button></form></div></div>`;
    const $ = (s) => g.root.querySelector(s); const sl = $('input[type="range"]');
    const paint = () => { sl.value = k; $('[data-k]').textContent = k; $('[data-uit]').textContent = schuif(geheim, -k); $('[data-ring]').style.transform = `rotate(${(k / 26) * -360}deg)`; $('[data-uit]').classList.toggle('is-leesbaar', k === sleutel); };
    g.on(sl, 'input', () => { k = Number(sl.value); paint(); });
    g.root.querySelectorAll('[data-r]').forEach((x) => g.on(x, 'click', () => { k = (k + Number(x.dataset.r) + 26) % 26; g.audio.play('click'); paint(); }));
    g.on($('form'), 'submit', (e) => {
      e.preventDefault(); if (klaar) return; const w = $('form input').value.trim().toUpperCase().replace(/[^A-Z]/g, '');
      if (w === b.code) { klaar = true; n += 1; g.good(n === 1 ? 'Gekraakt. Zo stuurde Julius Caesar ook zijn berichten.' : 'Gekraakt. De meest gebruikte letter in het Nederlands is de E. Die verraadt vaak de sleutel.', $('.gh-schijf')); g.after(2200, ronde); return; }
      fouten += 1; g.wrong(k === sleutel ? 'De schijf staat goed. Lees het bericht: welk woord is het geheime woord?' : 'De tekst is nog niet leesbaar. Tip: kijk welke letter het vaakst voorkomt. Dat is in het echt meestal de E.');
    });
    paint();
  };
  g.root.onsubmit = (e) => e.preventDefault();
  ronde();
}

// ---------- Master: de nachtwacht
export const MAATREGEL = {
  mfa:    ['Inloggen in twee stappen', 3, 'Naast je wachtwoord ook een code op je telefoon.', 'users'],
  update: ['Alles updaten', 2, 'Dicht bekende gaten in programma\'s.', 'download'],
  backup: ['Back-up op een andere plek', 2, 'Een kopie waar niemand via het netwerk bij kan.', 'cloud'],
  usb:    ['USB-poorten dicht', 1, 'Onbekende sticks doen niets meer.', 'x'],
  vpn:    ['Versleutelde wifi', 1, 'Meelezers zien alleen onzin.', 'wifi'],
  camera: ['Extra camera\'s', 3, 'Je ziet wie er door de voordeur komt.', 'video'],
  logo:   ['Stoere hackerposter', 2, 'Ziet er goed uit in de gang.', 'image'],
  lang:   ['Wachtwoorden van 20 tekens', 2, 'Bijna niet te raden, wel te stelen.', 'key-round'],
};
export const AANVAL = [
  ['Een nepmail steelt het wachtwoord van de receptie', ['mfa'], 'Een lang wachtwoord helpt niet als je het zelf weggeeft. Een tweede stap wel.'],
  ['Een computer raadt miljoenen wachtwoorden', ['mfa', 'lang'], 'Zorg dat raden geen zin heeft: lang, of met een tweede stap.'],
  ['Een virus gebruikt een oud lek', ['update'], 'Het gat was al bekend en de reparatie bestond al. Alleen was de update niet gedaan.'],
  ['Gijzelsoftware zet alle bestanden op slot', ['backup'], 'Zonder back-up ben je alles kwijt, ook als je betaalt.'],
  ['Iemand vindt een USB-stick op de parkeerplaats', ['usb'], 'Nieuwsgierigheid wint het vaak. Een dichte poort klikt nooit ergens op.'],
  ['Een meelezer zit op de wifi in het café', ['vpn'], 'Op open wifi kunnen anderen meekijken, tenzij alles versleuteld is.'],
];
const BUDGET = 9;
function nachtwacht(g) {
  let nacht = 0; const keus = new Set(); let geschiedenis = null;
  const kosten = () => [...keus].reduce((a, k) => a + MAATREGEL[k][1], 0);
  const plan = () => {
    g.root.innerHTML = `<div class="gk-head"><div><h3>Vannacht komen de hackers</h3><p>Je hebt ${BUDGET} munten. Kies welke beveiliging je koopt. Morgen hoor je wat er doorheen kwam. Overleef één nacht zonder schade.</p></div><span class="gk-label">Nacht ${nacht + 1}</span></div>
      <div class="gh-winkel">${Object.entries(MAATREGEL).map(([id, [t, p, u, ic]]) => `<button type="button" data-m="${id}" aria-pressed="${keus.has(id)}"><span>${icon(ic, { size: 24 })}</span><b>${esc(t)}</b><small>${esc(u)}</small><em>${icon('coins', { size: 16 })} ${p}</em></button>`).join('')}</div>
      ${geschiedenis ? `<div class="gk-panel"><span class="gk-label">Rapport van vannacht</span><ul class="gh-rapport">${geschiedenis.map(([t, ok, les]) => `<li class="${ok ? 'ok' : ''}">${icon(ok ? 'shield-check' : 'triangle-alert', { size: 18 })}<span><b>${esc(t)}</b>${ok ? 'Tegengehouden.' : esc(les)}</span></li>`).join('')}</ul></div>` : ''}
      <div class="gk-bar"><span class="gh-budget">Over: <b data-b></b></span><span class="spacer"></span><button type="button" class="btn btn--primary" data-act="nacht">${icon('moon', { size: 18 })} Laat de nacht beginnen</button></div>`;
    const paint = () => { g.root.querySelector('[data-b]').textContent = BUDGET - kosten(); g.root.querySelectorAll('[data-m]').forEach((b) => { const aan = keus.has(b.dataset.m); b.setAttribute('aria-pressed', String(aan)); b.classList.toggle('te-duur', !aan && kosten() + MAATREGEL[b.dataset.m][1] > BUDGET); }); };
    g.root.querySelectorAll('[data-m]').forEach((b) => g.on(b, 'click', () => {
      const id = b.dataset.m; if (keus.has(id)) keus.delete(id); else if (kosten() + MAATREGEL[id][1] <= BUDGET) keus.add(id); else { g.hint('Daar heb je geen munten meer voor. Klik iets aan dat je minder belangrijk vindt om het terug te geven.'); return; }
      g.audio.play('click'); paint();
    }));
    g.on(g.root.querySelector('[data-act="nacht"]'), 'click', () => { if (!keus.size) { g.hint('Koop eerst iets, anders loopt iedereen zo naar binnen.'); return; } speel(); });
    paint();
  };
  const speel = () => {
    nacht += 1; const uitslag = AANVAL.map(([t, stop, les]) => [t, stop.some((s) => keus.has(s)), les]);
    g.root.innerHTML = `<div class="gk-head"><div><h3>03:00 uur</h3><p aria-live="polite" data-log>Het is stil in het gebouw...</p></div></div>
      <div class="gh-nacht">${uitslag.map((_, i) => `<div class="gh-baan"><i class="gh-aanval" data-a="${i}">${icon('bug', { size: 22 })}</i><b class="gh-muur"></b></div>`).join('')}<div class="gh-server">${icon('server', { size: 56 })}<span data-schade>Veilig</span></div></div>`;
    let i = 0; let schade = 0;
    const volgende = () => {
      if (i >= uitslag.length) {
        geschiedenis = uitslag;
        g.after(900, () => {
          if (!schade) g.finish({ score: 110 - nacht * 10, stars: nacht <= 2 ? 3 : nacht <= 4 ? 2 : 1, titel: 'Niemand kwam binnen', tekst: `Je had er ${nacht} ${nacht === 1 ? 'nacht' : 'nachten'} voor nodig. Goede beveiliging is kiezen: niet alles wat stoer lijkt, helpt.`, geleerd: 'Thuis werkt dit ook: updates aan, inloggen in twee stappen en een back-up van je foto\'s. Dat stopt de meeste aanvallen.' });
          else { g.wrong(`${schade} ${schade === 1 ? 'aanval kwam' : 'aanvallen kwamen'} erdoor. Lees het rapport en verdeel je munten opnieuw.`); plan(); }
        });
        return;
      }
      const [t, ok] = uitslag[i]; const el = g.root.querySelector(`[data-a="${i}"]`);
      g.root.querySelector('[data-log]').textContent = `${t}...`; el.classList.add(ok ? 'stop' : 'door');
      g.after(1150, () => { if (ok) g.audio.play('goed'); else { schade += 1; g.audio.play('fout'); const s = g.root.querySelector('.gh-server'); s.classList.remove('gk-shake'); void s.offsetWidth; s.classList.add('gk-shake', 'is-stuk'); s.querySelector('span').textContent = `${schade} keer geraakt`; } i += 1; g.after(350, volgende); });
    };
    g.after(700, volgende);
  };
  plan();
}

// ---------- Eindeloos: kluiskraker
/** Vergelijkt een gok met de code: [goede plek, wel erin maar verkeerde plek]. */
export function meet(code, gok) {
  const plek = [...gok].filter((c, i) => c === code[i]).length; const pot = {};
  for (const c of code) pot[c] = (pot[c] || 0) + 1;
  let samen = 0; for (const c of gok) if (pot[c]) { pot[c] -= 1; samen += 1; }
  return [plek, samen - plek];
}
function kluis(g) {
  let kraakt = 0;
  const ronde = () => {
    const len = kraakt < 3 ? 3 : 4; const max = kraakt < 1 ? 9 : 8; const code = Array.from({ length: len }, () => rnd(0, 9)).join('');
    let over = Array.from({ length: 10 ** len }, (_, i) => String(i).padStart(len, '0')); let gok = ''; let beurt = 0; let klaar = false; const begin = over.length;
    g.root.innerHTML = `<div class="gk-head"><div><h3>Kluis ${kraakt + 1}: ${len} cijfers</h3><p>Groen: goed cijfer, goede plek. Oranje: het cijfer zit erin, maar ergens anders.</p></div><span class="gk-label">Gekraakt: ${kraakt}</span></div>
      <div class="gh-kluis"><div class="gh-pad"><div class="gh-display" data-g aria-live="polite"></div><div class="gh-toets">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'x', 0, 'ok'].map((t) => `<button type="button" data-t="${t}" ${t === 'ok' ? 'class="ok"' : ''} aria-label="${t === 'x' ? 'Wis' : t === 'ok' ? 'Probeer' : t}">${t === 'x' ? icon('x', { size: 22 }) : t === 'ok' ? icon('check', { size: 22 }) : t}</button>`).join('')}</div></div>
      <div class="gh-log"><div class="gk-meter"><span>Codes die nog kunnen<b data-o>${begin.toLocaleString('nl-NL')}</b></span><i data-om style="--v:1"></i></div><ol data-l></ol><span class="gk-label" data-b></span></div></div>`;
    const $ = (s) => g.root.querySelector(s);
    const paint = () => { $('[data-g]').innerHTML = Array.from({ length: len }, (_, i) => `<i>${gok[i] ?? ''}</i>`).join(''); $('[data-b]').textContent = `Nog ${max - beurt} pogingen`; };
    const toets = (t) => {
      if (klaar) return; g.audio.play('click');
      if (t === 'x') gok = gok.slice(0, -1); else if (t !== 'ok') { if (gok.length < len) gok += t; } else {
        if (gok.length < len) { g.hint(`De code heeft ${len} cijfers.`); return; }
        const [a, b] = meet(code, gok); beurt += 1; over = over.filter((c) => { const [x, y] = meet(c, gok); return x === a && y === b; });
        $('[data-l]').insertAdjacentHTML('afterbegin', `<li class="gk-pop"><b>${gok}</b><span>${'<i class="g"></i>'.repeat(a)}${'<i class="o"></i>'.repeat(b)}${'<i></i>'.repeat(len - a - b)}</span></li>`);
        $('[data-o]').textContent = over.length.toLocaleString('nl-NL'); $('[data-om]').style.setProperty('--v', Math.log(over.length + 1) / Math.log(begin + 1));
        const was = gok; gok = '';
        if (was === code) { klaar = true; kraakt += 1; g.good(`Open. Je had ${beurt} ${beurt === 1 ? 'poging' : 'pogingen'} nodig in plaats van gemiddeld ${(begin / 2).toLocaleString('nl-NL')}.`, $('.gh-pad')); g.after(1700, ronde); } else if (beurt >= max) { klaar = true; g.wrong(`Alarm! De code was ${code}.`); g.after(2200, () => g.finish({ score: kraakt, stars: Math.min(3, Math.floor(kraakt / 2)), titel: `${kraakt} ${kraakt === 1 ? 'kluis' : 'kluizen'} gekraakt`, tekst: 'Bij 6 kluizen haal je drie sterren.', geleerd: 'Elk cijfer erbij maakt een code tien keer zo moeilijk. Daarom gaat een telefoon na een paar foute pogingen op slot.' })); }
      }
      paint();
    };
    g.root.querySelectorAll('[data-t]').forEach((x) => g.on(x, 'click', () => toets(x.dataset.t)));
    toetsen = toets; paint();
  };
  let toetsen = () => {};
  g.on(window, 'keydown', (e) => { if (/^\d$/.test(e.key)) toetsen(e.key); else if (e.key === 'Backspace') toetsen('x'); else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') toetsen('ok'); });
  ronde();
}

export default defineModule({ css: 'glitch-heist', levels: { starter: kantoor, pro: geheimtaal, master: nachtwacht, eindeloos: kluis } });
