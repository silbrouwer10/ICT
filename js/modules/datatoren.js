// De Datatoren: elke etage een andere ICT-puzzel, en elke etage is lastiger. Alle puzzels worden gemaakt
// terwijl je klimt, dus de toren is nooit twee keer hetzelfde. Gemaakt voor wie meer uitdaging wil.
//
// Starter 8 etages, Pro 10, Master 12. Eindeloos: drie levens, en elke 5 etages een vast punt waar je
// volgende keer verder kunt. Vanaf etage 30 loopt er een klok mee.
//
// Leerdoelen: 21A-1 (hoe werkt een computer), 22A-6 (computationeel denken), 22B-3 en 22B-4 (logica, testen), 21C-2 (data).

import { defineModule, loadCss, starsFor } from '../core/game-kit.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';
import { PUZZELS, PUZZELSOORTEN, maakPuzzel, toonPuzzel, dobbel } from '../core/puzzels.js';

const HOOGTE = { starter: [8, 1, 3], pro: [10, 4, 6], master: [12, 7, 10] };

/** Welke puzzel hoort bij deze etage? Nooit twee keer achter elkaar dezelfde soort. */
export function etage(nr, niveau, r, vorige) {
  const soort = r.kies(PUZZELSOORTEN.filter((s) => !vorige.slice(-4).includes(s)));
  const [n, van, tot] = HOOGTE[niveau] || []; const zwaar = n ? van + Math.floor(((tot - van + 1) * (nr - 1)) / n) : 1 + Math.floor((nr - 1) / 3);
  return maakPuzzel(soort, zwaar, r);
}

const toren = (nr, top, einde) => {
  const van = Math.max(1, Math.min(nr - 3, top - 9)); const rij = Array.from({ length: Math.min(10, top) }, (_, i) => van + i).reverse();
  return `<div class="dt-toren" role="img" aria-label="Etage ${nr}${einde ? ` van ${einde}` : ''}"><span class="dt-dak"></span>${rij.map((e) => `<div class="${e < nr ? 'is-af' : e === nr ? 'is-nu' : ''} ${!einde && e % 5 === 0 ? 'is-punt' : ''}"><b>${e}</b><i></i><i></i><i></i></div>`).join('')}</div>`;
};

function klim(g) {
  loadCss('puzzels');
  const eind = HOOGTE[g.level]?.[0]; const r = dobbel(Math.floor(Math.random() * 2 ** 31)); const soorten = []; let nr = 1; let fout = 0; let levens = 3; let klok = null; let begin = 1;
  const punt = Math.floor(g.store.get('punt', 0) / 5) * 5;
  const klaar = () => {
    if (eind) { g.finish({ score: Math.max(0, 100 - fout * 6), stars: starsFor(fout, 5), titel: `Alle ${eind} etages gehaald`, tekst: fout ? `Onderweg ging er ${fout} keer iets mis. Elke fout vertelde je waar je moest kijken.` : 'Zonder een enkele fout naar boven.', geleerd: PUZZELS[soorten.at(-1)].leer }); return; }
    g.finish({ score: nr - 1, stars: Math.min(3, Math.floor((nr - 1) / 10)), titel: `Etage ${nr - 1} gehaald`, tekst: nr > 5 ? `Volgende keer kun je starten vanaf etage ${Math.floor((nr - 1) / 5) * 5 + 1}. Bij 10, 20 en 30 etages krijg je een ster.` : 'Bij etage 5 komt je eerste vaste punt. Dan hoef je niet meer vanaf de grond te beginnen.', geleerd: PUZZELS[soorten.at(-1)].leer });
  };
  const speel = () => {
    klok?.(); const p = etage(nr, g.level, r, soorten); const info = PUZZELS[p.soort]; const nieuw = !soorten.includes(p.soort); soorten.push(p.soort); let af = false; let tijd = !eind && nr >= 30 ? Math.max(25, 90 - (nr - 30) * 2) : 0;
    g.root.innerHTML = `<div class="dt">${toren(nr, eind || Math.max(10, nr + 5), eind)}<div class="dt-kamer"><div class="gk-head"><span class="dt-soort">${icon(info.icoon, { size: 20 })} ${esc(info.naam)}</span><span class="gk-label" data-stand></span></div>${nieuw ? `<p class="dt-leer">${esc(info.leer)}</p>` : ''}<div data-puzzel></div><div class="gk-bar"><button type="button" class="btn" data-act="tip">${icon('sparkles', { size: 18 })} Tip</button></div></div></div>`;
    const stand = () => { g.root.querySelector('[data-stand]').textContent = `Etage ${nr}${eind ? ` van ${eind}` : ` · ${levens} ${levens === 1 ? 'leven' : 'levens'}`}${tijd ? ` · ${tijd} seconden` : ''}`; };
    const mis = (t) => { fout += 1; if (!eind) levens -= 1; stand(); g.wrong(t); if (!eind && levens <= 0 && !af) { af = true; klok?.(); g.after(1800, klaar); } };
    const tik = () => { klok = g.after(1000, () => { if (af) return; tijd -= 1; if (tijd <= 0) { mis('De tijd is om. Deze puzzel mag je overslaan.'); if (!af) { af = true; g.after(1200, () => { soorten.pop(); speel(); }); } return; } stand(); tik(); }); }; if (tijd) tik();
    stand();
    toonPuzzel(g.root.querySelector('[data-puzzel]'), p, {
      on: (...a) => g.on(...a), klik: () => g.audio.play('click'), fout: (t) => { if (!af) mis(t); },
      goed: (extra) => {
        if (af) return; af = true; klok?.(); if (!eind && nr % 5 === 0) { g.store.set('punt', Math.max(g.store.get('punt', 0), nr)); levens = Math.min(3, levens + 1); }
        g.good(extra || (!eind && nr % 5 === 0 ? `Etage ${nr}: vast punt bereikt, en je krijgt een leven terug.` : ''), g.root.querySelector('.is-nu')); nr += 1;
        g.after(extra ? 2200 : 900, () => { if (eind && nr > eind) klaar(); else speel(); });
      },
    });
    g.on(g.root.querySelector('[data-act=tip]'), 'click', () => g.hint(info.tip(p)));
  };
  if (!eind && punt >= 5) {
    g.root.innerHTML = `<div class="gk-done"><h3>Waar wil je beginnen?</h3><p>Je haalde al etage ${punt}.</p><div class="gk-bar"><button type="button" class="btn btn--primary btn--lg" data-van="${punt + 1}">Verder vanaf etage ${punt + 1}</button><button type="button" class="btn btn--lg" data-van="1">Vanaf de grond</button></div></div>`;
    g.root.querySelectorAll('[data-van]').forEach((b) => g.on(b, 'click', () => { begin = Number(b.dataset.van); nr = begin; speel(); }));
  } else speel();
}

export default defineModule({ css: 'datatoren', levels: { starter: klim, pro: klim, master: klim, eindeloos: klim } });
