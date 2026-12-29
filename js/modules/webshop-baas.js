// Webshop Baas: run je eigen winkel. Geen goed of fout, wel klanten die terugkomen of wegblijven.
//
// Starter    Vind de beste prijs door te proberen en in je grafiek te kijken.
// Pro        Bouw ook je bestelformulier. Welke gegevens heb je echt nodig?
// Master     Acht dagen met trucjes, een datalek en een reclamebedrijf dat uitvalt.
// Eindeloos  Elke week een hoger doel. Hoe lang blijft je winkel open?
//
// Leerdoelen: 21C-3, 21C-4, 23A-1, 23A-4, 21A-4, 23C-4, 21B-4. De producten per hobby staan in js/data/werelden.js.

import { defineModule, pick } from '../core/game-kit.js';
import { dingSVG, metHobby, mijnWerelden } from '../core/voorkeur.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';

const NODIG = ['naam', 'adres', 'mail'];
const VELD = { naam: 'Naam', adres: 'Adres', mail: 'E-mail voor de bevestiging', geboorte: 'Geboortedatum', school: 'School', telefoon: 'Telefoonnummer', foto: 'Profielfoto' };
const TRUC = {
  klok: ['Nep-aftelklok', 'Er staat "nog 5 minuten", maar de klok begint steeds opnieuw.'],
  sterren: ['Beoordelingen kopen', 'Vijftig keer vijf sterren van mensen die niets kochten.'],
  verkoop: ['Klantgegevens verkopen', 'Een reclamebedrijf betaalt voor je klantenlijst.'],
  retour: ['Makkelijk terugsturen', 'Kost jou wat geld. Klanten durven eerder te kopen.'],
  een: ['Alle reclame bij Klikkoning', 'Levert meer bezoekers op. Maar je hangt van één bedrijf af.'],
};
const euro = (n) => `€ ${n.toFixed(2).replace('.', ',')}`;

/** Eén dag in de winkel. Zuivere rekensom, zodat hij te testen is. */
export function dagUit({ prijs, inkoop, gevoel, vertrouwen, velden = NODIG, truc = {}, storing = false }) {
  const extra = velden.filter((v) => !NODIG.includes(v)).length; const kanWeg = NODIG.every((v) => velden.includes(v));
  const bezoek = Math.round(70 * (0.25 + vertrouwen / 100) * (truc.een ? (storing ? 0.25 : 1.12) : 1));
  const wil = Math.min(0.9, Math.max(0, 1.25 - prijs / (inkoop * gevoel))) * (truc.klok ? 1.2 : 1) * (truc.sterren ? 1.18 : 1) * (truc.retour ? 1.1 : 1) * 0.88 ** extra;
  const verkocht = kanWeg ? Math.round(bezoek * Math.min(0.95, wil)) : 0;
  const winst = verkocht * (prijs - inkoop) - (truc.retour ? verkocht * inkoop * 0.08 : 0) + (truc.verkoop ? bezoek * inkoop * 0.12 : 0);
  const v = vertrouwen + (truc.retour ? 5 : 1) - (truc.klok ? 9 : 0) - (truc.sterren ? 9 : 0) - (truc.verkoop ? 13 : 0) - extra * 2;
  return { bezoek, verkocht, winst, extra, vertrouwen: Math.max(0, Math.min(100, v)) };
}
export const bestePrijs = (inkoop, gevoel) => { let b = [0, inkoop]; for (let p = inkoop; p <= inkoop * 4; p += 0.5) { const w = dagUit({ prijs: p, inkoop, gevoel, vertrouwen: 60 }).winst; if (w > b[0]) b = [w, p]; } return b[1]; };
/** Wat haalt een eerlijke winkel met een goede prijs in zoveel dagen? Daar meten we de sterren aan af. */
export const eerlijk = (inkoop, gevoel, dagen) => { let v = 60; let som = 0; const prijs = bestePrijs(inkoop, gevoel); for (let i = 0; i < dagen; i += 1) { const d = dagUit({ prijs, inkoop, gevoel, vertrouwen: v, truc: { retour: true } }); som += d.winst; v = d.vertrouwen; } return som; };

function winkel(g, w, { soort, dagen, titel, eis = 0, klaar }) {
  const root = g.vlak(); const [naam, inkoop] = pick(w.shop); const gevoel = pick([2.5, 2.8, 3.2]); const doel = eis ? Math.round(eerlijk(inkoop, gevoel, dagen) * eis) : 0; let vertrouwen = 60; let dag = 1; let som = 0; let bezig = false; let gemeld = null;
  let prijs = Math.round(inkoop * (Math.random() < 0.5 ? 1.3 : 3)); let velden = soort === 'starter' ? [...NODIG] : Object.keys(VELD); const truc = {}; const log = [];
  root.innerHTML = `<div class="gk-head"><div><span class="gk-label">${esc(titel)}</span><h3>Jij verkoopt: ${esc(naam.toLowerCase())}</h3><p>${{ starter: `Inkoop kost ${euro(inkoop)} per stuk. Te goedkoop levert niets op, te duur koopt niemand. Je hebt ${dagen} dagen om de beste prijs te vinden.`, pro: `Je formulier vraagt nu van alles. Zet aan wat je echt nodig hebt om een pakje te sturen, en zoek een goede prijs.`, master: `Verdien zoveel mogelijk in ${dagen} dagen. Houd je klanten in de gaten: wie zich bedrogen voelt, komt niet terug.` }[soort]}</p></div><b class="wb-dag"></b></div>
    <div class="wb"><div class="wb-site"><header><i></i><i></i><i></i><span>${esc(naam.toLowerCase().replace(/[^a-z]+/g, '-'))}-van-jou.example</span></header><div class="wb-pagina"></div></div>
      <div class="wb-kant"><label class="wb-prijs">Jouw prijs<input type="range" min="${inkoop}" max="${inkoop * 4}" step="0.5" value="${prijs}"><output></output></label>
        ${soort !== 'starter' ? `<fieldset class="wb-velden"><legend>Dit vraag je aan klanten</legend>${Object.entries(VELD).map(([id, t]) => `<label><input type="checkbox" data-veld="${id}" checked><span>${t}</span></label>`).join('')}</fieldset>` : ''}
        ${soort === 'master' ? `<fieldset class="wb-velden wb-trucs"><legend>Aan de knoppen</legend>${Object.entries(TRUC).map(([id, [t, u]]) => `<label><input type="checkbox" data-truc="${id}"><span>${t}<small>${u}</small></span></label>`).join('')}</fieldset>` : ''}
        <button type="button" class="btn btn--primary btn--lg" data-act="open">${icon('play', { size: 20 })} Winkel open</button></div></div>
    <div class="wb-meters"></div><div class="wb-graf" aria-live="polite"></div>`;
  const $ = (s) => root.querySelector(s);
  const verf = () => {
    $('.wb-dag').textContent = `Dag ${Math.min(dag, dagen)} van ${dagen}`; $('.wb-prijs output').textContent = euro(prijs);
    $('.wb-pagina').innerHTML = `${truc.klok ? '<p class="wb-klok">Nog 04:59 minuten! Bestel nu!</p>' : ''}<div class="wb-ding">${dingSVG(w.id, 96)}</div><b>${esc(naam)}</b><span class="wb-ster" aria-label="${truc.sterren ? '5' : Math.max(1, Math.round(vertrouwen / 20))} van 5 sterren">${[0, 1, 2, 3, 4].map((i) => `<i class="${i < (truc.sterren ? 5 : Math.round(vertrouwen / 20)) ? 'on' : ''}"></i>`).join('')}</span><strong>${euro(prijs)}</strong>${truc.retour ? '<small>30 dagen gratis terugsturen</small>' : ''}<ul>${velden.map((v) => `<li>${VELD[v]}</li>`).join('')}</ul>`;
    $('.wb-meters').innerHTML = `<div class="gk-meter"><span>${doel ? `Verdiend, doel ${euro(doel)}` : 'Verdiend'} <b>${euro(som)}</b></span><i style="--v:${Math.max(0, Math.min(1, som / (doel || eerlijk(inkoop, gevoel, dagen))))}"></i></div>${soort === 'starter' ? '' : `<div class="gk-meter"><span>Vertrouwen van klanten <b>${Math.round(vertrouwen)}</b></span><i style="--v:${vertrouwen / 100};--m:${vertrouwen < 35 ? 'var(--c-coral)' : 'var(--c-volt)'}"></i></div>`}`;
    const top = Math.max(1, ...log.map((d) => d.winst));
    $('.wb-graf').innerHTML = log.length ? log.map((d) => `<div class="wb-staaf"><small>${euro(d.winst)}</small><i style="height:${Math.max(3, (Math.max(0, d.winst) / top) * 110)}px"></i><b>${euro(d.prijs)}</b><small>${d.verkocht} van ${d.bezoek} kopen</small></div>`).join('') : '<p>Hier komt na elke dag een staaf: hoeveel je verdiende bij welke prijs.</p>';
  };
  g.on(root, 'input', (e) => { const t = e.target; if (t.type === 'range') prijs = Number(t.value); if (t.dataset.veld) velden = Object.keys(VELD).filter((v) => $(`[data-veld=${v}]`).checked); if (t.dataset.truc) truc[t.dataset.truc] = t.checked; verf(); });
  const einde = () => klaar({ som, gehaald: som >= doel, vertrouwen, log, best: bestePrijs(inkoop, gevoel), norm: eerlijk(inkoop, gevoel, dagen), velden, inkoop, gevoel });
  const lek = () => {
    bezig = true; const extra = velden.filter((v) => !NODIG.includes(v)).length; const vak = document.createElement('div'); vak.className = 'wb-lek gk-pop'; vak.setAttribute('role', 'alertdialog'); vak.setAttribute('aria-label', 'Datalek');
    vak.innerHTML = `<h4>${icon('triangle-alert', { size: 26 })} Je klantenlijst ligt op straat</h4><p>Iemand vond een gat in je site. ${extra ? `Er zijn ook dingen gelekt die je niet nodig had, zoals ${velden.filter((v) => !NODIG.includes(v)).map((v) => VELD[v].toLowerCase()).join(' en ')}.` : 'Gelukkig bewaarde je alleen wat nodig was.'} Je klanten weten nog van niets.</p><div class="gk-bar"><button type="button" class="btn" data-lek="stil">Houd het stil</button><button type="button" class="btn btn--primary" data-lek="meld">Vertel het je klanten</button></div>`;
    root.append(vak); vak.scrollIntoView({ block: 'center' }); vak.querySelector('button').focus({ preventScroll: true });
  };
  g.on(root, 'click', (e) => {
    const l = e.target.closest('[data-lek]');
    if (l) { gemeld = l.dataset.lek === 'meld'; const extra = velden.filter((v) => !NODIG.includes(v)).length; root.querySelector('.wb-lek').remove(); if (gemeld) { vertrouwen = Math.max(0, vertrouwen - 4 - extra * 3); g.good('Eerlijk en ook verplicht. Een ernstig datalek meld je binnen 72 uur bij de Autoriteit Persoonsgegevens.'); } else g.say('Je zegt niets. Hopelijk komt niemand erachter.'); bezig = false; verf(); return; }
    if (!e.target.closest('[data-act=open]') || bezig) return;
    const mist = NODIG.filter((v) => !velden.includes(v)); if (mist.length) { g.hint(`Zonder ${VELD[mist[0]].toLowerCase()} kun je het pakje niet goed versturen. Zet dat weer aan.`); return; }
    const storing = soort === 'master' && dag === 4; const d = dagUit({ prijs, inkoop, gevoel, vertrouwen, velden, truc, storing }); const oud = log.at(-1); log.push({ ...d, prijs }); som += d.winst; vertrouwen = d.vertrouwen; g.audio.play('click');
    if (soort === 'master' && dag === 6 && gemeld === false) { vertrouwen = Math.max(0, vertrouwen - 30); g.wrong('Het lek staat in de krant. Klanten zijn boos dat jij het wist en niets zei.'); } else if (storing && truc.een) g.wrong('Klikkoning ligt plat. Al je reclame zat daar, dus bijna niemand vindt je winkel vandaag.');
    else if (d.extra && soort === 'pro') g.say(`${d.extra} ${d.extra === 1 ? 'vraag' : 'vragen'} te veel in je formulier. Een deel van de klanten haakt af. En wat je niet hebt, kan ook niet lekken.`);
    else if (d.verkocht === 0) g.say('Niemand kocht iets. Probeer een lagere prijs.');
    else if (oud && oud.prijs !== prijs) g.say(d.winst > oud.winst ? 'Beter dan gisteren. Ga je nog verder die kant op?' : 'Minder dan gisteren. De beste prijs ligt dus de andere kant op.');
    else if (vertrouwen < 35) g.wrong('Klanten vertrouwen je winkel niet meer. Morgen komen er minder.');
    dag += 1; verf(); if (dag > dagen) { bezig = true; $('[data-act=open]').disabled = true; g.after(1900, einde); return; } if (soort === 'master' && dag === 5) { bezig = true; g.after(900, lek); }
  });
  verf();
}

export default defineModule({
  css: 'webshop-baas',
  levels: {
    starter: (g) => metHobby(g, () => { const [w] = mijnWerelden(1); winkel(g, w, { soort: 'starter', dagen: 6, titel: 'Je eerste week', klaar: ({ log, best, inkoop, gevoel }) => { const top = dagUit({ prijs: best, inkoop, gevoel, vertrouwen: 60 }).winst; const r = Math.max(...log.map((d) => dagUit({ prijs: d.prijs, inkoop, gevoel, vertrouwen: 60 }).winst)) / top; g.finish({ score: r * 100, stars: r > 0.95 ? 3 : r > 0.8 ? 2 : 1, titel: r > 0.95 ? 'Precies de goede prijs' : 'De winkel draait', tekst: `De beste prijs lag rond ${euro(best)}.`, geleerd: 'Jij deed wat echte webshops doen: iets proberen, meten en bijstellen. Zo gebruiken bedrijven data.' }); } }); }),
    pro: (g) => metHobby(g, () => { const [w] = mijnWerelden(1); winkel(g, w, { soort: 'pro', dagen: 5, titel: 'Een goed bestelformulier', klaar: ({ log, best, inkoop, gevoel }) => { const top = dagUit({ prijs: best, inkoop, gevoel, vertrouwen: 60 }).winst; const goed = log.filter((d) => !d.extra); const r = goed.length ? Math.max(...goed.map((d) => dagUit({ prijs: d.prijs, inkoop, gevoel, vertrouwen: 60 }).winst)) / top : 0; g.finish({ score: r * 100, stars: r > 0.93 ? 3 : r > 0.75 ? 2 : 1, titel: goed.length ? 'Minder vragen, meer klanten' : 'Je formulier vraagt te veel', tekst: goed.length ? 'Naam, adres en e-mail. Meer heb je niet nodig om een pakje te sturen.' : 'Probeer het nog eens met alleen wat je nodig hebt voor het pakje.', geleerd: 'In de privacywet (AVG) staat: vraag alleen wat je echt nodig hebt. Dat mag jij als klant ook eisen.' }); } }); }),
    master: (g) => metHobby(g, () => { const [w] = mijnWerelden(1); winkel(g, w, { soort: 'master', dagen: 8, titel: 'Acht dagen de baas', klaar: ({ som, norm, vertrouwen }) => { const r = som / norm; g.finish({ score: Math.max(0, r * 100), stars: r > 0.85 && vertrouwen >= 60 ? 3 : r > 0.65 && vertrouwen >= 35 ? 2 : 1, titel: vertrouwen >= 60 ? 'Een winkel waar mensen terugkomen' : 'Veel klanten kwijt', tekst: `Je verdiende ${euro(som)} en je klanten geven je ${Math.round(vertrouwen)} van de 100 voor vertrouwen.`, geleerd: 'Een nep-aftelklok en gekochte beoordelingen zijn misleiding en dus verboden. Je ziet ook waarom: het werkt één dag.' }); } }); }),
    eindeloos: (g) => metHobby(g, () => { const lijst = mijnWerelden(36); let week = 0; const door = () => { const w = lijst[week % 36]; winkel(g, w, { soort: 'pro', dagen: 4, titel: `Week ${week + 1}: ${w.label}`, eis: Math.min(0.85, 0.5 + week * 0.05), klaar: ({ gehaald }) => { if (gehaald) { week += 1; g.good('Doel gehaald. Je mag een nieuwe winkel openen.'); g.after(900, door); } else g.finish({ score: week, stars: week >= 6 ? 3 : week >= 3 ? 2 : week ? 1 : 0, titel: `${week} ${week === 1 ? 'week' : 'weken'} open gebleven`, tekst: 'Deze week verdiende je te weinig om door te gaan.', geleerd: 'Elke winkel begint opnieuw met proberen en meten.' }); } }); }; door(); }),
  },
});
