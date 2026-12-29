// Focus Modus: één avond, één taak en een telefoon die aan je trekt.
//
// Starter    Maak je taak af terwijl er meldingen komen.
// Pro        Meer apps, en tussen de onzin zit iemand die je echt nodig heeft.
// Master     Apps verzinnen trucjes om terug te komen. En je moet ook nog op tijd slapen.
// Eindeloos  Elke avond drukker.
//
// Leerdoelen: 23B-1, 23B-2, 23B-3, 21B-4. Niets hiervan gaat over echte gegevens van de leerling.

import { defineModule, pick, shuffle } from '../core/game-kit.js';
import { metHobby, mijnWerelden } from '../core/voorkeur.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';

const APPS = {
  flits: ['Flits', 'zap', ['Je reeks van 48 dagen stopt vanavond!', 'Iemand die je misschien kent is net online', 'Je hebt 3 nieuwe herinneringen']],
  scroll: ['Scroll', 'video', ['Deze video mag je niet missen', 'Er staan 12 nieuwe filmpjes klaar', 'Jouw filmpje is 1 keer bekeken']],
  blok: ['Blokkenrijk', 'gamepad-2', ['Je gratis kist verdwijnt over 10 minuten', 'Je dorp wordt aangevallen!', 'Dubbele punten, alleen nu']],
  shop: ['Koopjes', 'gift', ['Laatste kans: 70% korting', 'Er zit nog iets in je mandje', 'Draai aan het rad voor een cadeau']],
};
const ECHT = [
  ['Noor', 'Ik zit in de bus de verkeerde kant op. Kun je me bellen?', 'Goed dat je reageerde. Nu weet Noor hoe het verder moet.'], ['Thuis', 'Ik sta voor de deur zonder sleutel. Ben je er?', 'De deur is open. Dit kon echt niet wachten.'],
  ['Sem', 'Ze hebben die foto van mij gedeeld. Ik weet niet wat ik moet doen.', 'Fijn dat je er was. Samen naar een mentor gaan is een goede eerste stap.'], ['Oma', 'Ik krijg een raar bericht van de bank. Moet ik betalen?', 'Net op tijd. Het was een nepbericht en oma heeft niets betaald.'],
];
const SOORT = {
  starter: { apps: ['flits', 'scroll'], elke: 3.4, echt: 1, tijd: 80, taak: 100, moe: 0.55 },
  pro: { apps: ['flits', 'scroll', 'blok'], elke: 2.7, echt: 2, tijd: 80, taak: 100, moe: 0.7 },
  master: { apps: ['flits', 'scroll', 'blok', 'shop'], elke: 2.2, echt: 3, tijd: 78, taak: 100, moe: 0.85, truc: true },
};

/** Hoe snel gaat het werk? Rustig hoofd en genoeg energie is het snelst. */
export const tempo = (energie, open) => (energie < 15 ? 0.45 : energie < 40 ? 1.1 : 1.9) * Math.max(0.35, 1 - open * 0.13);

function avond(g, o, klaar) {
  const root = g.vlak(); const [mijn] = mijnWerelden(1); const w = mijn.groep === 'gamen' ? { label: 'Een rondje buiten', doe: 'een rondje buiten' } : mijn; let af = 0; let energie = 90; let t = 0; let volgende = 2; let id = 0; let bezig = null; let gemist = 0; let geholpen = 0; let afgeleid = 0; let stop = false;
  const uit = new Set(); const meld = []; const taak = pick(['Je werkstuk voor biologie', 'Je toets Engels leren', 'Je presentatie afmaken']);
  const echt = shuffle(ECHT).slice(0, o.echt).map((e, i) => ({ e, op: 12 + i * (o.tijd / (o.echt + 1)) * 0.85 }));
  root.innerHTML = `<div class="gk-head"><div><span class="gk-label">${esc(o.titel)}</span><h3>${esc(taak)}</h3><p>Maak je taak af voor 21.00 uur. Veeg meldingen weg of zet een app stil. Maar let op: niet elk bericht is onzin.</p></div><b class="fm-klok" role="timer"></b></div>
    <div class="fm"><div class="fm-bureau"><svg viewBox="0 0 320 190" aria-hidden="true"><path d="M0 150h320v40H0z" fill="#6b4a34"/><rect x="70" y="40" width="150" height="100" rx="8" fill="#dfe3ff"/><rect x="80" y="50" width="130" height="80" fill="#fff"/><g class="fm-regels"></g><path d="M58 140h174l10 14H48z" fill="#aab2d8"/><path d="M262 150V84" stroke="#2c2350" stroke-width="7"/><path d="m234 84 28-30 30 30z" class="fm-lamp"/></svg>
        <div class="gk-meter"><span>Taak <b data-af></b></span><i data-m="af"></i></div><div class="gk-meter"><span>Energie <b data-en></b></span><i data-m="en"></i></div><p class="fm-stand" role="status"></p>
        <button type="button" class="btn btn--lg" data-act="pauze">${icon('sun', { size: 20 })} Even pauze: ${esc(w.label.toLowerCase())}</button></div>
      <div class="fm-tel"><header>${icon('smile', { size: 18 })}<b>Jouw telefoon</b></header><div class="fm-lijst" aria-live="polite"></div><div class="fm-apps" role="group" aria-label="Apps stilzetten">${o.apps.map((a) => `<button type="button" data-app="${a}" aria-pressed="false">${icon(APPS[a][1], { size: 22 })}<span>${APPS[a][0]}</span><small>aan</small></button>`).join('')}</div></div></div>`;
  const $ = (s) => root.querySelector(s);
  const lijst = () => { $('.fm-lijst').innerHTML = meld.map((m) => `<article class="fm-m" data-id="${m.id}"><span class="fm-m__ic">${icon(m.app ? APPS[m.app][1] : 'user-round', { size: 20 })}</span><div><b>${esc(m.van)}</b><p>${esc(m.t)}</p></div><div class="fm-m__k"><button type="button" class="btn" data-doe="weg">Weg</button><button type="button" class="btn" data-doe="open">${m.app ? 'Kijk' : 'Bel'}</button></div></article>`).join('') || '<p class="fm-leeg">Geen meldingen. Lekker rustig.</p>'; };
  const verf = () => { const min = Math.floor((t / o.tijd) * 120); $('.fm-klok').textContent = `${19 + Math.floor(min / 60)}.${String(min % 60).padStart(2, '0')} uur`; $('[data-af]').textContent = `${Math.min(100, Math.floor(af))}%`; $('[data-en]').textContent = Math.round(energie); $('[data-m=af]').style.setProperty('--v', Math.min(1, af / 100)); $('[data-m=en]').style.cssText = `--v:${energie / 100};--m:${energie < 40 ? 'var(--c-coral)' : 'var(--c-volt)'}`; $('.fm-regels').innerHTML = Array.from({ length: Math.min(7, Math.floor(af / 14)) }, (_, i) => `<rect x="90" y="${58 + i * 10}" width="${[96, 80, 104, 66, 98, 84, 50][i]}" height="5" rx="2" fill="#7c5cff"/>`).join(''); $('.fm-stand').textContent = bezig ? bezig.t : energie < 15 ? 'Je bent op. Neem een pauze, dan gaat het straks weer.' : energie < 40 ? 'Je wordt moe. Het gaat langzamer.' : meld.length > 2 ? 'Al die meldingen leiden je af.' : 'Je bent lekker bezig.'; root.querySelector('.fm').classList.toggle('is-weg', Boolean(bezig)); };
  const start = (tekst, sec, naar) => { bezig = { t: tekst, tot: t + sec, naar }; verf(); };
  const eind = () => { stop = true; meld.forEach((m) => { if (!m.app) gemist += 1; }); klaar({ af: af >= 100, tijdOver: Math.max(0, o.tijd - t), geholpen, gemist, afgeleid, energie }); };
  // Nieuwe meldingen komen onderaan. Bovenaan zou de lijst verspringen net als je ergens op klikt.
  const tik = () => {
    if (stop) return; t += 0.2;
    if (bezig && t >= bezig.tot) { const n = bezig.naar; bezig = null; n?.(); }
    if (!bezig) { af += tempo(energie, meld.length) * 0.2; energie = Math.max(0, energie - o.moe * 0.2); }
    if (t >= volgende) { volgende = t + o.elke * (0.7 + Math.random() * 0.6); const kan = o.apps.filter((a) => !uit.has(a)); if (kan.length && meld.length < 5) { const a = pick(kan); id += 1; meld.push({ id, app: a, van: APPS[a][0], t: pick(APPS[a][2]) }); lijst(); } }
    while (echt.length && t >= echt[0].op) { const { e } = echt.shift(); id += 1; meld.push({ id, van: e[0], t: e[1], na: e[2], tot: t + 16 }); g.audio.play('click'); lijst(); }
    for (const m of [...meld]) if (m.tot && t > m.tot) { meld.splice(meld.indexOf(m), 1); gemist += 1; g.wrong(`${m.van} had je nodig, maar je zag het bericht niet. Met minder onzin op je scherm valt het echte bericht op.`); lijst(); }
    if (o.truc && uit.size && Math.random() < 0.006) { const a = pick([...uit]); uit.delete(a); const b = $(`[data-app=${a}]`); b.setAttribute('aria-pressed', 'false'); b.querySelector('small').textContent = 'aan'; g.say(`${APPS[a][0]} heeft een update gehad en staat stiekem weer aan. Dat doen echte apps ook weleens.`); }
    verf(); if (af >= 100 && !echt.length && !meld.some((m) => !m.app)) { eind(); return; } af = Math.min(af, 100); if (t >= o.tijd) { eind(); return; } g.after(200, tik);
  };
  g.on(root, 'click', (e) => {
    if (stop || bezig) { if (bezig && e.target.closest('button')) g.hint(`Je bent nu even bezig: ${bezig.t.toLowerCase()}`); return; }
    const app = e.target.closest('[data-app]'); const doe = e.target.closest('[data-doe]');
    if (app) { const a = app.dataset.app; const nu = !uit.has(a); if (nu) { uit.add(a); for (const m of [...meld]) if (m.app === a) meld.splice(meld.indexOf(m), 1); } else uit.delete(a); app.setAttribute('aria-pressed', String(nu)); app.querySelector('small').textContent = nu ? 'stil' : 'aan'; lijst(); if (nu) start(`Je zoekt de instellingen van ${APPS[a][0]}`, 1.6); } else if (doe) {
      const m = meld.find((x) => x.id === Number(doe.closest('[data-id]').dataset.id)); if (!m) return; meld.splice(meld.indexOf(m), 1); lijst();
      if (doe.dataset.doe === 'weg') { if (!m.app) { gemist += 1; g.wrong(`Oei. ${m.van} had je echt nodig. Lees wie het stuurt en wat er staat voor je iets wegveegt.`); } } else if (m.app) { afgeleid += 1; start(`Je zit op ${m.van}. Eén filmpje werden er tien.`, 6, () => { energie = Math.max(0, energie - 6); g.say('Zes tellen kwijt. Apps verdienen geld aan jouw tijd, dus ze maken het moeilijk om te stoppen.'); }); } else { geholpen += 1; start(`Je belt met ${m.van}`, 3, () => g.good(m.na)); }
    } else if (e.target.closest('[data-act=pauze]')) start(`Pauze. Even ${w.doe}, zonder scherm`, 5, () => { energie = Math.min(100, energie + 45); g.say('Je hoofd is weer fris. Een pauze is geen tijd weg, want daarna gaat het sneller.'); });
  });
  lijst(); verf(); g.after(200, tik);
}

const LEER = { starter: 'Een app stilzetten kost je twee tellen. Elke melding kost je er zes.', pro: 'Met minder ruis zie je sneller wie jou echt nodig heeft.', master: 'Reeksen, kortingen en rode bolletjes zijn trucjes. Als je ze herkent, kies je zelf.' };
const level = (soort, titel) => (g) => metHobby(g, () => avond(g, { ...SOORT[soort], titel }, ({ af, geholpen, gemist, afgeleid }) => {
  const stars = !af ? (geholpen ? 1 : 0) : gemist === 0 && afgeleid <= 1 ? 3 : gemist <= 1 ? 2 : 1;
  g.finish({ score: (af ? 60 : 20) + geholpen * 10 - afgeleid * 5, stars, titel: af ? 'Je taak is af' : 'De avond is om', tekst: `${af ? 'En je avond is van jou.' : 'Je taak is nog niet klaar. Neem op tijd pauze en zet apps stil.'} ${geholpen ? `Je hielp ${geholpen} ${geholpen === 1 ? 'iemand' : 'mensen'} die je nodig had${geholpen === 1 ? '' : 'den'}.` : ''} ${gemist ? `Je miste ${gemist} belangrijk${gemist === 1 ? ' bericht' : 'e berichten'}.` : ''}`, geleerd: LEER[soort] });
}));

export default defineModule({
  css: 'focus-modus',
  levels: {
    starter: level('starter', 'Dinsdagavond'), pro: level('pro', 'Drukke donderdag'), master: level('master', 'De avond voor de toetsweek'),
    eindeloos: (g) => metHobby(g, () => { let n = 0; const door = () => avond(g, { ...SOORT.master, elke: Math.max(1.1, 2.6 - n * 0.2), moe: 0.6 + n * 0.06, titel: `Avond ${n + 1}` }, ({ af, gemist }) => { if (af && !gemist) { n += 1; g.good('Taak af en niemand vergeten. Op naar de volgende avond.'); g.after(1200, door); } else g.finish({ score: n, stars: n >= 5 ? 3 : n >= 3 ? 2 : n ? 1 : 0, titel: `${n} ${n === 1 ? 'avond' : 'avonden'} volgehouden`, tekst: af ? 'Je taak was af, maar iemand die je nodig had kreeg geen antwoord.' : 'De tijd was om.', geleerd: 'Is het elke avond te druk? Praat erover met je ouders of je mentor. Druk hebben is geen wedstrijd.' }); }); door(); }),
  },
});
