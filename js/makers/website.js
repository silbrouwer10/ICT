// Webstudio: echte HTML en CSS typen met een voorbeeld dat meteen meeloopt.
// Het voorbeeld draait in een dicht zandbak-frame: geen scripts, geen formulieren, geen verkeer naar buiten.
import { icon } from '../core/icons.js';
import { esc, download } from '../core/ui.js';

const svg = (s) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">${s}</svg>`)}`;
const PLAATJES = {
  'bal.svg': svg('<rect width="320" height="200" fill="#2f9e6b"/><path d="M0 100h320M160 0v200" stroke="#fff" stroke-width="4" opacity=".5"/><circle cx="160" cy="100" r="46" fill="#fff"/><path d="m160 76 23 17-9 27h-28l-9-27z" fill="#16182e"/>'),
  'kat.svg': svg('<rect width="320" height="200" fill="#ffd43b"/><path d="M104 180V70l30 24h52l30-24v110z" fill="#e8743b"/><circle cx="142" cy="122" r="8" fill="#16182e"/><circle cx="178" cy="122" r="8" fill="#16182e"/><path d="M152 140h16l-8 9zM112 138l-28-6M112 148l-28 5M208 138l28-6M208 148l28 5" stroke="#16182e" stroke-width="4" fill="#ff9ec7"/>'),
  'muziek.svg': svg('<rect width="320" height="200" fill="#5b3fd6"/><path d="M130 148V56l84-18v92" fill="none" stroke="#fff" stroke-width="12"/><circle cx="112" cy="148" r="20" fill="#3ddcff"/><circle cx="196" cy="130" r="20" fill="#3ddcff"/>'),
  'taart.svg': svg('<rect width="320" height="200" fill="#ffc9dc"/><path d="M90 110h140v60H90z" fill="#8a5a2b"/><path d="M90 110q18 28 35 0t35 0 35 0 35 0V92H90z" fill="#fff"/><path d="M160 92V62" stroke="#3ddcff" stroke-width="8"/><path d="M160 36q14 16 0 26-14-10 0-26z" fill="#ff9f43"/>'),
  'berg.svg': svg('<rect width="320" height="200" fill="#8fd3f4"/><circle cx="250" cy="48" r="24" fill="#ffd43b"/><path d="m30 180 90-120 60 80 34-44 78 84z" fill="#4a5a8a"/><path d="m120 60 24 32-24 12-22-14z" fill="#fff"/><path d="M0 172h320v28H0z" fill="#2f9e6b"/>'),
};
const BEGIN = {
  html: '<h1>Mijn pagina</h1>\n<p>Hoi! Typ hier iets over jezelf of je hobby.</p>\n',
  css: 'body {\n  font-family: sans-serif;\n  padding: 24px;\n}\n\nh1 {\n  color: purple;\n}\n',
};
const BLOKJES = {
  html: [['Tussenkop', '<h2>Nieuwe kop</h2>\n'], ['Tekst', '<p>Schrijf hier je tekst.</p>\n'], ['Lijst', '<ul>\n  <li>Eerste</li>\n  <li>Tweede</li>\n  <li>Derde</li>\n</ul>\n'], ['Link', '<a href="https://klokhuis.nl">Naar het Klokhuis</a>\n'], ['Vak', '<div class="kaart">\n  <p>Dit staat in een vak.</p>\n</div>\n']],
  css: [['Achtergrond', 'body {\n  background: lightyellow;\n}\n'], ['Vak-stijl', '.kaart {\n  background: white;\n  padding: 16px;\n  border-radius: 12px;\n}\n'], ['Plaatje-maat', 'img {\n  width: 220px;\n  border-radius: 12px;\n}\n'], ['Zweef-effect', '.kaart:hover {\n  transform: scale(1.03);\n}\n']],
};
const eigen = (t) => t && !['Mijn pagina', 'Hoi! Typ hier iets over jezelf of je hobby.', 'Schrijf hier je tekst.', 'Nieuwe kop'].includes(t.trim());

export const uitdagingen = [
  { id: 'basis', titel: 'De basis', tekst: 'Schrijf een eigen kop en tekst. Voeg een plaatje toe met een alt-tekst.', gelukt: 'Je eerste pagina staat. De alt-tekst wordt voorgelezen aan mensen die het plaatje niet kunnen zien.', check: ({ doc }) => eigen(doc.querySelector('h1')?.textContent) && [...doc.querySelectorAll('p')].some((p) => eigen(p.textContent) && p.textContent.trim().length > 15) && [...doc.querySelectorAll('img')].some((i) => PLAATJES[i.getAttribute('src')] && (i.getAttribute('alt') || '').trim().length > 2 && i.getAttribute('alt') !== 'beschrijf het plaatje') },
  { id: 'bouw', titel: 'Bouwen', tekst: 'Maak een lijst met 3 eigen dingen en een link die begint met https.', gelukt: 'Netjes. Met koppen, lijsten en links is bijna heel het internet gebouwd.', check: ({ doc }) => [...doc.querySelectorAll('ul,ol')].some((l) => [...l.children].filter((x) => x.tagName === 'LI' && x.textContent.trim() && !['Eerste', 'Tweede', 'Derde'].includes(x.textContent.trim())).length >= 3) && [...doc.querySelectorAll('a')].some((a) => /^https:\/\/[^\s/]+\.[a-z]{2,}/i.test(a.getAttribute('href') || '') && a.textContent.trim()) },
  { id: 'stijl', titel: 'Jouw stijl', tekst: 'Geef de pagina een achtergrond en maak een vak op met een class in je CSS.', gelukt: 'Zo houd je inhoud en uiterlijk apart. Eén regel CSS verandert alle vakken tegelijk.', check: ({ doc, regels }) => regels.some((r) => /^(body|html)$/.test(r.kies) && /background/.test(r.stijl)) && regels.some((r) => { const m = r.kies.match(/^\.([\w-]+)$/); return m && r.stijl.split(';').filter((x) => x.includes(':')).length >= 2 && doc.getElementsByClassName(m[1]).length > 0; }) },
];

const kleurHTML = (t) => esc(t).replace(/(&lt;\/?)([a-z][a-z0-9]*)(.*?)(\/?&gt;)/gis, (_, a, naam, rest, z) => `<i class="k-t">${a}${naam}</i>${rest.replace(/([\w-]+)(=)(&quot;.*?&quot;)/gs, '<i class="k-a">$1</i>$2<i class="k-s">$3</i>')}<i class="k-t">${z}</i>`);
const kleurCSS = (t) => esc(t).replace(/([^{}]+)(\{)([^}]*)(\}?)/g, (_, k, o, s, d) => `<i class="k-t">${k}</i>${o}${s.replace(/([\w-]+)(\s*:)([^;\n]*)/g, '<i class="k-a">$1</i>$2<i class="k-s">$3</i>')}${d}`);
const cssRegels = (css) => [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap((m) => m[1].split(',').map((k) => ({ kies: k.trim(), stijl: m[2] })));

/** Maakt er een veilige, complete pagina van. */
function pagina({ html, css }, naam = 'Mijn pagina') {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('script,iframe,object,embed,form,base,meta,link,frame,frameset,template,style').forEach((x) => x.remove());
  doc.querySelectorAll('*').forEach((x) => [...x.attributes].forEach((a) => { if (/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value)) x.removeAttribute(a.name); }));
  doc.querySelectorAll('a,area').forEach((a) => { a.target = '_blank'; a.rel = 'noopener noreferrer'; });
  doc.querySelectorAll('img').forEach((i) => { const p = PLAATJES[i.getAttribute('src')]; if (p) i.src = p; });
  return `<!DOCTYPE html>\n<html lang="nl">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:">\n<title>${esc(naam)}</title>\n<style>\n${css.replace(/<\//g, '<\\/')}\n</style>\n</head>\n<body>\n${doc.body.innerHTML}\n</body>\n</html>`;
}

export function start(root, { store, meet, feedback }) {
  const werk = { ...BEGIN, ...(store.get('werk', null) || {}) }; let tab = 'html';
  root.innerHTML = `
    <div class="ws-links"><div class="ws-tabs" role="tablist">${['html', 'css'].map((t) => `<button type="button" role="tab" data-tab="${t}">${t === 'html' ? 'HTML: wat staat er' : 'CSS: hoe ziet het eruit'}</button>`).join('')}</div>
      <div class="ws-blokjes" role="group" aria-label="Voeg toe"></div>
      <div class="ws-code"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off" aria-label="Jouw code"></textarea></div>
      <p class="ws-tip" role="status"></p></div>
    <div class="ws-rechts"><div class="ws-balk"><b>Jouw pagina</b><button type="button" class="btn" data-act="save">${icon('download', { size: 18 })} Download</button><button type="button" class="btn btn--ghost" data-act="reset">${icon('rotate-ccw', { size: 18 })} Opnieuw</button></div>
      <iframe sandbox="" title="Voorbeeld van jouw pagina" referrerpolicy="no-referrer"></iframe>
      <div class="ws-platen" role="group" aria-label="Plaatjes">${Object.entries(PLAATJES).map(([n, d]) => `<button type="button" data-plaat="${n}" title="${n}"><img src="${d}" alt="${n}"></button>`).join('')}</div></div>`;
  const $ = (s) => root.querySelector(s); const vak = $('textarea'); const pre = $('.ws-code pre');

  const tip = () => {
    const { html, css } = werk;
    for (const t of ['h1', 'h2', 'p', 'ul', 'ol', 'li', 'a', 'div', 'b', 'i']) {
      const open = (html.match(new RegExp(`<${t}(\\s[^>]*)?>`, 'gi')) || []).length; const dicht = (html.match(new RegExp(`</${t}>`, 'gi')) || []).length;
      if (open > dicht) return `Je hebt ergens <${t}> geopend, maar niet gesloten. Zet er </${t}> achter.`;
      if (dicht > open) return `Er staat een </${t}> te veel, of het begin <${t}> mist.`;
    }
    if ((css.match(/\{/g) || []).length !== (css.match(/\}/g) || []).length) return 'In je CSS mist een accolade. Elke { heeft een } nodig.';
    const kapot = cssRegels(css).find((r) => r.stijl.trim().split('\n').slice(0, -1).some((l) => l.includes(':') && !/;\s*$/.test(l)));
    if (kapot) return `Bij ${kapot.kies} mist een puntkomma aan het eind van een regel.`;
    const onbekend = [...new DOMParser().parseFromString(html, 'text/html').querySelectorAll('img')].find((i) => !PLAATJES[i.getAttribute('src')]);
    if (onbekend) return 'Dat plaatje kennen we niet. Klik op een plaatje onder je pagina om het toe te voegen.';
    return '';
  };
  let straks = null;
  const toon = () => {
    pre.innerHTML = `${(tab === 'html' ? kleurHTML : kleurCSS)(werk[tab])}\n`;
    clearTimeout(straks);
    straks = setTimeout(() => { $('iframe').srcdoc = pagina(werk); const t = tip(); $('.ws-tip').textContent = t; $('.ws-tip').hidden = !t; store.set('werk', werk); if (!t) meet({ doc: new DOMParser().parseFromString(werk.html, 'text/html'), regels: cssRegels(werk.css) }); }, 350);
  };
  const kies = (t) => { tab = t; vak.value = werk[t]; vak.scrollTop = 0; root.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === t))); $('.ws-blokjes').innerHTML = BLOKJES[t].map(([n], i) => `<button type="button" class="chip" data-blok="${i}">${icon('plus', { size: 14 })} ${n}</button>`).join(''); toon(); };
  const voegToe = (tekst) => { const w = vak.value; const p = document.activeElement === vak || vak.selectionStart ? vak.selectionStart : w.length; const regel = w.indexOf('\n', p); const plek = regel < 0 ? w.length : p === 0 ? 0 : regel + 1; const voor = w.slice(0, plek); vak.value = `${voor}${voor && !voor.endsWith('\n') ? '\n' : ''}${tekst}${w.slice(plek)}`; vak.selectionStart = vak.selectionEnd = plek + tekst.length; werk[tab] = vak.value; vak.focus(); toon(); };
  vak.addEventListener('input', () => { werk[tab] = vak.value.slice(0, 20000); toon(); });
  vak.addEventListener('scroll', () => { pre.style.transform = `translate(${-vak.scrollLeft}px, ${-vak.scrollTop}px)`; });
  let wis = 0;
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.tab) kies(d.tab);
    if (d.blok) voegToe(BLOKJES[tab][d.blok][1]);
    if (d.plaat) { if (tab !== 'html') kies('html'); vak.selectionStart = vak.selectionEnd = vak.value.length; voegToe(`<img src="${d.plaat}" alt="beschrijf het plaatje">\n`); }
    if (d.act === 'save') { download('mijn-pagina.html', pagina(werk), 'text/html'); feedback.coach('Gedownload. Dubbelklik op het bestand en je pagina opent in je browser.', { type: 'goed', ms: 6000 }); }
    if (d.act === 'reset') { if (Date.now() - wis > 3000) { wis = Date.now(); feedback.coach('Weet je het zeker? Klik nog een keer om opnieuw te beginnen.', { ms: 3000 }); return; } wis = 0; Object.assign(werk, BEGIN); kies(tab); }
  });
  kies('html');
  return () => { clearTimeout(straks); store.set('werk', werk); };
}
