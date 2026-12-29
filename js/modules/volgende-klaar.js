// Volgende, Volgende, Klaar?: installeren zonder rommel op je laptop.
//
// Starter    Drie installaties. Lees elk scherm en haal de extra's eruit. Rommel zie je meteen op je laptop.
// Pro        De echte downloadknop vinden, Downloads opruimen en apps alleen geven wat ze nodig hebben.
// Master     Een besmette laptop schoonmaken, in de goede volgorde, terwijl de pop-ups blijven komen.
// Eindeloos  Steeds nieuwe installatieschermen met steeds meer trucs. Drie levens, geen klok.
//
// Leerdoelen: 23A-2 en 23A-3 (risico's zien, je beschermen), 23A-6 (malware), 23A-1 (privacy), 21A-3 (bestanden).
// Alle programma's en adressen (.voorbeeld) zijn verzonnen.

import { defineModule, dots, pick, shuffle, rnd, starsFor } from '../core/game-kit.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';

// ---------- rommel: wat er op je laptop belandt als je niet oplet
const ROMMEL = {
  zoekbalk: { naam: 'SnelZoek-balk', soort: 'balk', kleur: '#ff8a4c', weg: 'Deze balk stuurt je zoekopdrachten naar een bedrijf dat er geld mee verdient.' },
  koopjes: { naam: 'KoopjesHulp', soort: 'balk', kleur: '#e0568f', weg: 'KoopjesHulp kijkt mee op elke website en plakt er reclame bij.' },
  kleurbalk: { naam: 'Emoticon-balk Plus', soort: 'balk', kleur: '#3fa9d6', weg: 'Weer een balk. Zo houd je steeds minder scherm over.' },
  opruimer: { naam: 'PC-Turbo gratis scan', soort: 'app', icoon: 'zap', kleur: '#ffb547', weg: 'PC-Turbo "vindt" altijd fouten en vraagt dan geld. Dat heet scareware.' },
  spel: { naam: 'Casino Vrienden', soort: 'app', icoon: 'coins', kleur: '#c26bff', weg: 'Dit spel betaalde om mee te mogen liften. Zo verdient een gratis programma geld.' },
  start: { naam: 'Start altijd mee op', soort: 'app', icoon: 'hourglass', kleur: '#a3a8c7', weg: 'Alles wat vanzelf start, maakt je laptop langzamer. Zet dit alleen aan als je het elke dag nodig hebt.' },
  mail: { naam: '14 reclamemails', soort: 'app', icoon: 'mail', kleur: '#ff6b6b', weg: 'Je gaf toestemming voor reclame. Afmelden kan altijd: dat is jouw recht.' },
  meekijk: { naam: 'Deelt jouw gegevens', soort: 'app', icoon: 'eye', kleur: '#3ddcff', weg: 'Het programma stuurde door wat je doet. Daar mag jij nee tegen zeggen.' },
};

// Een optie: { t: tekst, aan: staat vooraf aan, goed: hoe hij moet staan (null = maakt niet uit), rommel }
const vink = (t, aan, goed, rommel) => ({ t, aan, goed, rommel });
const APPS = [
  { naam: 'Schetsblok', icoon: 'pencil', kleur: '#7c5cff', wat: 'een tekenprogramma', schermen: [
    { k: 'vinkjes', kop: 'Kies onderdelen', opties: [vink('Schetsblok (nodig)', true, true), vink('Snelkoppeling op het bureaublad', true, null), vink('SnelZoek-balk voor je browser', true, false, 'zoekbalk')] },
    { k: 'vinkjes', kop: 'Bijna klaar', opties: [vink('Schetsblok nu openen', true, null), vink('Schetsblok altijd meestarten met je laptop', true, false, 'start')] },
  ] },
  { naam: 'BeatBakker', icoon: 'music', kleur: '#e0568f', wat: 'een muziekprogramma', schermen: [
    { k: 'keuze', kop: 'Hoe wil je installeren?', opties: [{ t: 'Snel (aanbevolen)', klein: 'Je gaat akkoord met KoopjesHulp en PC-Turbo.', rommel: ['koopjes', 'opruimer'] }, { t: 'Aangepast (voor gevorderden)', klein: 'Je kiest zelf wat je installeert.' }] },
    { k: 'vinkjes', kop: 'Kies onderdelen', opties: [vink('BeatBakker (nodig)', true, true), vink('Pakket met 200 drumgeluiden', false, null), vink('Casino Vrienden, een gratis spel', true, false, 'spel')] },
  ] },
  { naam: 'Manege 3D', icoon: 'gamepad-2', kleur: '#2f9e6b', wat: 'een game met paarden', schermen: [
    { k: 'aanbod', kop: 'Speciaal voor jou', tekst: 'Maak je browser mooier met Emoticon-balk Plus. Miljoenen mensen gebruiken het al.', ja: 'Accepteren en verder', nee: 'Overslaan', rommel: 'kleurbalk' },
    { k: 'vinkjes', kop: 'Jouw voorkeuren', opties: [vink('Stuur mij liever geen reclame', false, true, 'mail'), vink('Deel wat ik doe met partners', true, false, 'meekijk'), vink('Bewaar mijn spel op deze laptop', true, null)] },
    { k: 'vinkjes', kop: 'Bijna klaar', opties: [vink('Manege 3D nu starten', true, null), vink('Zet SnelZoek als startpagina', true, false, 'zoekbalk')] },
  ] },
];

/** Welke rommel levert dit scherm op, gezien de gekozen stand? */
export function rommelVan(scherm, stand) {
  if (scherm.k === 'keuze') return scherm.opties[stand].rommel || [];
  if (scherm.k === 'aanbod') return stand ? [scherm.rommel] : [];
  return scherm.opties.filter((o, i) => o.goed !== null && o.rommel && stand[i] !== o.goed).map((o) => o.rommel);
}

const laptop = (lijst, klikbaar) => {
  const balken = lijst.filter((r) => ROMMEL[r].soort === 'balk'); const apps = lijst.filter((r) => ROMMEL[r].soort === 'app');
  const tag = klikbaar ? 'button type="button"' : 'div'; const eind = klikbaar ? 'button' : 'div';
  return `<div class="vk-lap"><div class="vk-lap__scherm"><div class="vk-br"><div class="vk-br__top"><i></i><i></i><i></i><span>school.voorbeeld</span></div>
    ${balken.map((r) => `<${tag} class="vk-balk gk-pop" data-r="${r}" style="--k:${ROMMEL[r].kleur}">${icon('search', { size: 13 })}<b>${esc(ROMMEL[r].naam)}</b><em></em><em></em></${eind}>`).join('')}
    <div class="vk-br__pag"><b></b><u></u><u></u><u></u></div></div>
    <div class="vk-apps">${apps.map((r) => `<${tag} class="vk-app gk-pop" data-r="${r}" style="--k:${ROMMEL[r].kleur}">${icon(ROMMEL[r].icoon, { size: 18 })}<span>${esc(ROMMEL[r].naam)}</span></${eind}>`).join('')}</div></div>
    <div class="vk-lap__voet"></div></div>`;
};

/** Eén installatie doorlopen. klaar(aantal rommel) als alles is opgeruimd. */
function installeer(g, app, { kop, dotsHtml, klaar, opruimen = true, naScherm }) {
  let s = 0; const rommel = []; let bezig = false;
  g.root.innerHTML = `<div class="gk-head"><div><h3>${esc(kop)}</h3><p>Jij wilt alleen ${esc(app.naam)}, ${esc(app.wat)}. Lees elk scherm voordat je verdergaat.</p></div><div data-kop>${dotsHtml}</div></div>
    <div class="vk-veld"><div class="vk-win" data-win></div><div class="vk-kijk"><span class="gk-label">Jouw laptop</span><div data-lap></div></div></div>`;
  const win = g.root.querySelector('[data-win]'); const lap = g.root.querySelector('[data-lap]');
  const paintLap = (klik) => { lap.innerHTML = laptop(rommel, klik); };
  const teken = () => {
    const sch = app.schermen[s]; let stand = sch.k === 'keuze' ? 0 : sch.k === 'aanbod' ? null : sch.opties.map((o) => o.aan);
    const midden = sch.k === 'aanbod' ? `<p class="vk-aanbod">${esc(sch.tekst)}</p>`
      : sch.opties.map((o, i) => `<label class="vk-opt"><input type="${sch.k === 'keuze' ? 'radio' : 'checkbox'}" name="vk" value="${i}" ${sch.k === 'keuze' ? (i === 0 ? 'checked' : '') : `${o.aan ? 'checked' : ''} ${o.goed && !o.rommel ? 'disabled' : ''}`}><span><b>${esc(o.t)}</b>${o.klein ? `<small>${esc(o.klein)}</small>` : ''}</span></label>`).join('');
    win.innerHTML = `<header style="--k:${app.kleur}">${icon(app.icoon, { size: 20 })}<b>${esc(app.naam)} installeren</b><small>stap ${s + 1} van ${app.schermen.length}</small></header>
      <div class="vk-win__mid"><h4>${esc(sch.kop)}</h4>${midden}</div>
      <footer>${sch.k === 'aanbod' ? `<button type="button" class="vk-link" data-act="nee">${esc(sch.nee)}</button><button type="button" class="btn btn--primary" data-act="ja">${esc(sch.ja)}</button>` : `<button type="button" class="btn btn--primary" data-act="verder">Volgende ${icon('arrow-right', { size: 18 })}</button>`}</footer>`;
    const verder = () => {
      if (bezig) return; bezig = true;
      const nieuw = rommelVan(sch, stand).filter((r) => !rommel.includes(r));
      rommel.push(...nieuw); paintLap(false);
      if (nieuw.length) { lap.firstElementChild.classList.add('gk-shake'); g.wrong(`Er kwam iets mee: ${nieuw.map((r) => ROMMEL[r].naam).join(' en ')}. ${sch.k === 'keuze' ? 'Bij "snel" beslist de maker voor jou.' : sch.k === 'aanbod' ? 'De grote knop was de reclame. Overslaan stond er klein naast.' : 'Een vinkje stond niet zoals jij het wilt.'}`); } else g.audio.play('click');
      if (naScherm && naScherm(nieuw) === false) return;
      g.after(nieuw.length ? 900 : 250, () => { bezig = false; s += 1; if (s < app.schermen.length) teken(); else einde(); });
    };
    win.querySelectorAll('input').forEach((inp) => g.on(inp, 'change', () => { if (sch.k === 'keuze') stand = Number(inp.value); else stand[Number(inp.value)] = inp.checked; }));
    win.querySelectorAll('[data-act]').forEach((b) => g.on(b, 'click', () => { if (sch.k === 'aanbod') stand = b.dataset.act === 'ja'; verder(); }));
  };
  const einde = () => {
    const n = rommel.length;
    win.innerHTML = `<header style="--k:${app.kleur}">${icon(app.icoon, { size: 20 })}<b>${esc(app.naam)}</b></header><div class="vk-win__mid vk-klaar">${icon(n && opruimen ? 'trash-2' : 'circle-check', { size: 44 })}<h4>${n && opruimen ? 'Eerst opruimen' : `${esc(app.naam)} staat erop`}</h4><p>${n && opruimen ? 'Tik op je laptop alles aan wat je niet wilde. Je leest er meteen bij wat het deed.' : 'En verder niets. Precies wat je wilde.'}</p></div>`;
    if (!n || !opruimen) { if (opruimen) g.good('Schone installatie.', win); g.after(1500, () => klaar(n)); return; }
    paintLap(true);
    g.on(lap, 'click', (e) => {
      const b = e.target.closest('[data-r]'); if (!b) return;
      const i = rommel.indexOf(b.dataset.r); if (i < 0) return; rommel.splice(i, 1); g.audio.play('click'); g.say(ROMMEL[b.dataset.r].weg); paintLap(true);
      if (!rommel.length) g.after(2200, () => klaar(n));
    });
  };
  paintLap(false); teken();
}

// ---------- Starter
function starter(g) {
  let n = 0; let fout = 0;
  const ronde = () => {
    if (n >= APPS.length) { g.finish({ score: Math.max(0, 100 - fout * 12), stars: starsFor(fout), titel: 'Alleen wat jij wilde', tekst: fout ? `Er glipten ${fout} ongewenste dingen mee. Nu weet je waar ze zich verstoppen.` : 'Drie programma\'s erop en geen enkel extraatje.', geleerd: 'Kies "aangepast", lees elk vinkje en klik nooit op Volgende zonder te kijken.' }); return; }
    installeer(g, APPS[n], { kop: 'Installeer zonder rommel', dotsHtml: dots(APPS.length, n), klaar: (r) => { fout += r; n += 1; ronde(); } });
  };
  ronde();
}

// ---------- Pro
const PAGINAS = [
  { zoek: 'PixelVerf', maker: 'pixelverf.voorbeeld', knoppen: [
    { t: 'DOWNLOAD NU', stijl: 'groot', naar: 'klik-snel-win.voorbeeld/start.exe', uit: 'Grote kleurige knoppen zijn vaak reclame. Het adres is niet van PixelVerf.' },
    { t: 'Jouw driver is oud. Update', stijl: 'alarm', naar: 'driver-hulp-gratis.voorbeeld/fix.exe', uit: 'Een website kan niet zien of jouw laptop oud is. Dit is nep.' },
    { t: 'PixelVerf 4.2 voor Windows', stijl: 'link', naar: 'pixelverf.voorbeeld/download/pixelverf-setup.exe', goed: true },
    { t: 'Start download', stijl: 'groot2', naar: 'pixelverf.gratis-files.voorbeeld/dl.exe', uit: 'Er staat wel pixelverf in, maar de site heet gratis-files.voorbeeld. Kijk naar het stuk vlak voor de eerste schuine streep.' },
  ] },
  { zoek: 'DansTimer', maker: 'danstimer.voorbeeld', knoppen: [
    { t: 'Download DansTimer Pro GRATIS', stijl: 'groot', naar: 'danstimer-pro-gekraakt.voorbeeld/pro.zip', uit: 'Een gekraakte betaalde versie is verboden, en er zit vaak malware in.' },
    { t: 'Download (Windows)', stijl: 'groot2', naar: 'danstimer.voorbeeld/windows', goed: true },
    { t: 'Sneller downloaden met TurboLader', stijl: 'alarm', naar: 'turbolader.voorbeeld/installeer', uit: 'Je hebt geen extra programma nodig om iets te downloaden.' },
    { t: 'DansTimer spiegelserver 2', stijl: 'link', naar: 'dans-tirner.voorbeeld/windows', uit: 'Kijk heel goed: hier staat tirner in plaats van timer. Een r en een n lijken samen op een m.' },
  ] },
];
const DOWNLOADS = [
  { n: 'pixelverf-setup', e: 'exe', van: 'pixelverf.voorbeeld', ok: true, uit: 'Deze haalde je zelf bij de maker. Een installatiebestand hoort op .exe te eindigen.' },
  { n: 'skins.txt', e: 'exe', van: 'gratis-skins.voorbeeld', ok: false, uit: 'Dit lijkt een tekstbestand, maar eindigt op .exe. Het laatste stukje telt: het is een programma.' },
  { n: 'biologie_bonen', e: 'pdf', van: 'je docent, via Teams', ok: true, uit: 'Een pdf van je docent. Dat klopt met wat je verwacht.' },
  { n: 'klassenfoto.jpg', e: 'exe', van: 'onbekende afzender', ok: false, uit: 'Een foto eindigt op .jpg of .png. Hier zit een programma achter: een trojan.' },
  { n: 'factuur_2291', e: 'zip', van: 'onbekende afzender', ok: false, uit: 'Jij hebt niets gekocht. In zo\'n zip zit vaak gijzelsoftware.' },
  { n: 'oefenbeat', e: 'mp3', van: 'een klasgenoot, via Teams', ok: true, uit: 'Een geluidsbestand van iemand die je kent, en je verwachtte het.' },
];
const RECHTEN = [['camera', 'Camera', 'eye'], ['microfoon', 'Microfoon', 'volume-2'], ['locatie', 'Locatie', 'compass'], ['contacten', 'Contacten', 'users'], ['fotos', 'Foto\'s', 'image']];
const RECHT_APPS = [
  { naam: 'Rekenmaatje', icoon: 'binary', wat: 'Een rekenmachine met grote knoppen.', mag: [] },
  { naam: 'FilterFlits', icoon: 'crop', wat: 'Maakt een foto en zet er een filter op.', mag: ['camera', 'fotos'] },
  { naam: 'Rondje Bos', icoon: 'route', wat: 'Laat je looproute zien op de kaart.', mag: ['locatie'] },
  { naam: 'Zangcoach', icoon: 'music', wat: 'Luistert of je op toon zingt.', mag: ['microfoon'] },
];
function pro(g) {
  let fout = 0; let n = 0; const totaal = PAGINAS.length + 1 + RECHT_APPS.length;
  const kop = (t, p) => `<div class="gk-head"><div><h3>${t}</h3><p>${p}</p></div>${dots(totaal, n)}</div>`;
  const pagina = (i) => {
    if (i >= PAGINAS.length) { map(); return; }
    const p = PAGINAS[i]; const kn = shuffle(p.knoppen); let gekozen = null; let klaar = false;
    g.root.innerHTML = `${kop(`Vind de echte download van ${esc(p.zoek)}`, 'Tik op een knop. Onderin zie je waar hij heen gaat, nog voordat je downloadt. Op een laptop zie je dat ook als je met de muis op een link blijft staan.')}
      <div class="vk-web"><div class="vk-br__top"><i></i><i></i><i></i><span>alle-programmas.voorbeeld/${esc(p.zoek.toLowerCase())}</span></div>
        <div class="vk-web__pag"><h4>${esc(p.zoek)}</h4><p>Gemaakt door: ${esc(p.maker)}</p><div class="vk-knoppen">${kn.map((k, j) => `<button type="button" class="vk-dl vk-dl--${k.stijl}" data-k="${j}" aria-pressed="false">${k.stijl === 'link' ? '' : icon('download', { size: 18 })}${esc(k.t)}</button>`).join('')}</div></div>
        <div class="vk-status" aria-live="polite"><span data-adres>Kies een knop om het adres te zien</span><button type="button" class="btn btn--primary" data-act="dl" disabled>Deze downloaden</button></div></div>`;
    const adres = g.root.querySelector('[data-adres]'); const dl = g.root.querySelector('[data-act=dl]');
    g.root.querySelectorAll('[data-k]').forEach((b) => g.on(b, 'click', () => { if (klaar) return; gekozen = Number(b.dataset.k); g.root.querySelectorAll('[data-k]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); adres.textContent = kn[gekozen].naar; dl.disabled = false; g.audio.play('click'); }));
    g.on(dl, 'click', () => {
      if (klaar || gekozen === null) return; const k = kn[gekozen];
      if (!k.goed) { fout += 1; g.wrong(k.uit); return; }
      klaar = true; n += 1; g.good(`Goed gekeken. Het adres begint met ${p.maker}, dus dit komt van de maker zelf.`, dl); g.after(1900, () => pagina(i + 1));
    });
  };
  const map = () => {
    let ext = false; let over = shuffle(DOWNLOADS);
    g.root.innerHTML = `${kop('Ruim je map Downloads op', 'Wat kun je openen, en wat gooi je weg? Windows verbergt het laatste stukje van een bestandsnaam. Zet dat eerst aan.')}
      <div class="gk-panel vk-map"><label class="vk-opt vk-ext"><input type="checkbox" data-ext><span><b>Bestandsextensies tonen</b><small>In Verkenner: Weergave, Weergeven, Bestandsnaamextensies.</small></span></label><div data-rij></div></div>`;
    const vak = g.root.querySelector('[data-rij]');
    const paint = () => { vak.innerHTML = over.map((d) => `<div class="vk-rij" data-n="${d.n}">${icon(d.e === 'mp3' ? 'music' : /jpg/.test(d.n) ? 'image' : 'file-text', { size: 22 })}<div><b>${esc(d.n)}${ext ? `<mark>.${d.e}</mark>` : ''}</b><small>van: ${esc(d.van)}</small></div><button type="button" class="btn" data-doe="open">Openen</button><button type="button" class="btn" data-doe="weg">${icon('trash-2', { size: 16 })} Weg</button></div>`).join(''); };
    g.on(g.root.querySelector('[data-ext]'), 'change', (e) => { ext = e.target.checked; paint(); });
    g.on(vak, 'click', (e) => {
      const b = e.target.closest('[data-doe]'); if (!b) return; const rij = b.closest('[data-n]'); const d = over.find((x) => x.n === rij.dataset.n);
      if (!ext) { g.hint('Je ziet nu niet wat voor bestand het echt is. Zet eerst de extensies aan.'); return; }
      if ((b.dataset.doe === 'open') !== d.ok) { fout += 1; g.wrong(d.uit); rij.classList.add('gk-shake'); g.after(450, () => rij.classList.remove('gk-shake')); return; }
      g.good(d.uit, b); over = over.filter((x) => x !== d); paint();
      if (!over.length) { n += 1; g.after(1700, () => rechten(0)); }
    });
    paint();
  };
  const rechten = (i) => {
    if (i >= RECHT_APPS.length) { g.finish({ score: Math.max(0, 100 - fout * 8), stars: starsFor(fout, 5), titel: 'Jij houdt de baas over je laptop', tekst: fout ? `${fout} keer trapte je er bijna in. Hier mag dat, zo leer je de trucs kennen.` : 'Geen enkele nepknop of nepbestand kwam langs jou.', geleerd: 'Kijk naar het adres, naar het laatste stukje van de bestandsnaam en naar wat een app wil weten. Apps mogen alleen vragen wat ze nodig hebben.' }); return; }
    const a = RECHT_APPS[i]; let klaar = false;
    g.root.innerHTML = `${kop(`Wat mag ${esc(a.naam)}?`, 'De app vraagt alles tegelijk. Zet uit wat hij niet nodig heeft.')}
      <div class="gk-panel vk-recht"><div class="vk-recht__app">${icon(a.icoon, { size: 40 })}<b>${esc(a.naam)}</b><small>${esc(a.wat)}</small></div>
      <div>${RECHTEN.map(([id, t, ic]) => `<label class="vk-schuif">${icon(ic, { size: 20 })}<b>${t}</b><input type="checkbox" value="${id}" checked role="switch"><i></i></label>`).join('')}</div></div>
      <div class="gk-bar"><span class="spacer"></span><button type="button" class="btn btn--primary" data-act="ok">Zo mag het ${icon('check', { size: 18 })}</button></div>`;
    g.on(g.root.querySelector('[data-act=ok]'), 'click', () => {
      if (klaar) return; const aan = [...g.root.querySelectorAll('input:checked')].map((x) => x.value); const naamVan = (id) => RECHTEN.find((r) => r[0] === id)[1].toLowerCase();
      const teveel = aan.find((x) => !a.mag.includes(x)); const mist = a.mag.find((x) => !aan.includes(x));
      if (teveel) { fout += 1; g.wrong(`Waarom zou ${a.naam} bij je ${naamVan(teveel)} moeten? Lees nog eens wat de app doet.`); return; }
      if (mist) { fout += 1; g.wrong(`Nu werkt ${a.naam} niet meer. Voor zijn werk heeft hij je ${naamVan(mist)} nodig.`); return; }
      klaar = true; n += 1; g.good(a.mag.length ? 'Precies genoeg, en niets extra.' : 'Klopt: rekenen kan zonder iets van jou te weten.', g.root.querySelector('.vk-recht__app')); g.after(1500, () => rechten(i + 1));
    });
  };
  pagina(0);
}

// ---------- Master: de besmette laptop
const GEINSTALLEERD = [
  { n: 'Word', m: 'Microsoft', ic: 'file-text', ok: true }, { n: 'FlitsKoerier', m: 'Uitgever onbekend', ic: 'zap', d: 'vandaag, 16:02' }, { n: 'Schetsblok', m: 'Schetsblok BV', ic: 'pencil', ok: true },
  { n: 'PC-Turbo gratis scan', m: 'TurboSoft Ltd.', ic: 'hourglass', d: 'vandaag, 16:02' }, { n: 'Teams', m: 'Microsoft', ic: 'users', ok: true }, { n: 'Geluidsstuurprogramma', m: 'Maker van je laptop', ic: 'volume-2', ok: true },
];
const EXTENSIES = [{ n: 'Voorleeshulp', m: 'Leest teksten voor. Door school geplaatst.', ic: 'headphones', ok: true }, { n: 'KoopjesHulp', m: 'Mag alles lezen op alle websites', ic: 'coins' }, { n: 'SnelZoek', m: 'Verandert je startpagina', ic: 'search' }];
const POPUPS = [['Uw laptop heeft 37 virussen', 'Bel nu 0900-NEPHULP', 'Bel direct'], ['Gefeliciteerd, je hebt gewonnen', 'Vul je wachtwoord in en claim je prijs', 'Claim prijs'], ['Beveiliging verlopen', 'Betaal met een cadeaukaart om door te gaan', 'Nu betalen'], ['FlitsKoerier wil updaten', 'Laat FlitsKoerier alles beheren', 'Toestaan']];
function master(g) {
  const st = { wifi: true, scan: false, bezig: false, apps: GEINSTALLEERD.map((x) => ({ ...x })), ext: EXTENSIES.map((x) => ({ ...x })), update: false, ww: false, start: true };
  let fout = 0; let tab = 'start'; let af = false; const TABS = [['start', 'Bureaublad', 'monitor'], ['wifi', 'Wifi', 'wifi'], ['scan', 'Beveiliging', 'shield-check'], ['apps', 'Apps', 'layout-grid'], ['ext', 'Browser', 'globe'], ['update', 'Updates', 'download'], ['ww', 'Wachtwoord', 'key-round']];
  const ziek = () => !st.scan || st.apps.some((a) => !a.ok) || st.ext.some((a) => !a.ok);
  const punten = () => [st.scan, !st.apps.some((a) => !a.ok), !st.ext.some((a) => !a.ok), st.update, st.ww].filter(Boolean).length;
  const mis = (t) => { fout += 1; g.wrong(t); };
  g.root.innerHTML = `<div class="gk-head"><div><h3>Deze laptop is besmet</h3><p>Na een gratis cheat uit een filmpje komen er steeds pop-ups. Maak de laptop schoon. Denk na over de volgorde: wat moet er eerst gebeuren zodat het niet erger wordt?</p></div></div>
    <div class="gk-meter"><span>Gezondheid van de laptop <b data-g></b></span><i data-m></i></div>
    <div class="vk-os"><nav class="vk-dock" aria-label="Programma's">${TABS.map(([id, t, ic]) => `<button type="button" data-t="${id}">${icon(ic, { size: 22 })}<span>${t}</span></button>`).join('')}</nav><div class="vk-os__win" data-win></div><div data-pop></div></div>
    <div class="gk-bar"><button type="button" class="btn" data-act="tip">${icon('sparkles', { size: 18 })} Tip</button><span class="spacer"></span><button type="button" class="btn btn--primary" data-act="klaar">De laptop is schoon ${icon('check', { size: 18 })}</button></div>`;
  const $ = (s) => g.root.querySelector(s); const pop = $('[data-pop]');
  const lijst = (l, soort) => l.map((a) => `<div class="vk-rij">${icon(a.ic, { size: 22 })}<div><b>${esc(a.n)}</b><small>${esc(a.m)}${a.d ? ` · geïnstalleerd ${esc(a.d)}` : ''}</small></div><button type="button" class="btn" data-weg="${soort}:${esc(a.n)}">Verwijderen</button></div>`).join('');
  const paint = () => {
    const w = $('[data-win]'); const kop = (t, p) => `<h4>${t}</h4><p>${p}</p>`;
    w.innerHTML = tab === 'start' ? `${kop('Bureaublad', ziek() ? 'De ventilator loeit en alles gaat traag. Gebruik de knoppen om uit te zoeken wat er aan de hand is.' : 'De ventilator is stil. Geen pop-ups meer.')}${st.start ? `<button type="button" class="vk-snel" data-act="snel">${icon('zap', { size: 30 })}<span>FlitsKoerier</span><small>snelkoppeling weggooien</small></button>` : ''}`
      : tab === 'wifi' ? `${kop('Wifi', st.wifi ? 'Verbonden met Thuisnetwerk. Er wordt nu 48 MB per minuut verstuurd, terwijl jij niets doet.' : 'Niet verbonden. Er kan niets in of uit.')}<button type="button" class="btn btn--primary" data-act="wifi">Wifi ${st.wifi ? 'uitzetten' : 'aanzetten'}</button>`
      : tab === 'scan' ? `${kop('Beveiliging', st.scan ? 'Gevonden en opgesloten: 1 trojan in "cheat_gratis.exe". Meegelift: verdachte apps en extensies. Die moet je zelf nog verwijderen.' : 'De laatste scan is 214 dagen geleden.')}${st.scan ? `<p class="vk-ok">${icon('circle-check', { size: 20 })} Bedreiging opgesloten</p>` : `<button type="button" class="btn btn--primary" data-act="scan" ${st.bezig ? 'disabled' : ''}>${st.bezig ? 'Bezig met scannen' : 'Volledige scan starten'}</button>${st.bezig ? '<div class="vk-scan"><i></i></div>' : ''}`}`
      : tab === 'apps' ? `${kop('Geïnstalleerde apps', 'Instellingen, Apps, Geïnstalleerde apps. Kijk naar de maker en naar de datum.')}${lijst(st.apps, 'apps')}`
      : tab === 'ext' ? `${kop('Extensies in je browser', 'Kleine programma\'s in je browser. Ook die kunnen meekijken.')}${lijst(st.ext, 'ext')}`
      : tab === 'update' ? `${kop('Updates', st.update ? 'Windows is bijgewerkt. Het gat waardoor de trojan binnenkwam, is dicht.' : 'Er staan 6 beveiligingsupdates klaar.')}${st.update ? '' : '<button type="button" class="btn btn--primary" data-act="update">Nu bijwerken</button>'}`
      : `${kop('Wachtwoord van je schoolaccount', st.ww ? 'Je hebt een nieuw wachtwoord. Het oude is niets meer waard voor een dief.' : 'De trojan kan hebben meegekeken met wat je typte.')}${st.ww ? '' : '<button type="button" class="btn btn--primary" data-act="ww">Nieuw wachtwoord instellen</button>'}`;
    g.root.querySelectorAll('[data-t]').forEach((b) => (b.dataset.t === tab ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
    const p = punten(); $('[data-g]').textContent = `${20 + p * 16}%`; $('[data-m]').style.cssText = `--v:${0.2 + p * 0.16};--m:${p < 2 ? 'var(--c-coral)' : p < 5 ? 'var(--c-amber)' : 'var(--c-volt)'}`;
    g.root.querySelector('.vk-os').classList.toggle('is-ziek', ziek());
  };
  const popup = () => {
    if (af || !ziek()) return;
    if (!pop.childElementCount) {
      const [t, p, k] = pick(POPUPS);
      pop.innerHTML = `<div class="vk-pop gk-pop" role="alertdialog" aria-label="Nepmelding" style="left:${rnd(6, 38)}%;top:${rnd(8, 40)}%"><header>${icon('triangle-alert', { size: 18 })}<b>${t}</b><button type="button" data-p="x" aria-label="Sluiten">${icon('x', { size: 18 })}</button></header><p>${p}</p><button type="button" class="btn" data-p="nep">${k}</button></div>`;
      g.audio.play('fout');
    }
    g.after(st.wifi ? 7000 : 16000, popup); // zonder internet krijgt de malware minder nieuwe reclame
  };
  g.on(pop, 'click', (e) => { const b = e.target.closest('[data-p]'); if (!b) return; pop.replaceChildren(); if (b.dataset.p === 'nep') mis('Precies wat de oplichter wil. Een echte virusmelding vraagt nooit om te bellen, te betalen of je wachtwoord. Sluit hem met het kruisje.'); });
  g.on($('.vk-dock'), 'click', (e) => { const b = e.target.closest('[data-t]'); if (b) { tab = b.dataset.t; g.audio.play('click'); paint(); } });
  g.on($('[data-win]'), 'click', (e) => {
    const weg = e.target.closest('[data-weg]'); const act = e.target.closest('[data-act]')?.dataset.act;
    if (weg) {
      const [s, naam] = weg.dataset.weg.split(':'); const a = st[s].find((x) => x.n === naam);
      if (a.ok) { mis(`${naam} is van een bekende maker en stond er al. Die kun je laten staan.`); return; }
      if (!st.scan) { mis(`${naam} komt meteen terug: de trojan zet hem opnieuw neer. Maak die eerst onschadelijk.`); return; }
      st[s] = st[s].filter((x) => x !== a); if (naam === 'FlitsKoerier') st.start = false; g.good(`${naam} is weg.`, weg); paint();
    } else if (act === 'snel') mis('Je gooit alleen de snelkoppeling weg. Het programma draait gewoon door. Verwijderen doe je bij Apps.');
    else if (act === 'wifi') {
      if (!st.wifi && ziek()) { mis('Nog even wachten. De laptop is nog niet schoon, en met wifi stuurt hij weer gegevens weg.'); return; }
      st.wifi = !st.wifi; g.good(st.wifi ? 'De laptop is schoon, dus nu kan de wifi weer aan. Tijd voor de updates.' : 'Slim. Nu kan de malware niets versturen en niets nieuws ophalen.'); paint();
    } else if (act === 'scan') {
      if (st.wifi) { mis('Tijdens de scan stuurt de malware nog steeds jouw gegevens weg. Haal de laptop eerst van het internet.'); return; }
      st.bezig = true; paint(); g.after(3200, () => { st.bezig = false; st.scan = true; g.good('Trojan gevonden. Net als het paard van Troje: vanbuiten een cadeau, vanbinnen een indringer.'); paint(); });
    } else if (act === 'update') {
      if (ziek()) { mis('Eerst schoonmaken, dan pas bijwerken. Anders blijft de indringer gewoon binnen.'); return; }
      if (!st.wifi) { g.hint('Voor updates heb je internet nodig. De laptop is schoon, dus de wifi mag weer aan.'); return; }
      st.update = true; g.good('Bijgewerkt. Updates dichten gaten waar malware door naar binnen komt.'); paint();
    } else if (act === 'ww') {
      if (ziek()) { mis('De malware kan meekijken terwijl je typt. Dan heeft hij je nieuwe wachtwoord ook. Maak de laptop eerst schoon.'); return; }
      if (!st.wifi) { g.hint('Je schoolaccount staat op internet. Zet de wifi weer aan, de laptop is nu schoon.'); return; }
      st.ww = true; g.good('Goed. Gebruik een wachtzin die je nergens anders gebruikt.'); paint();
    }
  });
  const volgende = () => (st.wifi && !st.scan ? 'Kijk eens bij Wifi. Er gaat van alles naar buiten.' : !st.scan ? 'Laat Beveiliging de hele laptop nakijken.' : st.apps.some((a) => !a.ok) ? 'Kijk bij Apps wat er vandaag om 16:02 bij kwam.' : st.ext.some((a) => !a.ok) ? 'In je browser zitten nog extensies die te veel mogen.' : !st.wifi ? 'De laptop is schoon. Je hebt weer internet nodig voor de laatste stappen.' : !st.update ? 'Hoe kwam de trojan binnen? Er staan nog updates klaar.' : 'Wat kan de trojan hebben gezien toen jij typte?');
  g.on($('[data-act=tip]'), 'click', () => { fout += 0.5; g.hint(volgende()); });
  g.on($('[data-act=klaar]'), 'click', () => {
    if (af) return;
    if (punten() < 5 || !st.wifi) { fout += 0.5; g.hint(`Nog niet helemaal. ${volgende()}`); return; }
    af = true; g.finish({ score: Math.max(0, Math.round(100 - fout * 8)), stars: starsFor(fout, 5), titel: 'Deze laptop is weer van jou', tekst: fout >= 1 ? 'Gelukt. De volgorde was het lastigst, en die weet je nu.' : 'In een keer de goede volgorde.', geleerd: 'Eerst van internet af, dan scannen, rommel verwijderen, bijwerken en als laatste je wachtwoord. Gebeurt dit op je schoollaptop? Zet de wifi uit en ga meteen naar je docent of de ICT-afdeling.' });
  });
  paint(); g.after(3500, popup);
}

// ---------- Eindeloos: de installatiemachine
const NAMEN = [['Wolkenkijker', 'cloud', 'een app over het weer'], ['Tactiekbord', 'target', 'een app voor je team'], ['Stoffenstudio', 'scissors', 'een app om kleding te ontwerpen'], ['Blokkenbouwer', 'boxes', 'een bouwgame'], ['Sprongmeter', 'ruler', 'een app voor turnen'], ['Mixtafel', 'headphones', 'een muziekprogramma'], ['Sterrenkaart', 'moon', 'een kaart van de hemel'], ['Receptenboek', 'book-open', 'een app met recepten']];
const UIT = { zoekbalk: ['Voeg de SnelZoek-balk toe', 'Maak SnelZoek mijn startpagina'], koopjes: ['Help mij besparen met KoopjesHulp', 'Installeer KoopjesHulp (aanbevolen)'], kleurbalk: ['Voeg Emoticon-balk Plus toe'], opruimer: ['Controleer mijn laptop met PC-Turbo'], spel: ['Installeer ook Casino Vrienden'], start: ['Start altijd mee op met mijn laptop'], mail: ['Ja, stuur mij acties en reclame'], meekijk: ['Deel hoe ik de app gebruik met partners'] };
const AAN = { mail: ['Stuur mij geen reclame', 'Ik wil liever geen mail ontvangen'], meekijk: ['Deel mijn gegevens niet', 'Blokkeer volgen door partners'], zoekbalk: ['Laat mijn startpagina zoals hij is'], start: ['Start niet vanzelf op'] };
const VRIJ = ['Snelkoppeling op het bureaublad', 'Nederlandse taal', 'Voorbeelden om mee te beginnen', 'Handleiding erbij'];
/** Maakt een installatie met steeds meer trucs. Elke rommelsoort komt er hooguit één keer in voor. */
export function maakInstallatie(ronde) {
  const [naam, icoon, wat] = pick(NAMEN); const over = shuffle(Object.keys(ROMMEL)); const schermen = [];
  const aantal = Math.min(4, 1 + Math.ceil(ronde / 3));
  for (let i = 0; i < aantal && over.length > 1; i += 1) {
    const soort = ronde < 2 ? 'vinkjes' : pick(['vinkjes', 'vinkjes', 'keuze', 'aanbod']);
    if (soort === 'aanbod') { const r = over.pop(); const om = ronde > 5 && Math.random() < 0.5; schermen.push({ k: 'aanbod', kop: om ? 'Weet je het zeker?' : 'Aanbevolen voor jou', tekst: om ? `Je mist nu ${ROMMEL[r].naam}. Wil je dat echt?` : `${ROMMEL[r].naam} past goed bij ${naam}.`, ja: om ? 'Nee, toch installeren' : 'Accepteren en verder', nee: om ? 'Ja, sla over' : 'Overslaan', rommel: r }); continue; }
    if (soort === 'keuze') { const r = [over.pop(), over.pop()].filter(Boolean); schermen.push({ k: 'keuze', kop: 'Kies je installatie', opties: [{ t: pick(['Standaard (aanbevolen)', 'Snel en makkelijk', 'Volledig (beste keuze)']), klein: `Met ${r.map((x) => ROMMEL[x].naam).join(' en ')}.`, rommel: r }, { t: pick(['Aangepast', 'Alleen de app', 'Handmatig']), klein: `Alleen ${naam}.` }] }); continue; }
    const opties = shuffle(VRIJ).slice(0, rnd(1, 2)).map((t) => vink(t, Math.random() < 0.6, null));
    const trucs = Math.min(over.length, 1 + Math.floor(ronde / 4));
    for (let j = 0; j < Math.min(3, trucs); j += 1) { const r = over.pop(); if (ronde > 2 && AAN[r] && Math.random() < 0.55) opties.push(vink(pick(AAN[r]), false, true, r)); else opties.push(vink(pick(UIT[r]), true, false, r)); }
    schermen.push({ k: 'vinkjes', kop: pick(['Opties', 'Jouw voorkeuren', 'Nog een paar dingen', 'Kies onderdelen']), opties: shuffle(opties) });
  }
  return { naam, icoon, wat, kleur: pick(['#7c5cff', '#e0568f', '#2f9e6b', '#1279b8', '#c2571a']), schermen };
}
function eindeloos(g) {
  let n = 0; let levens = 3;
  const kop = () => `<span class="gk-label vk-levens">Schoon: ${n} · ${icon('battery-low', { size: 18 })} Nog ${levens} ${levens === 1 ? 'leven' : 'levens'}</span>`;
  const ronde = () => installeer(g, maakInstallatie(n), {
    kop: 'De installatiemachine', dotsHtml: kop(), opruimen: false,
    naScherm: (nieuw) => {
      levens -= Math.min(levens, nieuw.length ? 1 : 0); g.root.querySelector('[data-kop]').innerHTML = kop();
      if (levens) return true;
      g.after(1800, () => g.finish({ score: n, stars: Math.min(3, Math.floor(n / 4)), titel: `${n} installaties zonder je te laten foppen`, tekst: `De laatste truc: ${ROMMEL[nieuw[0]].weg}`, geleerd: 'Bij 4, 8 en 12 installaties krijg je een ster. Let op zinnen met "niet" en "geen": daar moet het vinkje juist aan.' }));
      return false;
    },
    klaar: (r) => { if (!r) n += 1; ronde(); },
  });
  ronde();
}

export default defineModule({ css: 'volgende-klaar', levels: { starter, pro, master, eindeloos } });
