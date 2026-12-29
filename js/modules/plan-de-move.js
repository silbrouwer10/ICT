// Plan de Move: maak van iets wat je zelf doet een stroomschema dat een ander kan volgen.
//
// Starter    Zet de stappen van jouw hobby in de goede volgorde.
// Pro        Er komt een keuze bij: wat gebeurt er bij ja en wat bij nee?
// Master     Zet ook de keuze en de herhaling zelf neer. Er ligt een blok bij dat er niet hoort.
// Eindeloos  Steeds een andere hobby. Drie levens.
//
// Leerdoelen: 22B-1, 22B-2, 22B-3, 22A-6. De inhoud per hobby staat in js/data/werelden.js.

import { calm, defineModule, dots, shuffle, starsFor } from '../core/game-kit.js';
import { dingSVG, metHobby, mijnWerelden, WERELDEN } from '../core/voorkeur.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';

/** Alle vakken van een schema, van boven naar beneden. vorm: stap | keuze */
export function vakken(w, soort) {
  const p = w.plan; const stap = (id, t, rol) => ({ id, t, vorm: 'stap', rol });
  const uit = p.voor.map((t, i) => stap(`v${i}`, t, `stap ${i + 1}`));
  if (soort !== 'starter') uit.push({ id: 'vraag', t: p.vraag, vorm: 'keuze', vast: soort === 'pro', rol: 'de keuze' }, stap('ja', p.ja, 'wat je doet bij ja'), stap('nee', p.nee, 'wat je doet bij nee'));
  uit.push(stap('na', p.na, 'de laatste stap'));
  if (soort === 'master') uit.push({ id: 'tot', t: `Herhaal tot ${p.tot}`, vorm: 'keuze', rol: 'de herhaling' });
  return uit;
}

function ronde(g, w, soort, { kop, stip, klaar, mis }) {
  const vak = vakken(w, soort); const vreemd = soort === 'master' ? WERELDEN.find((x) => x.groep !== w.groep && !vak.some((v) => v.t === x.plan.na)) : null;
  const blokken = shuffle([...vak.filter((v) => !v.vast), ...(vreemd ? [{ id: 'vreemd', t: vreemd.plan.voor[1], vorm: 'stap' }] : [])]);
  const op = new Map(vak.filter((v) => v.vast).map((v) => [v.id, v.id])); const goed = new Set(op.keys()); let hand = null; let bezig = false;
  const root = g.vlak();
  root.innerHTML = `<div class="gk-head"><div><span class="gk-label">${esc(kop)}</span><h3>${esc(w.plan.t)}</h3><p>Zet de blokken zo neer dat iemand die nog nooit van ${esc(w.label.toLowerCase())} heeft gehoord het kan nadoen. Sleep een blok, of tik eerst een blok en dan een vak.</p></div><div>${stip}</div></div>
    <div class="pm"><div class="pm-schema" aria-label="Stroomschema"></div><div class="pm-kant"><div class="pm-ding">${dingSVG(w.id, 92)}</div><div class="pm-blokken" role="group" aria-label="Blokken"></div>
    <button type="button" class="btn btn--primary btn--lg" data-act="test">${icon('play', { size: 20 })} Test je plan</button></div></div>`;
  const $ = (s) => root.querySelector(s); const schema = $('.pm-schema'); const naam = (id) => blokken.find((b) => b.id === id)?.t ?? vak.find((v) => v.id === id)?.t;
  const slot = (v) => { const zit = op.get(v.id); return `<button type="button" class="pm-vak pm-vak--${v.vorm} ${zit ? 'is-vol' : ''} ${goed.has(v.id) ? 'is-goed' : ''}" data-vak="${v.id}" aria-label="Vak voor ${v.rol}${zit ? `: ${esc(naam(zit))}` : ', leeg'}"><span>${zit ? esc(naam(zit)) : v.vorm === 'keuze' ? 'keuze' : ''}</span></button>`; };
  const pijl = '<i class="pm-pijl" aria-hidden="true"></i>'; const van = (id) => vak.find((v) => v.id === id);
  const teken = () => {
    schema.innerHTML = `<b class="pm-rond">Start</b>${pijl}${[0, 1, 2].map((i) => slot(van(`v${i}`)) + pijl).join('')}${van('vraag') ? `${slot(van('vraag'))}<div class="pm-tak"><div><em>ja</em>${slot(van('ja'))}</div><div><em>nee</em>${slot(van('nee'))}</div></div>${pijl}` : ''}${slot(van('na'))}${pijl}${van('tot') ? `${slot(van('tot'))}<small class="pm-terug">${icon('rotate-ccw', { size: 16 })} nog niet? Terug naar stap 1</small>${pijl}` : ''}<b class="pm-rond">Klaar</b>`;
    const in_ = new Set(op.values()); $('.pm-blokken').innerHTML = blokken.filter((b) => !in_.has(b.id)).map((b) => `<button type="button" class="pm-blok pm-blok--${b.vorm}" draggable="true" data-blok="${b.id}" aria-pressed="${hand === b.id}">${esc(b.t)}</button>`).join('') || '<p class="pm-leeg">Alles ligt op zijn plek. Test het maar.</p>';
  };
  const leg = (blok, id) => {
    const v = van(id); if (bezig || !v || goed.has(id)) return; const b = blokken.find((x) => x.id === blok); if (!b) return;
    if (b.vorm !== v.vorm) { g.hint(v.vorm === 'keuze' ? 'Een ruit is voor een keuze of een herhaling. Dit blok is een gewone stap.' : 'Dit vak is voor een stap: iets wat je doet. Een keuze hoort in een ruit.'); return; }
    for (const [k, x] of op) if (x === blok) op.delete(k);
    op.set(id, blok); hand = null; g.audio.play('click'); teken();
  };
  g.on(root, 'click', (e) => {
    if (bezig) return; const b = e.target.closest('[data-blok]'); const v = e.target.closest('[data-vak]');
    if (b) { hand = hand === b.dataset.blok ? null : b.dataset.blok; teken(); $(`[data-blok="${b.dataset.blok}"]`)?.focus(); } else if (v) { if (hand) leg(hand, v.dataset.vak); else if (op.has(v.dataset.vak) && !goed.has(v.dataset.vak)) { op.delete(v.dataset.vak); teken(); } } else if (e.target.closest('[data-act=test]')) test();
  });
  g.on(root, 'dragstart', (e) => { const b = e.target.closest?.('[data-blok]'); if (b) { hand = b.dataset.blok; e.dataTransfer.setData('text/plain', hand); } });
  g.on(root, 'dragover', (e) => { if (e.target.closest('[data-vak]')) e.preventDefault(); });
  g.on(root, 'drop', (e) => { const v = e.target.closest('[data-vak]'); if (!v) return; e.preventDefault(); if (hand) leg(hand, v.dataset.vak); });

  function test() {
    if (vak.some((v) => !op.has(v.id))) { g.hint('Er is nog een leeg vak. Een computer stopt daar, want hij weet niet wat hij moet doen.'); return; }
    bezig = true; const rij = [...vak]; const loop = () => {
      const v = rij.shift();
      if (!v) { g.good(`Dit plan werkt. Iemand anders kan nu ${w.doe} zonder jou erbij.`, schema); g.after(1300, klaar); return; }
      const el = $(`[data-vak="${v.id}"]`); el.classList.add('is-nu'); el.scrollIntoView({ block: 'nearest' });
      g.after(calm() ? 60 : 330, () => {
        el.classList.remove('is-nu');
        if (op.get(v.id) === v.id) { goed.add(v.id); el.classList.add('is-goed'); g.audio.play('click'); loop(); return; }
        const ligt = op.get(v.id); el.classList.add('is-fout', 'gk-shake'); bezig = false;
        g.wrong(ligt === 'vreemd' ? `"${naam(ligt)}" hoort niet bij ${w.label.toLowerCase()}. Eén blok hou je over.` : v.id === 'ja' || v.id === 'nee' ? `Het gaat mis bij "${v.id}". De vraag is: "${w.plan.vraag}" Past "${naam(ligt)}" daarbij?` : v.vorm === 'keuze' ? 'Kijk goed naar deze ruit. Kies je hier één keer, of ga je hier terug naar het begin?' : `Hier loopt het vast. Kan "${naam(ligt)}" al, of moet er eerst iets anders gebeuren?`);
        g.after(700, () => { for (const [k] of [...op]) if (!goed.has(k)) op.delete(k); teken(); mis(); });
      });
    }; loop();
  }
  teken();
}

function reeks(soort) {
  return (g) => metHobby(g, () => {
    const lijst = mijnWerelden(3); let i = 0; let fouten = 0;
    const volgende = () => {
      if (i === lijst.length) { g.finish({ score: 100 - fouten * 10, stars: starsFor(fouten), titel: 'Drie plannen die werken', tekst: fouten ? `Je plan liep ${fouten} keer vast. Testen en bijstellen hoort erbij.` : 'Alles in één keer goed.', geleerd: { starter: 'Een algoritme is een stappenplan in de goede volgorde. Voetballers en koks maken ze ook.', pro: 'Een ruit is een keuze. Zo weet een programma wat het moet doen als het anders loopt.', master: 'Stap, keuze en herhaling. Met die drie kun je elk programma tekenen.' }[soort] }); return; }
      ronde(g, lijst[i], soort, { kop: `${lijst[i].label}, plan ${i + 1} van 3`, stip: dots(3, i), klaar: () => { i += 1; volgende(); }, mis: () => { fouten += 1; } });
    }; volgende();
  });
}

export default defineModule({
  css: 'plan-de-move',
  levels: {
    starter: reeks('starter'), pro: reeks('pro'), master: reeks('master'),
    eindeloos: (g) => metHobby(g, () => {
      const lijst = mijnWerelden(WERELDEN.length); let i = 0; let levens = 3;
      const volgende = () => ronde(g, lijst[i % lijst.length], i < 2 ? 'starter' : i < 5 ? 'pro' : 'master', { kop: `${lijst[i % lijst.length].label}, plan ${i + 1}`, stip: `<b class="pm-levens">Nog ${levens} ${levens === 1 ? 'leven' : 'levens'}</b>`, klaar: () => { i += 1; volgende(); }, mis: () => { levens -= 1; const l = g.root.querySelector('.pm-levens'); if (l) l.textContent = `Nog ${levens} ${levens === 1 ? 'leven' : 'levens'}`; if (levens <= 0) g.finish({ score: i, stars: i >= 8 ? 3 : i >= 4 ? 2 : i ? 1 : 0, titel: `${i} ${i === 1 ? 'plan' : 'plannen'} gemaakt`, tekst: 'Je levens zijn op. Volgende keer een andere hobby.', geleerd: 'Hoe beter je iets kent, hoe meer stappen je vergeet te noemen. Een computer kent niets, dus die heeft ze allemaal nodig.' }); } });
      volgende();
    }),
  },
});
