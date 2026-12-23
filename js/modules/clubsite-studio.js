// Clubsite Studio: bouw de website van een club, met echte HTML en CSS en een live voorbeeld.
//
// Starter   Bouw elke regel HTML uit losse stukjes en zie meteen wat de browser ervan maakt.
// Pro       Stel de CSS bij tot de site aan de ontwerpeisen voldoet. De eisen worden echt nagemeten.
// Master    De site is stuk. Zoek de fouten in de code en repareer ze zelf, regel voor regel.
//
// Het voorbeeld draait in een afgesloten iframe (sandbox, geen scripts, geen internet).
// Leerdoelen: 22A-2, 22A-4 (ontwerpeisen), 22A-5 (bronvermelding), 22B-1, 23A-3 (veilige link).

import { defineModule, dots, shuffle, starsFor } from '../core/game-kit.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';

const CLUBS = [
  { id: 'voetbal', naam: 'FC Doorgang', kreet: 'Elke zaterdag knallen op het veld', wat: 'voetbalclub', lijst: ['Dinsdag: training', 'Donderdag: training', 'Zaterdag: wedstrijd'], ic: 'trophy', beeld: '#2f9e5b', knop: 'Kom meetrainen', maker: 'Noor de Wit' },
  { id: 'manege', naam: 'Manege De Hoefslag', kreet: 'Leer rijden op je eigen tempo', wat: 'manege', lijst: ['Woensdag: beginners', 'Vrijdag: springen', 'Zondag: buitenrit'], ic: 'compass', beeld: '#a8642a', knop: 'Plan een proefles', maker: 'Sem Bakker' },
  { id: 'dans', naam: 'Dansschool Tempo', kreet: 'Van streetdance tot ballet', wat: 'dansschool', lijst: ['Maandag: streetdance', 'Woensdag: modern', 'Vrijdag: ballet'], ic: 'sparkles', beeld: '#c2417c', knop: 'Dans een keer mee', maker: 'Yara Smit' },
  { id: 'band', naam: 'Band Kortsluiting', kreet: 'Drie akkoorden en heel veel herrie', wat: 'band', lijst: ['14 mei: schoolfeest', '2 juni: buurtpodium', '21 juni: festival'], ic: 'music', beeld: '#4a43c9', knop: 'Boek ons', maker: 'Daan Visser' },
];

const POLICY = "default-src 'none'; style-src 'unsafe-inline'; img-src data:";
const foto = (c) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 220"><defs><linearGradient id="a" x2="1" y2="1"><stop stop-color="${c.beeld}"/><stop offset="1" stop-color="#14172e"/></linearGradient></defs><rect width="600" height="220" fill="url(#a)"/><circle cx="470" cy="70" r="44" fill="#fff" opacity=".85"/><path d="M0 220 170 90l110 80 90-60 230 110z" fill="#fff" opacity=".18"/><path d="M0 220 120 150l140 70z" fill="#fff" opacity=".25"/></svg>`)}`;
const BASIS = 'body{font-family:system-ui,sans-serif;margin:0;padding:18px;color:#1c1f33;background:#fff}img{width:100%;border-radius:10px;display:block}a{color:#5a3ff0}footer{margin-top:16px;font-size:13px;color:#667}';
const pagina = (body, css, c) => `<!DOCTYPE html><html lang="nl"><head><meta http-equiv="Content-Security-Policy" content="${POLICY}"><style>${css.replace(/<\//g, '')}</style></head><body>${body.replaceAll('foto.jpg', foto(c))}</body></html>`;

/** Kleurt HTML of CSS een beetje, voor de leesbaarheid. */
const kleur = (code) => esc(code)
  .replace(/(&lt;\/?)([a-z0-9]+)/g, '$1<b class="cs-t">$2</b>')
  .replace(/([a-z]+)=(&quot;.*?&quot;)/g, '<span class="cs-a">$1</span>=<span class="cs-s">$2</span>');

const browser = (adres) => `<div class="cs-browser"><div class="cs-browser__bar"><i></i><i></i><i></i><span>${icon('lock', { size: 14 })}${esc(adres)}</span></div>
  <iframe class="cs-frame" title="Voorbeeld van de website" sandbox="" tabindex="-1"></iframe></div>`;

/** Eerst kiezen: voor wie bouw je? Je keuze blijft bewaard. */
function kiesClub(g, verder) {
  g.root.innerHTML = `<div class="gk-head"><div><h3>Voor wie bouw je de site?</h3><p>Je opdrachtgever wil vandaag nog online.</p></div></div>
    <div class="cs-clubs">${CLUBS.map((c) => `<button type="button" data-c="${c.id}" style="--k:${c.beeld}"><span>${icon(c.ic, { size: 30 })}</span><b>${esc(c.naam)}</b><small>${esc(c.wat)}</small></button>`).join('')}</div>`;
  g.root.querySelectorAll('[data-c]').forEach((b) => g.on(b, 'click', () => { g.audio.play('click'); verder(CLUBS.find((c) => c.id === b.dataset.c)); }));
}
const adres = (c) => `https://${c.naam.toLowerCase().replace(/ /g, '')}.example`;

// ---------- Starter: elke regel zelf bouwen uit losse stukjes code
// `goed` is de oplossing. `extra` zijn stukjes die er niet in horen, met de reden waarom.
const starterRegels = (c) => [
  { v: 'Begin met de naam van de club. Die moet het grootst op de pagina staan.', goed: ['<h1>', c.naam, '</h1>'],
    extra: { '<p>': 'Een p is gewone tekst. De belangrijkste kop van een pagina is h1.', '<h3>': 'h3 is een kleine tussenkop. De hoofdtitel is h1.' } },
  { v: 'Zet er een korte zin onder die vertelt wat de club doet.', goed: ['<p>', `${c.kreet}.`, '</p>'],
    extra: { '<h1>': 'Dan krijg je twee hoofdtitels. Een gewone zin zet je in p, van paragraph (alinea).', '</h1>': 'Je sluit wat je hebt geopend. Een p sluit je met </p>.' } },
  { v: 'Nu een foto. Zorg ook voor bezoekers die de foto niet kunnen zien.', goed: ['<img', ' src="foto.jpg"', ` alt="Foto van ${c.naam}"`, '>'], los: true,
    extra: { ' href="foto.jpg"': 'href is voor links. Een plaatje haal je op met src, van source (bron).', '</img>': 'Een img heeft geen inhoud, dus ook geen sluittag. Alleen een > aan het eind.' } },
  { v: 'Maak een kopje boven het schema. Het hoort onder de hoofdtitel.', goed: ['<h2>', 'Wanneer?', '</h2>'],
    extra: { '<h1>': 'h1 is al gebruikt voor de naam van de club. Een hoofdstuk eronder krijgt h2.', '<b>': 'b maakt alleen vet. De browser weet dan niet dat het een kop is.' } },
  { v: 'Zet het schema in een lijst. De lijst zit om de punten heen.', goed: ['<ul>', ...c.lijst.map((l) => `<li>${l}</li>`), '</ul>'], los: true,
    extra: { '<p>': 'Dat kan, maar een lijst leest sneller. Een lijst begint met ul.' } },
  { v: 'Maak een link waarmee bezoekers zich veilig aanmelden.', goed: ['<a', ` href="${adres(c)}/aanmelden"`, '>', c.knop, '</a>'],
    extra: { [` href="http://${adres(c).slice(8)}/aanmelden"`]: 'Kijk naar het begin van het adres. Bij http kan iemand meelezen. Met https is de verbinding versleuteld.', ' src="aanmelden"': 'src is voor plaatjes. Een link heeft href nodig: daar staat waar je heen gaat.' } },
  { v: 'Tot slot: wie maakte de foto? Zet het in de voettekst.', goed: ['<footer>', `Foto: ${c.maker}`, '</footer>'],
    extra: { 'Foto: van internet': 'Internet is geen maker. Vraag of je de foto mag gebruiken en noem de naam van de fotograaf.', '<img': 'De foto staat er al. De voettekst onderaan een pagina heet footer.' } },
];
/** Klopt de regel? Bij `los` mogen de middelste stukjes in elke volgorde staan. */
export function regelKlopt(q, zet) {
  if (zet.length !== q.goed.length) return false;
  if (!q.los) return zet.every((x, i) => x === q.goed[i]);
  return zet[0] === q.goed[0] && zet.at(-1) === q.goed.at(-1) && q.goed.every((x) => zet.includes(x));
}
function starter(g) {
  kiesClub(g, (c) => {
    const vragen = starterRegels(c); const gebouwd = [];
    let n = 0; let fouten = 0; let zet = []; let stukjes = [];
    g.root.innerHTML = `<div class="gk-head"><div><span class="gk-label">Opdracht van ${esc(c.naam)}</span><h3 data-vraag aria-live="polite"></h3></div><div data-dots></div></div>
      <div class="cs-werk"><div class="cs-links"><div class="cs-code" aria-label="Jouw code"></div><div class="cs-stukjes" aria-label="Stukjes code"></div>
        <div class="gk-bar"><button type="button" class="btn btn--primary" data-act="run">${icon('play', { size: 18 })} Zet in de pagina</button></div></div>${browser(adres(c))}</div>`;
    const $ = (s) => g.root.querySelector(s);
    const toon = () => {
      const klaar = n >= vragen.length;
      $('.cs-code').innerHTML = `<div class="cs-vast">${kleur('<body>')}</div>${gebouwd.map((r, i) => `<pre class="${i === gebouwd.length - 1 && !zet.length ? 'nieuw' : ''}">${kleur(r)}</pre>`).join('')}${klaar ? '' : `<div class="cs-gat">${zet.length ? zet.map((x, i) => `<button type="button" data-uit="${i}" aria-label="Haal weg: ${esc(x)}">${kleur(x)}</button>`).join('') : 'Tik hieronder stukjes aan, in de goede volgorde'}</div>`}<div class="cs-vast">${kleur('</body>')}</div>`;
      $('.cs-code').scrollTop = 1e4;
      $('.cs-stukjes').innerHTML = klaar ? '' : stukjes.map((x, i) => `<button type="button" data-in="${i}" ${zet.includes(x) ? 'disabled' : ''}>${kleur(x)}</button>`).join('');
      $('[data-act="run"]').hidden = klaar;
    };
    const laad = (proef = '') => { $('.cs-frame').srcdoc = pagina([...gebouwd, proef].join('\n'), BASIS, c); };
    const vraag = () => {
      $('[data-dots]').innerHTML = dots(vragen.length, n);
      zet = [];
      if (n >= vragen.length) {
        toon(); $('[data-vraag]').textContent = 'De site staat online!';
        g.good('Zeven regels en je hebt een echte webpagina. Bijna elke site op internet begint zo.', $('.cs-browser'));
        g.after(2600, () => g.finish({ score: 100 - fouten * 7, stars: starsFor(fouten), titel: `${c.naam} is online`, tekst: fouten ? `Je paste ${fouten} keer een regel aan. Zo werken webbouwers ook: proberen, kijken, verbeteren.` : 'In één keer goed gebouwd.', geleerd: 'HTML zegt wat iets is: een kop, een alinea, een lijst. Hoe het eruitziet, regel je met CSS. Dat doe je bij Pro.' }));
        return;
      }
      stukjes = shuffle([...vragen[n].goed, ...Object.keys(vragen[n].extra)]);
      $('[data-vraag]').textContent = vragen[n].v; toon();
    };
    g.on($('.cs-stukjes'), 'click', (e) => { const b = e.target.closest('[data-in]'); if (!b || b.disabled) return; zet.push(stukjes[b.dataset.in]); g.audio.play('click'); toon(); });
    g.on($('.cs-code'), 'click', (e) => { const b = e.target.closest('[data-uit]'); if (!b) return; zet.splice(Number(b.dataset.uit), 1); toon(); });
    let bezig = false;
    g.on($('[data-act="run"]'), 'click', () => {
      if (bezig) return;
      const q = vragen[n];
      if (!zet.length) { g.hint('Tik eerst op een paar stukjes code. De meeste regels hebben een begin, een inhoud en een einde.'); return; }
      if (regelKlopt(q, zet)) {
        bezig = true; gebouwd.push(zet.join('')); n += 1; g.good('', $('.cs-gat')); laad();
        g.after(450, () => { bezig = false; vraag(); }); return;
      }
      fouten += 1; $('.cs-gat').classList.add('gk-shake'); laad(zet.join('')); // laat zien wat de browser ervan maakt
      const verkeerd = zet.find((x) => q.extra[x]);
      if (verkeerd) g.wrong(q.extra[verkeerd]);
      else if (zet.length < q.goed.length) g.wrong(zet.includes(q.goed.at(-1)) ? 'Er mist nog een stukje in deze regel.' : `Deze regel is nog niet dicht. Zoek het stukje dat ${q.goed[0]} afsluit.`);
      else g.wrong('Je hebt de goede stukjes, maar de volgorde klopt nog niet. Eerst openen, dan de inhoud, dan sluiten.');
    });
    vraag(); laad();
  });
}

// ---------- Pro: CSS bijstellen met echte metingen
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const licht = (h) => { const [r, gr, b] = hex(h).map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * gr + 0.0722 * b; };
/** Contrast tussen twee kleuren volgens de webrichtlijn WCAG (1 = onzichtbaar, 21 = zwart op wit). */
export const contrast = (a, b) => { const [x, y] = [licht(a), licht(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const REGELS = [
  { sel: 'body', prop: 'background-color', k: 'bg', type: 'kleur', start: '#ffe600' },
  { sel: 'body', prop: 'color', k: 'tekst', type: 'kleur', start: '#ffffff' },
  { sel: 'body', prop: 'font-size', k: 'groot', type: 'px', min: 8, max: 30, start: 10 },
  { sel: 'body', prop: 'line-height', k: 'hoog', type: 'x', min: 0.8, max: 2.4, stap: 0.1, start: 0.9 },
  { sel: 'h1', prop: 'font-size', k: 'h1', type: 'px', min: 10, max: 72, start: 12 },
  { sel: '.knop', prop: 'background-color', k: 'kbg', type: 'kleur', start: '#dddddd' },
  { sel: '.knop', prop: 'color', k: 'ktekst', type: 'kleur', start: '#ffffff' },
  { sel: '.knop', prop: 'padding', k: 'kpad', type: 'px', min: 0, max: 40, start: 1 },
  { sel: '.knop', prop: 'border-radius', k: 'krond', type: 'px', min: 0, max: 40, start: 0 },
];
const PEISEN = [
  { t: 'Tekst is goed te lezen op de achtergrond', meet: (v) => contrast(v.bg, v.tekst), ok: (x) => x >= 4.5, toon: (x) => `contrast ${x.toFixed(1)}, nodig 4,5`, tip: 'Tekst en achtergrond lijken te veel op elkaar. Maak de ene donker en de andere licht.' },
  { t: 'Letters zijn groot genoeg', meet: (v) => v.groot, ok: (x) => x >= 16 && x <= 22, toon: (x) => `${x}px, nodig 16 tot 22`, tip: 'Op een telefoon houd je het scherm verder weg dan je denkt. 16px is de ondergrens voor gewone tekst.' },
  { t: 'Er zit lucht tussen de regels', meet: (v) => v.hoog, ok: (x) => x >= 1.4 && x <= 1.9, toon: (x) => `${x.toFixed(1)}, nodig 1,4 tot 1,9`, tip: 'line-height is de hoogte van een regel. Te klein plakt, te groot valt uit elkaar.' },
  { t: 'De titel springt eruit', meet: (v) => v.h1 / v.groot, ok: (x) => x >= 1.8 && x <= 3.6, toon: (x) => `${x.toFixed(1)} keer zo groot als de tekst, nodig 1,8 tot 3,6`, tip: 'Een bezoeker kijkt eerst naar het grootste ding. Laat dat de naam van de club zijn.' },
  { t: 'De knop is leesbaar', meet: (v) => contrast(v.kbg, v.ktekst), ok: (x) => x >= 4.5, toon: (x) => `contrast ${x.toFixed(1)}, nodig 4,5`, tip: 'Ook op de knop zelf moet de tekst opvallen. Kies een donkere knop met lichte tekst, of andersom.' },
  { t: 'De knop raak je met een duim', meet: (v) => Math.round(v.groot * v.hoog + v.kpad * 2), ok: (x) => x >= 44, toon: (x) => `${x}px hoog, nodig 44`, tip: 'padding is de ruimte binnen de knop. Meer padding geeft een groter raakvlak.' },
  { t: 'De knop valt op tegen de achtergrond', meet: (v) => contrast(v.kbg, v.bg), ok: (x) => x >= 3, toon: (x) => `contrast ${x.toFixed(1)}, nodig 3`, tip: 'De knop verdwijnt in de achtergrond. Kies een kleur die daar ver vanaf ligt.' },
];
function pro(g) {
  kiesClub(g, (c) => {
    const v = Object.fromEntries(REGELS.map((r) => [r.k, r.start])); let checks = 0;
    const sels = [...new Set(REGELS.map((r) => r.sel))];
    const eenheid = (r) => (r.type === 'px' ? `${v[r.k]}px` : r.type === 'x' ? v[r.k].toFixed(1) : v[r.k]);
    const css = () => `*{box-sizing:border-box}body{margin:0;padding:20px;font-family:system-ui,sans-serif}img{width:100%;border-radius:10px;margin:8px 0}h1{margin:0;line-height:1.15}.knop{display:inline-block;text-decoration:none;font-weight:700;margin-top:6px}footer{margin-top:18px;opacity:.8;font-size:.8em}${sels.map((s) => `${s}{${REGELS.filter((r) => r.sel === s).map((r) => `${r.prop}:${r.k === 'kpad' ? `${v.kpad}px ${v.kpad * 2}px` : eenheid(r)}`).join(';')}}`).join('')}`;
    const body = `<h1>${c.naam}</h1><p>${c.kreet}. Wij zijn een ${c.wat} voor iedereen van 10 tot 18 jaar. Je hoeft nog niets te kunnen, dat leer je hier.</p><img src="foto.jpg" alt="Foto van ${c.naam}"><ul>${c.lijst.map((l) => `<li>${l}</li>`).join('')}</ul><a class="knop" href="#">${c.knop}</a><footer>Foto: ${c.maker}</footer>`;
    g.root.innerHTML = `<div class="gk-head"><div><h3>De site werkt, maar niemand blijft</h3><p>Pas de CSS aan. Verander een waarde en kijk wat er gebeurt. De eisen meten meteen mee.</p></div></div>
      <div class="cs-werk"><div class="cs-links"><div class="cs-code cs-css">${sels.map((s) => `<div class="cs-sel"><b class="cs-t">${s}</b> {${REGELS.filter((r) => r.sel === s).map((r) => `
        <label><span class="cs-a">${r.prop}</span>: ${r.type === 'kleur'
          ? `<input type="color" data-k="${r.k}" value="${r.start}"><output data-o="${r.k}"></output>`
          : `<button type="button" data-d="-1" data-for="${r.k}" aria-label="${r.prop} kleiner">${icon('minus', { size: 16 })}</button><input type="range" data-k="${r.k}" min="${r.min}" max="${r.max}" step="${r.stap || 1}" value="${r.start}"><button type="button" data-d="1" data-for="${r.k}" aria-label="${r.prop} groter">${icon('plus', { size: 16 })}</button><output data-o="${r.k}"></output>`};</label>`).join('')}
        }</div>`).join('')}</div></div>
        <div class="cs-rechts">${browser(adres(c))}</div></div>
      <ul class="cs-eisen"></ul>
      <div class="gk-bar"><button type="button" class="btn btn--primary" data-act="live">${icon('globe', { size: 18 })} Zet live</button></div>`;
    const $ = (s) => g.root.querySelector(s);
    const frame = $('.cs-frame'); let wacht = null;
    const paint = () => {
      REGELS.forEach((r) => { $(`[data-o="${r.k}"]`).textContent = eenheid(r); });
      $('.cs-eisen').innerHTML = PEISEN.map((e) => { const x = e.meet(v); return `<li class="${e.ok(x) ? 'ok' : ''}">${icon(e.ok(x) ? 'circle-check' : 'x', { size: 18 })}<span>${e.t}<small>${e.toon(x).replace('.', ',')}</small></span></li>`; }).join('');
      wacht?.(); wacht = g.after(60, () => { frame.srcdoc = pagina(body, css(), c); }); // niet bij elk pixeltje opnieuw laden
    };
    const zet = (k, x) => { const r = REGELS.find((q) => q.k === k); v[k] = r.type === 'kleur' ? x : Math.min(r.max, Math.max(r.min, Math.round(Number(x) * 10) / 10)); paint(); };
    g.root.querySelectorAll('[data-k]').forEach((i) => g.on(i, 'input', () => zet(i.dataset.k, i.value)));
    g.root.querySelectorAll('[data-d]').forEach((b) => g.on(b, 'click', () => { const r = REGELS.find((q) => q.k === b.dataset.for); zet(r.k, v[r.k] + (r.stap || 1) * Number(b.dataset.d)); $(`[data-k="${r.k}"]`).value = v[r.k]; }));
    paint(); frame.srcdoc = pagina(body, css(), c);
    g.on($('[data-act="live"]'), 'click', () => {
      const mis = PEISEN.find((e) => !e.ok(e.meet(v)));
      if (mis) { checks += 1; g.wrong(mis.tip); return; }
      g.finish({ score: 100 - checks * 10, stars: checks === 0 ? 3 : checks <= 3 ? 2 : 1, titel: 'Iedereen kan jouw site lezen', tekst: 'Je ontwerp haalt alle eisen. Contrast van 4,5 is trouwens een echte regel: websites van de overheid moeten eraan voldoen.', geleerd: 'Mooi en leesbaar kan samen. Ongeveer 1 op de 12 jongens ziet kleuren anders. Genoeg contrast helpt iedereen.' });
    });
  });
}

// ---------- Master: repareer de code
const BUGS = [
  { fout: (c) => `<h1>${c.naam}<h1>`, vind: (d, r, c) => d.querySelectorAll('h1').length === 1 && d.querySelector('h1').textContent.trim() === c.naam && /<\/h1>/i.test(r), tip: 'De titel gaat nergens dicht, dus alles eronder wordt ook een titel. Een sluittag begint met </.' },
  { fout: (c) => `<p>${c.kreet}</b></p>`, vind: (d, r) => /^\s*<p>[^<]+<\/p>\s*$/i.test(r), tip: 'Er wordt iets gesloten dat nooit openging. Welke tag hoort hier niet?' },
  { fout: (c) => `<img scr="foto.jpg" alt="Foto van ${c.naam}">`, vind: (d) => d.querySelector('img')?.getAttribute('src') === 'foto.jpg' && d.querySelector('img').getAttribute('alt'), tip: 'De foto laadt niet. Lees het woord voor ="foto.jpg" letter voor letter: het is de afkorting van source.' },
  { fout: () => '<h2>Wanneer?</h3>', vind: (d, r) => /<h2>[^<]+<\/h2>/i.test(r), tip: 'De kop opent met h2, maar sluit met iets anders. Die twee moeten gelijk zijn.' },
  { fout: (c) => `<ul><li>${c.lijst[0]}</li><li>${c.lijst[1]}<li>${c.lijst[2]}</li></ul>`, vind: (d, r) => (r.match(/<li>/gi) || []).length === 3 && (r.match(/<\/li>/gi) || []).length === 3, tip: 'Tel de open en dichte li-tags. Eén punt in de lijst is niet afgesloten.' },
  { fout: (c) => `<a href="http://${adres(c).slice(8)}/aanmelden">${c.knop}</a>`, vind: (d) => /^https:\/\/\S+$/.test(d.querySelector('a')?.getAttribute('href') || '') && d.querySelector('a').textContent.trim(), tip: 'De link werkt, maar bezoekers vullen hier hun gegevens in. Maak de verbinding veilig met één letter.' },
  { fout: () => '<footer>Foto: </footer>', vind: (d, r, c) => (d.querySelector('footer')?.textContent || '').toLowerCase().includes(c.maker.toLowerCase()), tip: 'De fotograaf staat er niet bij. De naam staat in het briefje van de opdrachtgever.' },
];
function master(g) {
  kiesClub(g, (c) => {
    const regels = BUGS.map((b) => b.fout(c)); const klaar = BUGS.map(() => false); let tips = 0;
    g.root.innerHTML = `<div class="gk-head"><div><h3>De site van ${esc(c.naam)} is stuk</h3><p>In elke regel zit een fout. Klik in de code, typ de verbetering en kijk of het lampje groen wordt.</p></div></div>
      <div class="cs-brief">${icon('mail', { size: 20 })}<p>"Hoi, onze site doet raar sinds mijn broertje eraan zat. Alle tekst is reusachtig en de foto is weg. De foto is trouwens van ${esc(c.maker)}. Fix jij het?"</p></div>
      <div class="cs-werk"><div class="cs-links"><div class="cs-code cs-edit">${regels.map((r, i) => `<div class="cs-line" data-l="${i}"><span class="cs-nr">${i + 1}</span><textarea rows="${Math.ceil(r.length / 46)}" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="Regel ${i + 1}">${esc(r)}</textarea><button type="button" aria-label="Tip bij regel ${i + 1}">${icon('search', { size: 18 })}</button></div>`).join('')}</div>
        <span class="gk-label"><b data-n>0</b> van ${BUGS.length} gerepareerd</span></div>${browser(adres(c))}</div>`;
    const $ = (s) => g.root.querySelector(s); let wacht = null;
    const check = (i) => {
      const doc = new DOMParser().parseFromString(regels[i], 'text/html');
      return Boolean(BUGS[i].vind(doc, regels[i], c));
    };
    const toon = () => { $('.cs-frame').srcdoc = pagina(regels.join('\n'), BASIS, c); };
    toon();
    g.root.querySelectorAll('.cs-line').forEach((line) => {
      const i = Number(line.dataset.l); const t = line.querySelector('textarea');
      g.on(t, 'keydown', (e) => { if (e.key === 'Enter') e.preventDefault(); });
      g.on(t, 'input', () => {
        regels[i] = t.value.slice(0, 400); const was = klaar[i]; klaar[i] = check(i);
        line.classList.toggle('ok', klaar[i]);
        if (klaar[i] && !was) g.good(['Ja, die is dicht.', 'Gevonden en gefikst.', 'Klopt weer.'][i % 3], line);
        $('[data-n]').textContent = klaar.filter(Boolean).length;
        wacht?.(); wacht = g.after(150, toon);
        if (klaar.every(Boolean)) g.after(1600, () => { if (klaar.every(Boolean)) g.finish({ score: 100 - tips * 8, stars: tips === 0 ? 3 : tips <= 3 ? 2 : 1, titel: 'De site doet het weer', tekst: `Zeven fouten opgelost${tips ? ` met ${tips} ${tips === 1 ? 'tip' : 'tips'}` : ' zonder één tip'}. Dit heet debuggen en webbouwers doen het elke dag.`, geleerd: 'Een browser geeft bij HTML geen foutmelding. Hij gokt wat je bedoelt. Daarom kijk je altijd zelf of het klopt.' }); });
      });
      g.on(line.querySelector('button'), 'click', () => { if (klaar[i]) { g.say('Deze regel is al goed.'); return; } tips += 1; g.hint(BUGS[i].tip); t.focus(); });
    });
  });
}

export default defineModule({ css: 'clubsite-studio', levels: { starter, pro, master } });
