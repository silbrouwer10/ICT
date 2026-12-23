// Opmaak Atelier: maak een saai document af met opmaak, zoals in Word.
//
// Starter    Maak het voorbeeld na met het lint: koppen, vet, lijstjes en uitlijnen.
// Pro        Langere documenten, en je hebt een beperkt aantal klikken. Meer regels tegelijk kiezen helpt.
// Master     Red het rommeldocument: nepkoppen, lege regels en getypte streepjes. De inhoudsopgave kijkt mee.
// Eindeloos  Steeds een nieuw voorbeeld om na te maken.
//
// Leerdoelen: 21A-3 (tekstverwerker), 22A-2 (product om te informeren).

import { defineModule, dots, pick, shuffle } from '../core/game-kit.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';

const std = (t, extra = {}) => ({ t, stijl: 'std', b: false, i: false, lijst: '', lijn: 'l', ...extra });
const kaal = (d) => d.map((r) => std(r.t));
const KEYS = ['stijl', 'lijst', 'lijn', 'b', 'i'];

// ---------- documenten (het voorbeeld is de oplossing)
const DOCS = {
  starter: [
    { naam: 'toernooi.docx', regels: [
      std('Zaalvoetbaltoernooi', { stijl: 'k1', lijn: 'c' }), std('Vrijdag spelen alle brugklassen tegen elkaar in de sporthal.'),
      std('Wat neem je mee?', { stijl: 'k2' }), std('Zaalschoenen', { lijst: 'bul' }), std('Een flesje water', { lijst: 'bul' }), std('Je teamshirt', { lijst: 'bul' })] },
    { naam: 'pannenkoeken.docx', regels: [
      std('Pannenkoeken bakken', { stijl: 'k1' }), std('Genoeg voor vier personen.', { i: true }),
      std('Zo doe je het', { stijl: 'k2' }), std('Klop bloem, melk en eieren door elkaar.', { lijst: 'num' }), std('Verhit een beetje boter in de pan.', { lijst: 'num' }), std('Bak elke kant twee minuten.', { lijst: 'num' }),
      std('Let op: de pan is heet.', { b: true })] },
    { naam: 'stalregels.docx', regels: [
      std('Regels op de manege', { stijl: 'k1' }), std('Paarden schrikken snel. Daarom zijn er regels.'),
      std('In de stal', { stijl: 'k2' }), std('Loop rustig', { lijst: 'bul' }), std('Doe de deur altijd dicht', { lijst: 'bul' }),
      std('Buiten', { stijl: 'k2' }), std('Draag altijd een cap.', { b: true })] },
  ],
  pro: [
    { naam: 'dansvoorstelling.docx', regels: [
      std('Dansvoorstelling: Nacht', { stijl: 'k1', lijn: 'c' }), std('Door klas 1 en 2', { lijn: 'c', i: true }),
      std('Programma', { stijl: 'k2' }), std('Opening', { lijst: 'num' }), std('Streetdance', { lijst: 'num' }), std('Moderne dans', { lijst: 'num' }), std('Slot met iedereen', { lijst: 'num' }),
      std('Kaartjes', { stijl: 'k2' }), std('Een kaartje kost drie euro.'), std('Kom op tijd, vol is vol.', { b: true })] },
    { naam: 'verslag-netwerken.docx', regels: [
      std('Verslag: hoe werkt internet?', { stijl: 'k1' }), std('Inleiding', { stijl: 'k2' }), std('In dit verslag leg ik uit hoe een bericht over het internet reist.'),
      std('Apparaten', { stijl: 'k2' }), std('Router', { lijst: 'bul' }), std('Switch', { lijst: 'bul' }), std('Modem', { lijst: 'bul' }),
      std('Conclusie', { stijl: 'k2' }), std('Zonder deze apparaten komt er geen pakketje aan.', { b: true }), std('Bron: werkboek internet en veiligheid', { i: true, lijn: 'r' })] },
    { naam: 'gameclub.docx', regels: [
      std('Gameclub op school', { stijl: 'k1', lijn: 'c' }), std('Elke dinsdag na het zesde uur', { lijn: 'c', b: true }),
      std('Wat gaan we doen?', { stijl: 'k2' }), std('Samen spelen', { lijst: 'bul' }), std('Zelf een game maken', { lijst: 'bul' }), std('Een toernooi organiseren', { lijst: 'bul' }),
      std('Hoe geef je je op?', { stijl: 'k2' }), std('Loop naar lokaal 12.', { lijst: 'num' }), std('Schrijf je op de lijst.', { lijst: 'num' }), std('Tot dinsdag!', { lijn: 'r', i: true })] },
  ],
};

const THEMA = [
  ['Schoolkamp', 'Inpakken', ['Slaapzak', 'Zaklamp', 'Regenjas', 'Tandenborstel'], 'Vergeet je lunch niet.'],
  ['Muziekavond', 'Bands', ['De Stroomstoring', 'Bas en de Bassen', 'Nachtlicht'], 'Neem oordoppen mee.'],
  ['Mijn huisdier', 'Verzorging', ['Vers water', 'Elke dag voer', 'Hok schoonmaken'], 'Een dier is geen speelgoed.'],
  ['Skateclinic', 'Tricks', ['Tic tac', 'Manual', 'Ollie'], 'Draag altijd een helm.'],
  ['Kledingruil', 'Regels', ['Alles is gewassen', 'Geen gaten', 'Eén tas per persoon'], 'Wat overblijft gaat naar de kringloop.'],
];
function maakDoc(ronde) {
  const [titel, kop, items, slot] = pick(THEMA);
  const lijst = pick(['bul', 'num']);
  const r = [std(titel, { stijl: 'k1', lijn: pick(['l', 'c']) }), std(kop, { stijl: 'k2' }), ...items.slice(0, Math.min(items.length, 2 + ronde)).map((t) => std(t, { lijst }))];
  r.push(std(slot, { b: Math.random() < 0.6, i: Math.random() < 0.4, lijn: pick(['l', 'c', 'r']) }));
  return { naam: `${titel.toLowerCase().replace(/ /g, '-')}.docx`, regels: r };
}

const NAAM = { k1: 'Kop 1', k2: 'Kop 2', std: 'Standaard', bul: 'een opsomming', num: 'een genummerde lijst', '': 'geen lijst', l: 'links', c: 'in het midden', r: 'rechts' };
/** Wat is er nog niet goed aan deze regel? Eén tip tegelijk, met de reden erbij. */
function tip(regel, doel) {
  const q = `"${regel.t.length > 26 ? `${regel.t.slice(0, 24)}…` : regel.t}"`;
  if (regel.stijl !== doel.stijl) {
    if (doel.stijl === 'std') return `${q} is gewone tekst. Te veel koppen maken een document juist onduidelijk.`;
    return `${q} is een kop. Kies de stijl ${NAAM[doel.stijl]}. Dan weet Word dat ook, bijvoorbeeld voor een inhoudsopgave.`;
  }
  if (regel.lijst !== doel.lijst) {
    if (doel.lijst === 'num') return `${q} is een stap in een volgorde. Dan gebruik je nummers.`;
    if (doel.lijst === 'bul') return `${q} hoort bij een rijtje zonder vaste volgorde. Dan gebruik je bolletjes.`;
    return `${q} hoort niet bij een lijst. Klik nog een keer op de lijstknop om die uit te zetten.`;
  }
  if (regel.lijn !== doel.lijn) return `Kijk naar de plek van ${q}. In het voorbeeld staat die ${NAAM[doel.lijn]}.`;
  if (regel.b !== doel.b) return doel.b ? `${q} moet opvallen. Maak die regel vet.` : `${q} hoeft niet vet. Als alles vet is, valt niets meer op.`;
  return doel.i ? `${q} staat in het voorbeeld schuin. Dat heet cursief.` : `${q} staat in het voorbeeld niet schuin.`;
}
const gelijk = (a, b) => KEYS.every((k) => a[k] === b[k]);

// ---------- tekenen
function regelHTML(r, i, nr, { kies = false, gekozen = false } = {}) {
  const c = `oa-r oa-r--${r.stijl} oa-l--${r.lijn} ${r.b ? 'is-b' : ''} ${r.i ? 'is-i' : ''} ${r.lijst ? 'is-lijst' : ''}`;
  const merk = r.lijst === 'num' ? `<i class="oa-m">${nr}.</i>` : r.lijst === 'bul' ? '<i class="oa-m">•</i>' : '';
  const inner = `${merk}<span>${esc(r.t) || '&nbsp;'}</span>`;
  return kies ? `<button type="button" class="${c}" data-r="${i}" aria-pressed="${gekozen}">${inner}</button>` : `<div class="${c}">${inner}</div>`;
}
function docHTML(regels, opt) {
  let n = 0;
  return regels.map((r, i) => { n = r.lijst === 'num' ? n + 1 : 0; return regelHTML(r, i, n, opt && { kies: true, gekozen: opt.has(i) }); }).join('');
}
const LINT = [
  ['Stijlen', [['stijl', 'std', 'Standaard', 'pilcrow'], ['stijl', 'k1', 'Kop 1', 'heading-1'], ['stijl', 'k2', 'Kop 2', 'heading-2']]],
  ['Lettertype', [['b', true, 'Vet', 'bold'], ['i', true, 'Cursief', 'italic']]],
  ['Alinea', [['lijst', 'bul', 'Opsomming', 'list'], ['lijst', 'num', 'Nummering', 'list-ordered'], ['lijn', 'l', 'Links', 'text-align-start'], ['lijn', 'c', 'Midden', 'text-align-center'], ['lijn', 'r', 'Rechts', 'text-align-end']]],
];
const lintHTML = (extra = '') => `<div class="oa-lint" role="toolbar" aria-label="Opmaak">${LINT.map(([g, kn]) => `
  <div class="oa-groep"><div>${kn.map(([k, v, t, ic]) => `<button type="button" data-k="${k}" data-v="${v}" title="${t}" ${k === 'stijl' ? 'class="breed"' : ''}>${icon(ic, { size: 20, label: k === 'stijl' ? '' : t })}${k === 'stijl' ? `<span>${t}</span>` : ''}</button>`).join('')}</div><small>${g}</small></div>`).join('')}${extra}</div>`;

/** Kiezen en opmaken van regels: gedeeld door alle niveaus. */
function editor(g, regels, { veranderd }) {
  const sel = new Set();
  const doc = g.root.querySelector('.oa-doc--mijn');
  const paint = () => {
    const f = document.activeElement?.dataset?.r;
    doc.innerHTML = docHTML(regels, sel);
    if (f !== undefined) doc.querySelector(`[data-r="${f}"]`)?.focus({ preventScroll: true });
    g.root.querySelectorAll('.oa-lint [data-k]').forEach((b) => {
      const v = b.dataset.v === 'true' ? true : b.dataset.v;
      b.setAttribute('aria-pressed', String(sel.size > 0 && [...sel].every((i) => regels[i]?.[b.dataset.k] === v)));
    });
  };
  g.on(doc, 'click', (e) => {
    const b = e.target.closest('[data-r]'); if (!b) return;
    const i = Number(b.dataset.r);
    // Shift: hele reeks erbij, net als in Word. Anders: aan of uit.
    if (e.shiftKey && sel.size) { const van = [...sel].pop(); for (let k = Math.min(van, i); k <= Math.max(van, i); k++) sel.add(k); } else if (sel.has(i)) sel.delete(i); else sel.add(i);
    g.audio.play('click'); paint();
  });
  g.root.querySelectorAll('.oa-lint [data-k]').forEach((b) => g.on(b, 'click', () => {
    if (!sel.size) { g.hint('Klik eerst op een of meer regels in jouw document. Daarna kies je de opmaak.'); return; }
    const k = b.dataset.k; const v = b.dataset.v === 'true' ? true : b.dataset.v;
    const aan = [...sel].every((i) => regels[i][k] === v);
    const nieuw = k === 'b' || k === 'i' ? !aan : k === 'lijst' && aan ? '' : v;
    sel.forEach((i) => { regels[i] = { ...regels[i], [k]: nieuw }; });
    g.audio.play('click'); veranderd?.('opmaak'); sel.clear(); paint();
  }));
  paint();
  return { sel, paint };
}

// ---------- namaken
function namaken(g, { docs, metLimiet = false, eindeloos = false }) {
  let ronde = 0; let fouten = 0; let gehaald = 0; let levens = 3;
  const volgende = () => {
    if (!eindeloos && ronde >= docs.length) {
      const stars = fouten <= 1 ? 3 : fouten <= 4 ? 2 : 1;
      g.finish({ score: 100 - fouten * 5, stars, titel: 'Jouw documenten zien er strak uit', tekst: fouten <= 1 ? 'Je zag meteen welke opmaak waar hoort.' : `Je had ${fouten} keer een extra check nodig. Kijk eerst goed naar het voorbeeld voor je klikt.`, geleerd: 'Koppen maak je met een stijl, niet met grote letters. Dan kan Word je helpen met een inhoudsopgave.' });
      return;
    }
    const d = eindeloos ? maakDoc(Math.min(ronde, 3)) : docs[ronde];
    const regels = kaal(d.regels);
    // Minimaal aantal acties: per opmaaksoort alle regels tegelijk kiezen. Plus ruimte om te oefenen.
    const min = new Set(d.regels.flatMap((r) => KEYS.filter((k) => r[k] !== std('')[k]).map((k) => `${k}:${r[k]}`))).size;
    let acties = metLimiet ? min + 2 : Infinity;
    g.root.innerHTML = `
      <div class="gk-head"><div><h3>Maak het voorbeeld na</h3><p>Klik regels aan in jouw document en kies de opmaak in het lint. Je kunt meer regels tegelijk kiezen.</p></div>
        ${eindeloos ? `<span class="gk-label">Gemaakt: ${gehaald} · Kansen: ${levens}</span>` : dots(docs.length, ronde)}</div>
      ${lintHTML(metLimiet ? '<div class="oa-acties"><b data-acties></b><small>acties over</small></div>' : '')}
      <div class="oa-vellen">
        <figure><figcaption class="gk-label">Voorbeeld</figcaption><div class="oa-doc oa-doc--doel">${docHTML(d.regels)}</div></figure>
        <figure><figcaption class="gk-label">Jouw document · ${esc(d.naam)}</figcaption><div class="oa-doc oa-doc--mijn"></div></figure>
      </div>
      <div class="gk-bar"><button type="button" class="btn btn--primary" data-act="check">${icon('check', { size: 18 })} Klaar</button>
        <button type="button" class="btn" data-act="reset">${icon('undo-2', { size: 18 })} Opnieuw beginnen</button></div>`;
    const teller = g.root.querySelector('[data-acties]');
    const toonActies = () => { if (teller) teller.textContent = acties; };
    const ed = editor(g, regels, { veranderd() { if (!metLimiet) return; acties -= 1; toonActies(); if (acties < 0) { opnieuw('Je acties zijn op. Kies de volgende keer alle regels met dezelfde opmaak tegelijk, dan telt het als één actie.'); } } });
    const opnieuw = (waarom) => {
      regels.splice(0, regels.length, ...kaal(d.regels)); acties = min + 2; ed.sel.clear(); toonActies();
      if (waarom) { fouten += 1; g.wrong(waarom); }
      ed.paint();
    };
    toonActies();
    g.on(g.root.querySelector('[data-act="reset"]'), 'click', () => opnieuw());
    let klaar = false;
    g.on(g.root.querySelector('[data-act="check"]'), 'click', () => {
      if (klaar) return;
      const mis = regels.findIndex((r, i) => !gelijk(r, d.regels[i]));
      if (mis >= 0) {
        fouten += 1; levens -= 1;
        g.wrong(tip(regels[mis], d.regels[mis]));
        const n = g.root.querySelector(`.oa-doc--mijn [data-r="${mis}"]`); n?.classList.add('is-mis', 'gk-shake'); n?.scrollIntoView({ block: 'nearest' });
        if (eindeloos && levens <= 0) { klaar = true; g.after(1800, () => g.finish({ score: gehaald, stars: Math.min(3, Math.floor(gehaald / 3)), titel: `${gehaald} ${gehaald === 1 ? 'document' : 'documenten'} gemaakt`, tekst: 'Drie keer mis en het atelier gaat dicht. Bij 9 documenten haal je drie sterren.' })); }
        return;
      }
      klaar = true; ronde += 1; gehaald += 1;
      g.good(pick(['Precies goed. Je lezer ziet nu meteen wat belangrijk is.', 'Klopt helemaal. Zo leest een document veel fijner.', 'Strak. Koppen, lijst en nadruk staan op de goede plek.']), g.root.querySelector('.oa-doc--mijn'));
      g.after(1300, volgende);
    });
  };
  volgende();
}

// ---------- Master: rommeldocument
const ROMMEL = {
  naam: 'werkstuk-DEF-def2.docx',
  regels: [
    { ...std('Werkstuk over dolfijnen', { b: true }), nep: 'k1' }, std(''), std(''),
    { ...std('Waar leven ze?', { b: true }), nep: 'k2' }, std('Dolfijnen leven in bijna alle zeeën van de wereld.'), std(''),
    { ...std('Wat eten ze?', { b: true }), nep: 'k2' }, { ...std('- vis'), nep: 'bul' }, { ...std('- inktvis'), nep: 'bul' }, { ...std('- garnalen'), nep: 'bul' }, std(''), std(''),
    { ...std('Hoe praten ze?', { b: true }), nep: 'k2' }, std('Ze maken klikjes en fluittonen. Elke dolfijn heeft een eigen fluitje.'), std(''),
    { ...std('Bronnen', { b: true }), nep: 'k2' }, { ...std('- nl.wikipedia.org/wiki/Dolfijnen'), nep: 'bul' }],
};
function rommel(g) {
  const regels = ROMMEL.regels.map((r) => ({ ...r }));
  let checks = 0;
  g.root.innerHTML = `
    <div class="gk-head"><div><h3>Red het rommeldocument</h3><p>De maker heeft alles met de hand gedaan: vette tekst als kop, lege regels en getypte streepjes. Daardoor blijft de inhoudsopgave leeg. Los het op zoals een pro.</p></div></div>
    ${lintHTML(`<div class="oa-groep"><div><button type="button" class="breed" data-act="weg">${icon('trash-2', { size: 20 })}<span>Regel weg</span></button></div><small>Bewerken</small></div>`)}
    <div class="oa-vellen oa-vellen--master">
      <figure><figcaption class="gk-label">Inhoudsopgave (maakt Word zelf)</figcaption><div class="oa-doc oa-toc"></div>
        <ul class="oa-eisen"></ul></figure>
      <figure><figcaption class="gk-label">${esc(ROMMEL.naam)}</figcaption><div class="oa-doc oa-doc--mijn"></div></figure>
    </div>
    <div class="gk-bar"><button type="button" class="btn btn--primary" data-act="check">${icon('check', { size: 18 })} Lever in</button></div>`;
  const toc = g.root.querySelector('.oa-toc'); const eisenUl = g.root.querySelector('.oa-eisen');
  const eisen = () => [
    ['Eén titel met Kop 1', regels.filter((r) => r.stijl === 'k1').length === 1 && regels[0]?.stijl === 'k1', 'Een document heeft één hoofdtitel. Die krijgt Kop 1.'],
    ['Elk hoofdstuk heeft Kop 2', regels.filter((r) => r.nep === 'k2').every((r) => r.stijl === 'k2'), 'Er is nog een nepkop: een vette regel die geen kopstijl heeft. Word ziet die als gewone tekst.'],
    ['Gewone tekst is geen kop', regels.filter((r) => !r.nep || r.nep === 'bul').every((r) => r.stijl === 'std'), 'Een gewone regel heeft nu een kopstijl. Die komt dan ook in de inhoudsopgave te staan.'],
    ['Rijtjes zijn een echte opsomming', regels.filter((r) => r.nep === 'bul').every((r) => r.lijst === 'bul'), 'Er staan nog getypte streepjes. Een echte opsomming springt netjes in en gaat vanzelf door bij Enter.'],
    ['Geen lege regels', regels.every((r) => r.t), 'Lege regels schuiven alles op als je iets toevoegt. Een kopstijl geeft zelf al witruimte.'],
  ];
  const kijk = () => {
    // Een echte opsomming heeft geen getypt streepje meer nodig.
    regels.forEach((r) => { if (r.nep === 'bul' && r.lijst === 'bul') r.t = r.t.replace(/^- /, ''); if (r.nep?.startsWith('k') && r.stijl !== 'std') r.b = false; });
    const koppen = regels.filter((r) => r.stijl !== 'std' && r.t);
    toc.innerHTML = koppen.length ? koppen.map((r, i) => `<div class="oa-toc__r oa-toc__r--${r.stijl}"><span>${esc(r.t)}</span><i></i><b>${1 + Math.floor(i / 2)}</b></div>`).join('') : '<p class="oa-leeg">Geen koppen gevonden. Word zoekt naar regels met Kop 1 of Kop 2.</p>';
    eisenUl.innerHTML = eisen().map(([t, ok]) => `<li class="${ok ? 'ok' : ''}">${icon(ok ? 'circle-check' : 'x', { size: 18 })}${t}</li>`).join('');
  };
  const ed = editor(g, regels, { veranderd: () => kijk() });
  kijk();
  g.on(g.root.querySelector('[data-act="weg"]'), 'click', () => {
    if (!ed.sel.size) { g.hint('Klik eerst de regels aan die weg mogen.'); return; }
    if ([...ed.sel].some((i) => regels[i].t)) { g.wrong('In een van die regels staat tekst. Haal alleen lege regels weg, anders raakt het werkstuk iets kwijt.'); return; }
    [...ed.sel].sort((a, b) => b - a).forEach((i) => regels.splice(i, 1)); ed.sel.clear(); g.audio.play('click'); ed.paint(); kijk();
  });
  g.on(g.root.querySelector('[data-act="check"]'), 'click', () => {
    const mis = eisen().find(([, ok]) => !ok);
    if (mis) { checks += 1; g.wrong(mis[2]); return; }
    const stars = checks === 0 ? 3 : checks <= 2 ? 2 : 1;
    g.finish({ score: 100 - checks * 10, stars, titel: 'Het werkstuk is gered', tekst: 'De inhoudsopgave vult zichzelf nu. Komt er een hoofdstuk bij, dan staat dat er na bijwerken ook in.', geleerd: 'In Word: tabblad Verwijzingen, Inhoudsopgave. Dat werkt alleen als je kopstijlen gebruikt.' });
  });
}

export default defineModule({
  css: 'opmaak-atelier',
  levels: {
    starter: (g) => namaken(g, { docs: DOCS.starter }),
    pro: (g) => namaken(g, { docs: shuffle(DOCS.pro), metLimiet: true }),
    master: rommel,
    eindeloos: (g) => namaken(g, { docs: [], eindeloos: true }),
  },
});
export { DOCS, maakDoc, tip, gelijk };
