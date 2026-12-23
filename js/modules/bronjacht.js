// Bronjacht (Web-Missie): er gaat een bericht rond. Klopt het? De leerling bedenkt een zoekopdracht,
// zoekt op het echte internet en komt terug met bewijs en een bron.
//
// Starter   Twee zaken: vind het bewijs.
// Pro       Twee zaken met een oudere of slimmere nepperd.
// Master    Twee zaken waar je twee verschillende bronnen voor nodig hebt.
//
// Zoeken opent DuckDuckGo in een nieuw tabblad met de strenge filter aan (kp=1).
// De zaken zijn nagezocht; de bronnen staan per zaak in `herkomst` (voor de docent).
// Leerdoelen: 21B-1, 21B-2, 21B-3, 22A-5.

import { defineModule, dots } from '../core/game-kit.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';

export const ZAKEN = {
  starter: [
    { id: 'wombat', wie: 'dierenfeitjes_daan', post: 'Een wombat poept KUBUSSEN. Echt waar, gewoon vierkante blokjes!!', beeld: 'kubus', echt: true, kern: ['wombat'],
      vragen: [['Welk deel van zijn lichaam maakt de vorm?', ['darm'], 'Zoek bij de uitleg van onderzoekers. Het gaat om een orgaan in de buik.'], ['Waarom is een kubus handig voor de wombat?', ['roll', 'stapel', 'territor', 'gebied', 'afbak', 'markeer', 'geur', 'liggen'], 'Wat doet een wombat met zijn drollen? Denk aan: wat gebeurt er met een ronde drol op een steen?']],
      slot: 'Echt waar. Iets kan raar klinken en toch kloppen. Onderzoekers hebben het gewoon nagemeten.', herkomst: 'scientias.nl, nationalgeographic.com' },
    { id: 'spaghetti', wie: 'oma_deelt_alles', post: 'Oud filmpje van het journaal: een Zwitserse familie plukt spaghetti uit de BOMEN. Dat leer je niet op school!', beeld: 'boom', echt: false, kern: ['spaghetti'],
      vragen: [['In welk jaar werd dit uitgezonden?', ['1957'], 'Zoek op spaghetti, boom en het woord grap of hoax.'], ['Op welke datum in het jaar? Dat verklaart alles.', ['1 april', '1april', 'eerste april', 'april', '1-4'], 'Op welke dag halen mensen elkaar voor de gek?']],
      slot: 'Een grap van de Britse omroep BBC. Ook een betrouwbare bron kan je foppen, dus kijk altijd naar de datum.', herkomst: 'en.wikipedia.org/wiki/Spaghetti-tree_hoax' },
  ],
  pro: [
    { id: 'elfjes', wie: 'mysterie.nl.fan', post: 'Deze foto is ruim 100 jaar oud, dus Photoshop bestond niet. Twee meisjes met ECHTE elfjes uit Cottingley!', beeld: 'elf', echt: false, kern: ['cottingley', 'elf', 'fair'],
      vragen: [['Waar waren de elfjes van gemaakt?', ['karton', 'papier', 'cardboard', 'knip'], 'De meisjes hebben het later zelf verteld. Zoek op Cottingley.'], ['In welk jaar gaven ze het toe?', ['1983'], 'Ze hielden het lang vol: meer dan 60 jaar.']],
      slot: 'Geknipte plaatjes met hoedenspelden. Een foto was honderd jaar geleden ook al geen bewijs.', herkomst: 'en.wikipedia.org/wiki/Elsie_Wright' },
    { id: 'octopus', wie: 'red_de_natuur', post: 'De boomoctopus uit Amerika sterft uit! Hij leeft in natte bossen en heeft zelfs een eigen website. Deel dit!', beeld: 'octopus', echt: false, kern: ['octopus'],
      vragen: [['In welk jaar werd die website gemaakt?', ['1998'], 'Zoek in het Engels: tree octopus. Kijk bij een encyclopedie, niet op de website zelf.'], ['Waar gebruiken scholen deze website voor?', ['nep', 'les', 'internet', 'bron', 'betrouw', 'oefen', 'kritisch', 'hoax', 'media', 'literacy'], 'Waarom zou een docent een klas zo\'n website laten zien?']],
      slot: 'Verzonnen, met een heel nette website. Een site die er goed uitziet, is nog geen goede bron. Zoek wat anderen erover zeggen.', herkomst: 'en.wikipedia.org/wiki/Pacific_Northwest_tree_octopus' },
  ],
  master: [
    { id: 'muur', wie: 'ruimte_weetjes', post: 'De Chinese Muur is het enige bouwwerk dat je vanuit de ruimte met het blote oog kunt zien.', beeld: 'muur', echt: false, kern: ['muur', 'wall'], bronnen: 2,
      vragen: [['Welke Chinese astronaut zei na zijn reis dat hij de muur niet zag?', ['yang', 'liwei'], 'Het was de eerste Chinees in de ruimte.'], ['In welk jaar was dat?', ['2003'], 'Zoek op zijn naam en eerste ruimtereis.']],
      slot: 'De muur is lang, maar smal en heeft de kleur van de grond. Dit staat al jaren in boeken. Vaak herhaald is niet hetzelfde als waar.', herkomst: 'aljazeera.com (17-10-2003), nasa.gov' },
    { id: 'haai', wie: 'techtok_tim', post: 'Geen internet? Schuld van haaien! Die bijten in de kabels op de zeebodem.', beeld: 'haai', echt: true, kern: ['haai', 'shark'], bronnen: 2,
      vragen: [['Welk groot techbedrijf gaf zijn kabels extra bescherming?', ['google'], 'Zoek in het Engels op sharks, internet en cable.'], ['Wat is de grootste oorzaak van kapotte zeekabels?', ['vis', 'anker', 'schip', 'schepen', 'boot', 'boten', 'mens', 'fish', 'anchor', 'ship'], 'Het zijn bijna nooit haaien. Wie zijn er nog meer op zee?']],
      slot: 'Haaien hebben echt in kabels gebeten, maar storingen komen bijna altijd door vissersboten en ankers. Een bericht kan deels kloppen en je toch op het verkeerde spoor zetten.', herkomst: 'bgr.com, computerworld.com' },
  ],
};

const BEELD = {
  kubus: '<rect width="320" height="150" fill="#7fae5a"/><path d="M0 100q80-34 160-6t160-14v70H0z" fill="#5d8a3e"/><ellipse cx="110" cy="84" rx="58" ry="36" fill="#7a5a40"/><circle cx="58" cy="76" r="25" fill="#8a694c"/><path d="m44 56-4-14 14 6m14 4 8-12 2 15" fill="#7a5a40"/><circle cx="50" cy="72" r="3.5"/><ellipse cx="38" cy="82" rx="7" ry="5" fill="#2d1f16"/><g fill="#4b3322" stroke="#2d1f16" stroke-width="2"><path d="M208 92h26v26h-26zM240 98h24v24h-24zM222 68h24v24h-24z"/></g>',
  boom: '<rect width="320" height="150" fill="#cfd4cf"/><path d="m0 110 70-60 60 44 70-66 120 82v40H0z" fill="#a3aaa3"/><rect x="150" y="70" width="14" height="80" fill="#4d4d4d"/><circle cx="157" cy="58" r="48" fill="#6d6d6d"/><path d="M118 60v56m12-60v70m14-66v60m14-64v80m14-76v62m14-66v72m12-74v50" stroke="#f3efdf" stroke-width="4" stroke-linecap="round"/>',
  elf: '<rect width="320" height="150" fill="#b9a98c"/><path d="M0 120q80-30 160-8t160-10v48H0z" fill="#7d6f56"/><circle cx="90" cy="62" r="24" fill="#e8dcc4"/><path d="M62 62c0-44 56-44 56 0 6 20-6 26-6 26H68s-12-6-6-26z" fill="none" stroke="#5a4c36" stroke-width="10"/><path d="M50 150c0-70 80-70 80 0z" fill="#efe6d4"/><g fill="#fdf8ec" stroke="#5a4c36" stroke-width="2"><path d="M196 74q-26-30-30 0 4 20 30 6zm8 0q26-30 30 0-4 20-30 6zM194 78h12l8 34h-28z"/><circle cx="200" cy="66" r="8"/><path d="M258 90q-20-24-24 0 4 16 24 6zm6 0q20-24 24 0-4 16-24 6zM256 94h10l6 28h-22z"/><circle cx="261" cy="83" r="7"/></g>',
  octopus: '<rect width="320" height="150" fill="#2f6b4c"/><path d="M40 0v150M280 0v150" stroke="#4a3322" stroke-width="26"/><path d="M20 90q140-24 280 0" stroke="#5b4029" stroke-width="16" fill="none"/><path d="M160 84c-44 0-52-66 0-66s44 66 0 66z" fill="#ef7d57"/><path d="M130 74q-30 10-34 44M144 82q-12 20-6 46M160 84v46M176 82q12 20 6 46M190 74q30 10 34 44" stroke="#ef7d57" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="146" cy="50" r="7" fill="#fff"/><circle cx="174" cy="50" r="7" fill="#fff"/><circle cx="147" cy="51" r="3"/><circle cx="173" cy="51" r="3"/>',
  muur: '<rect width="320" height="150" fill="#070a1a"/><circle cx="160" cy="230" r="180" fill="#2d6fb3"/><path d="M60 110q60-34 110-20t80 6q20 16 4 40H70z" fill="#5f9a57"/><path d="m92 118 26-12 30 8 34-12 34 8 20-8" stroke="#ffe27a" stroke-width="4" fill="none"/><g fill="#fff"><circle cx="40" cy="30" r="2"/><circle cx="110" cy="18" r="1.5"/><circle cx="230" cy="24" r="2"/><circle cx="290" cy="40" r="1.5"/></g>',
  haai: '<rect width="320" height="150" fill="#0b3b5c"/><path d="M0 126q160-16 320 0v24H0z" fill="#c9a96a"/><path d="M0 116q160-20 320 4" stroke="#20242e" stroke-width="10" fill="none"/><path d="M70 76q90-58 180-6l34-26-8 40 8 26-34-16q-90 40-148 10l16-10-20-2z" fill="#8fa3b5"/><path d="m150 46 20-30 14 34z" fill="#8fa3b5"/><circle cx="104" cy="70" r="4"/>',
};
/** Zit er in de zoekopdracht wat je nodig hebt? Geeft een tip, of null als hij sterk is. */
export function zoekTip(q, zaak) {
  const w = q.toLowerCase().split(/[^a-zà-ÿ0-9]+/).filter(Boolean); const raak = w.some((x) => zaak.kern.some((k) => x.includes(k)));
  if (!w.length) return 'Typ eerst een paar zoekwoorden.';
  if (!raak) return 'Het belangrijkste woord uit het bericht mist nog. Waar gaat het over?';
  if (w.length === 1) return 'Met één woord krijg je van alles. Zet erbij wat je wilt weten, zoals: echt, hoax, onderzoek of waarom.';
  if (w.length > 7) return 'Dit is een hele zin. Een zoekmachine werkt beter met drie tot vijf losse woorden.';
  return null;
}
/** Beoordeelt het adres van een bron. */
export function bronTip(tekst, al = []) {
  let u; try { u = new URL(/^https?:\/\//i.test(tekst.trim()) ? tekst.trim() : `https://${tekst.trim()}`); } catch { return { fout: 'Dit is geen webadres. Kopieer het uit de adresbalk van je browser.' }; }
  const h = u.hostname.toLowerCase().replace(/^www\./, '');
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(h)) return { fout: 'Dit is geen webadres. Kopieer het uit de adresbalk van je browser.' };
  if (/(^|\.)(google|bing|duckduckgo|ecosia|yahoo)\./.test(h)) return { fout: 'Een zoekmachine is geen bron, maar een wegwijzer. Klik door naar de website en neem dat adres.' };
  if (/(tiktok|instagram|facebook|snapchat|pinterest|reddit|youtube|youtu\.be|x\.com|twitter)/.test(h)) return { fout: 'Op sociale media kan iedereen alles plaatsen. Zoek een bron waar iemand het heeft nagekeken.' };
  if (/chatgpt|openai|gemini|copilot|claude/.test(h)) return { fout: 'Een AI kan overtuigend iets verkeerds zeggen. Vraag waar het vandaan komt en controleer die bron zelf.' };
  if (/zapatopi/.test(h)) return { fout: 'Dit is de website van de grap zelf. Zoek wat anderen over deze site schrijven.' };
  if (al.includes(h)) return { fout: 'Deze website heb je al. Zoek een tweede bron die er los van staat.' };
  return { h, zeg: /wikipedia/.test(h) ? 'Prima start. Onderaan bij Wikipedia staan de bronnen waar het vandaan komt.' : /\.(gov|edu)$|nasa|museum|universiteit|\buu\.nl|wur\.nl|naturalis/.test(h) ? 'Sterke bron: een instelling die hier verstand van heeft.' : 'Genoteerd. Kijk ook wie de maker is en wanneer het geschreven is.' };
}
const past = (a, goed) => { const x = a.toLowerCase(); return goed.some((w) => x.includes(w)); };

function jacht(g, zaken) {
  let n = 0; let fouten = 0; let geraden = 0;
  g.root.onsubmit = (e) => e.preventDefault();
  const zaak = () => {
    if (n >= zaken.length) { g.finish({ score: 100 - fouten * 6, stars: fouten <= 2 ? 3 : fouten <= 6 ? 2 : 1, titel: 'Zaken gesloten', tekst: `Je eerste gevoel klopte bij ${geraden} van de ${zaken.length}. Daarom is zoeken beter dan gokken.`, geleerd: 'Factcheckers doen dit elke dag: weg van het bericht zelf, en kijken wat andere bronnen erover zeggen.' }); return; }
    const z = zaken[n]; const nodig = z.bronnen || 1; const bronnen = []; const goed = z.vragen.map(() => false); let gevoel = null; let gezocht = false; let klaar = false;
    g.root.innerHTML = `<div class="gk-head"><div><h3>Zaak ${n + 1}: klopt dit bericht?</h3></div>${dots(zaken.length, n)}</div>
      <div class="bj"><article class="bj-post"><header><i></i><b>@${esc(z.wie)}</b></header><svg viewBox="0 0 320 150" aria-hidden="true">${BEELD[z.beeld]}</svg><p>${esc(z.post)}</p><footer>${icon('heart', { size: 18 })} 48.213 ${icon('users', { size: 18 })} 9.870 keer gedeeld</footer></article>
      <div class="bj-stappen">
        <section class="gk-panel"><h4>1. Wat zegt je gevoel?</h4><div class="bj-gevoel" role="group"><button type="button" data-g="1">${icon('check', { size: 20 })} Klopt</button><button type="button" data-g="0">${icon('x', { size: 20 })} Klopt niet</button></div></section>
        <section class="gk-panel is-dicht" data-s="2"><h4>2. Bedenk een zoekopdracht</h4><form data-form="zoek" class="gk-bar"><input type="text" maxlength="90" placeholder="Drie tot vijf woorden" aria-label="Zoekopdracht" autocomplete="off"><button class="btn btn--primary">${icon('external-link', { size: 18 })} Zoek op internet</button></form><small>De zoekmachine opent in een nieuw tabblad. Kom daarna hier terug.</small></section>
        <section class="gk-panel is-dicht" data-s="3"><h4>3. Lever je bewijs in</h4><form data-form="bewijs">${z.vragen.map(([v], i) => `<label>${esc(v)}<input type="text" maxlength="80" data-v="${i}" autocomplete="off"></label>`).join('')}${Array.from({ length: nodig }, (_, i) => `<label>${nodig > 1 ? `Bron ${i + 1}: ` : 'Je bron: '}het adres van de website<input type="text" maxlength="300" data-b="${i}" placeholder="https://" autocomplete="off" autocapitalize="off" spellcheck="false"></label>`).join('')}<button class="btn btn--primary">${icon('clipboard-check', { size: 18 })} Controleer</button></form></section>
      </div></div>`;
    const $ = (s) => g.root.querySelector(s); const open = (s) => $(`[data-s="${s}"]`).classList.remove('is-dicht');
    g.root.querySelectorAll('[data-g]').forEach((b) => g.on(b, 'click', () => { if (gezocht) return; gevoel = b.dataset.g === '1'; g.root.querySelectorAll('[data-g]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); g.audio.play('click'); open(2); }));
    g.on($('[data-form="zoek"]'), 'submit', () => {
      if (gevoel === null) { g.hint('Kies eerst wat je gevoel zegt. Straks kijk je of dat klopte.'); return; }
      const q = $('[data-form="zoek"] input').value.trim(); const t = zoekTip(q, z);
      if (t) { fouten += 1; g.wrong(t); return; }
      gezocht = true; open(3); window.open(`https://duckduckgo.com/?kp=1&kl=nl-nl&q=${encodeURIComponent(q)}`, '_blank', 'noopener');
      g.good('Sterke zoekopdracht. Bekijk minstens twee resultaten voor je terugkomt.');
    });
    g.on($('[data-form="bewijs"]'), 'submit', () => {
      if (klaar) return; if (!gezocht) { g.hint('Eerst zoeken, dan bewijzen. Begin bij stap 2.'); return; }
      for (let i = 0; i < z.vragen.length; i++) {
        const inp = $(`[data-v="${i}"]`); goed[i] = past(inp.value, z.vragen[i][1]); inp.classList.toggle('ok', goed[i]);
        if (!goed[i]) { if (inp.value.trim()) fouten += 1; g.wrong(inp.value.trim() ? `Dat vind ik niet terug in de bronnen. ${z.vragen[i][2]}` : `Vul bij vraag ${i + 1} in wat je hebt gevonden.`); inp.focus(); return; }
      }
      bronnen.length = 0; let zeg = '';
      for (let i = 0; i < nodig; i++) { const inp = $(`[data-b="${i}"]`); if (!inp.value.trim()) { g.hint(nodig > 1 ? 'Ik mis nog een bron. Voor deze zaak heb je er twee nodig die los van elkaar staan.' : 'Zonder bron gelooft niemand je. Plak het adres van de website erbij.'); inp.focus(); return; } const r = bronTip(inp.value, bronnen); if (r.fout) { fouten += 1; g.wrong(r.fout); inp.focus(); return; } bronnen.push(r.h); inp.classList.add('ok'); zeg = r.zeg; }
      klaar = true; n += 1; if (gevoel === z.echt) geraden += 1;
      $('.bj-post').insertAdjacentHTML('beforeend', `<div class="bj-stempel ${z.echt ? 'echt' : ''}">${z.echt ? 'KLOPT' : 'KLOPT NIET'}</div>`); g.good(zeg, $('.bj-post'));
      $('.bj-stappen').innerHTML = `<section class="gk-panel gk-pop"><h4>${z.echt ? 'Het klopt' : 'Het klopt niet'}</h4><p>${esc(z.slot)}</p><p>Jouw bron: <b>${bronnen.map(esc).join(' en ')}</b></p><button type="button" class="btn btn--primary" data-act="door">Volgende ${icon('arrow-right', { size: 18 })}</button></section>`;
      g.on($('[data-act="door"]'), 'click', zaak);
    });
  };
  zaak();
}

export default defineModule({ css: 'bronjacht', levels: { starter: (g) => jacht(g, ZAKEN.starter), pro: (g) => jacht(g, ZAKEN.pro), master: (g) => jacht(g, ZAKEN.master) } });
