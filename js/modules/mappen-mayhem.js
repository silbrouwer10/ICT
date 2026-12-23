// Mappen Mayhem: van een bureaublad vol rommel naar mappen waarin je alles terugvindt.
//
// Starter    Sleep de bestanden naar de goede map. Tikken kan ook: eerst het bestand, dan de map.
// Pro        Geef bestanden een naam waar je over een half jaar nog iets aan hebt. Zelf typen.
// Master     Zoeken als een pro: vind bestanden met zoeken, filteren en sorteren, in zo min mogelijk stappen.
// Eindeloos  Steeds een nieuwe zoekopdracht, tegen de klok.
//
// Leerdoelen: 21A-3 (bestanden beheren), 21B-1 (zoekstrategie), 21C-2 (gegevens doorzoeken).

import { defineModule, dots, pick, shuffle, rnd, starsFor } from '../core/game-kit.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';

const SOORT = { docx: ['file-text', '#5b8cff', 'Word'], pptx: ['presentation', '#ff8a4c', 'PowerPoint'], pdf: ['file-text', '#ff6b6b', 'PDF'], jpg: ['image', '#4cc38a', 'Foto'], mp3: ['music', '#c26bff', 'Geluid'], mp4: ['video', '#ffb547', 'Video'], xlsx: ['table', '#3fbf6f', 'Excel'], zip: ['archive', '#a3a8c7', 'Ingepakt'] };
const ext = (n) => n.split('.').pop();
const plaatje = (n, size = 28) => { const [ic, k] = SOORT[ext(n)] || SOORT.zip; return `<span class="mm-ic" style="color:${k}">${icon(ic, { size })}</span>`; };

// ---------- Starter
const ROMMEL = [
  { mappen: ['ICT', 'Biologie', 'Foto\'s', 'Muziek'], files: [
    ['ICT_verslag_netwerken.docx', 0], ['ICT_presentatie_AI.pptx', 0], ['Bio_werkstuk_dolfijnen.docx', 1], ['Bio_proef_bonen.xlsx', 1], ['schoolreis_groep.jpg', 2], ['hond_op_strand.jpg', 2], ['mijn_eerste_beat.mp3', 3], ['bandopname_repetitie.mp3', 3]] },
  { mappen: ['Engels', 'Sport', 'Prullenbak', 'Gym-filmpjes'], files: [
    ['Engels_woordjes_H3.docx', 0, 'De naam zegt al bij welk vak het hoort.'], ['Engels_spreekbeurt.pptx', 0], ['wedstrijdschema_voorjaar.pdf', 1, 'Dit schema gaat over sport, niet over een vak.'], ['teamfoto_onder13.jpg', 1, 'Een foto kan ook in een onderwerpmap. Alles van je team bij elkaar is handig.'], ['leeg_document (4).docx', 2, 'Een leeg document heb je niet nodig. Weg ermee.'], ['installatie_oude_versie.zip', 2, 'Een oud installatiebestand kan weg. Het programma zelf blijft gewoon werken.'], ['koprol_oefening.mp4', 3], ['basketbal_layup.mp4', 3, 'Dit is een filmpje van de gymles.']] },
];
function starter(g) {
  let n = 0; let fouten = 0;
  const ronde = () => {
    if (n >= ROMMEL.length) {
      g.finish({ score: 100 - fouten * 6, stars: starsFor(fouten), titel: 'Je bureaublad is leeg', tekst: fouten ? `${fouten} keer lag iets even in de verkeerde map. Terugzoeken kost altijd meer tijd dan goed opruimen.` : 'Alles ging meteen in de goede map.', geleerd: 'Zet schoolwerk in OneDrive, met een map per vak. Dan kun je er op school en thuis bij, ook als je laptop kapotgaat.' });
      return;
    }
    const { mappen, files } = ROMMEL[n]; let over = shuffle(files.map((f, i) => ({ f, i }))); let gekozen = null; const inhoud = mappen.map(() => 0);
    g.root.innerHTML = `<div class="gk-head"><div><h3>Ruim het bureaublad op</h3><p>Sleep elk bestand naar een map. Of tik eerst op het bestand en daarna op de map. Let op de naam en op het soort bestand.</p></div>${dots(ROMMEL.length, n)}</div>
      <div class="mm-desk"><div class="mm-files"></div>
      <div class="mm-mappen">${mappen.map((m, i) => `<button type="button" class="mm-map" data-map="${i}">${icon(m === 'Prullenbak' ? 'trash-2' : 'folder', { size: 44, stroke: 1.4 })}<b>${esc(m)}</b><small data-n>leeg</small></button>`).join('')}</div></div>`;
    const vak = g.root.querySelector('.mm-files');
    const plek = over.map(() => `--r:${rnd(-6, 6)}deg;--y:${rnd(-8, 8)}px`);
    const paint = () => { vak.innerHTML = over.map(({ f, i }) => `<button type="button" class="mm-file" data-i="${i}" style="${plek[i]}" aria-pressed="${gekozen === i}">${plaatje(f[0], 34)}<span>${esc(f[0]).replace(/([_.])/g, (m) => (m === '_' ? '_<wbr>' : '<wbr>.'))}</span></button>`).join(''); };
    const leg = (i, m) => {
      const item = over.find((x) => x.i === i); if (!item) return;
      const map = g.root.querySelector(`[data-map="${m}"]`); const [naam, goed, waarom] = item.f;
      gekozen = null;
      if (goed === m) {
        over = over.filter((x) => x.i !== i); inhoud[m] += 1; map.querySelector('[data-n]').textContent = `${inhoud[m]} ${inhoud[m] === 1 ? 'bestand' : 'bestanden'}`;
        map.classList.remove('gk-pop'); void map.offsetWidth; map.classList.add('gk-pop'); g.good('', map);
        if (!over.length) { n += 1; g.good('Opgeruimd. Zoeken duurt nu seconden in plaats van minuten.'); g.after(1700, ronde); }
      } else {
        fouten += 1; map.classList.remove('gk-shake'); void map.offsetWidth; map.classList.add('gk-shake');
        const s = SOORT[ext(naam)][2];
        g.wrong(waarom || `Kijk nog eens naar "${naam}". Het begin van de naam vertelt waar het over gaat. En .${ext(naam)} betekent: ${s}.`);
      }
      paint();
    };
    // Slepen met muis, pen of vinger. Een korte tik telt als kiezen.
    let sleep = null;
    g.on(vak, 'pointerdown', (e) => {
      const b = e.target.closest('[data-i]'); if (!b || sleep) return;
      b.setPointerCapture(e.pointerId); sleep = { b, i: Number(b.dataset.i), x: e.clientX, y: e.clientY, ver: false };
    });
    const doel = (e) => { const el = document.elementsFromPoint(e.clientX, e.clientY).find((x) => x.closest?.('[data-map]')); return el?.closest('[data-map]'); };
    g.on(vak, 'pointermove', (e) => {
      if (!sleep) return; const dx = e.clientX - sleep.x; const dy = e.clientY - sleep.y;
      if (!sleep.ver && Math.hypot(dx, dy) < 8) return;
      sleep.ver = true; sleep.b.classList.add('is-sleep'); sleep.b.style.translate = `${dx}px ${dy}px`;
      const m = doel(e); g.root.querySelectorAll('.mm-map').forEach((x) => x.classList.toggle('is-over', x === m));
    });
    const los = (e, stop) => {
      if (!sleep) return; const s = sleep; sleep = null;
      g.root.querySelectorAll('.mm-map').forEach((x) => x.classList.remove('is-over'));
      if (stop || !s.ver) { s.b.classList.remove('is-sleep'); s.b.style.translate = ''; if (!stop) { gekozen = gekozen === s.i ? null : s.i; g.audio.play('click'); paint(); } return; }
      const m = doel(e); if (m) leg(s.i, Number(m.dataset.map)); else paint();
    };
    g.on(vak, 'pointerup', (e) => los(e, false)); g.on(vak, 'pointercancel', (e) => los(e, true));
    g.on(vak, 'keydown', (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; const b = e.target.closest('[data-i]'); if (!b) return; e.preventDefault(); gekozen = Number(b.dataset.i); paint(); vak.querySelector(`[data-i="${gekozen}"]`)?.focus(); });
    g.root.querySelectorAll('[data-map]').forEach((m) => g.on(m, 'click', () => { if (gekozen === null) { g.hint('Kies eerst een bestand op je bureaublad.'); return; } leg(gekozen, Number(m.dataset.map)); }));
    paint();
  };
  ronde();
}

// ---------- Pro: namen geven
const NAMEN = [
  { oud: 'Document1.docx', kop: 'Verslag geschiedenis: de Romeinen', regels: 'Klas 1B. In dit verslag lees je hoe Romeinse soldaten leefden...', vak: ['geschiedenis', 'gs', 'ges'], over: ['romein'] },
  { oud: 'Presentatie (3) kopie.pptx', kop: 'Hoe werkt een zonnepaneel?', regels: 'Presentatie voor natuurkunde, met Lisa en Omar.', vak: ['natuurkunde', 'nask', 'nk', 'na'], over: ['zonne'] },
  { oud: 'IMG_20410.jpg', kop: 'Foto: kasteel op schoolreis', regels: 'Gemaakt tijdens de schoolreis naar het kasteel.', vak: ['schoolreis', 'reis'], over: ['kasteel'] },
  { oud: 'asdfgh.xlsx', kop: 'Meting biologie: hoe hard groeien bonen?', regels: 'Tabel met de lengte van drie bonenplanten per dag.', vak: ['biologie', 'bio'], over: ['bon'] },
];
/** Beoordeelt een zelfbedachte bestandsnaam. Geeft null als hij goed is, anders de tip. */
export function naamTip(naam, item) {
  const punt = item.oud.slice(item.oud.lastIndexOf('.')); const laag = naam.trim().toLowerCase(); const basis = laag.replace(/\.[a-z0-9]{2,4}$/, '');
  if (!basis) return 'Typ eerst een naam.';
  const raar = naam.match(/[\\/:*?"<>|]/); if (raar) return `Het teken ${raar[0]} mag niet in een bestandsnaam. Windows gebruikt dat zelf al. Neem een streepje of een liggend streepje.`;
  if (!laag.endsWith(punt)) return `Laat ${punt} aan het eind staan. Daaraan ziet je computer met welk programma hij het bestand opent.`;
  if (/(^|[^a-z])(def|final|nieuw|nieuwste|echt|kopie)([^a-z]|$)/.test(basis) || /def\d|\(\d+\)/.test(basis)) return 'Woorden als "def" en "nieuw" helpen niet: morgen is er weer een nieuwere. Heb je versies? Gebruik v1, v2, v3.';
  if (!item.over.some((w) => basis.includes(w))) return 'Waar gaat het bestand over? Zet het onderwerp in de naam, dan vind je het met zoeken terug.';
  const delen = basis.split(/[^a-z0-9]+/);
  if (!item.vak.some((w) => (w.length > 3 ? basis.includes(w) : delen.includes(w)))) return 'Het onderwerp staat erin. Zet er ook bij waar het voor is, zoals het vak of de schoolreis.';
  if (basis.length > 45) return 'Dit is een hele zin. Kort het in tot de belangrijkste woorden.';
  return null;
}
function pro(g) {
  let n = 0; let fouten = 0; const gemaakt = [];
  const ronde = () => {
    if (n >= NAMEN.length) { g.finish({ score: 100 - fouten * 7, stars: starsFor(fouten), titel: 'Deze namen snap je volgend jaar nog', tekst: `Jouw namen: ${gemaakt.join(', ')}.`, geleerd: 'Een goede naam zegt waar het voor is én waar het over gaat. Bijvoorbeeld: bio_bonen_meting_v2.xlsx.' }); return; }
    const it = NAMEN[n]; const punt = it.oud.slice(it.oud.lastIndexOf('.'));
    g.root.innerHTML = `<div class="gk-head"><div><h3>Geef dit bestand een naam</h3><p>Over een half jaar zoek je dit terug. Welke naam typ je dan in?</p></div>${dots(NAMEN.length, n)}</div>
      <div class="mm-open"><div class="mm-kijk">${plaatje(it.oud, 64)}<s>${esc(it.oud)}</s></div><div class="mm-inhoud"><h4>${esc(it.kop)}</h4><p>${esc(it.regels)}</p></div></div>
      <form class="mm-form"><label class="gk-label" for="mm-naam">Nieuwe naam</label><div class="gk-bar"><input id="mm-naam" type="text" maxlength="80" autocomplete="off" spellcheck="false" autocapitalize="off" value="${punt}"><button class="btn btn--primary">${icon('check', { size: 18 })} Hernoem</button></div></form>`;
    const inp = g.root.querySelector('input'); inp.focus(); inp.setSelectionRange(0, 0);
    let klaar = false;
    g.on(g.root.querySelector('form'), 'submit', (e) => {
      e.preventDefault(); if (klaar) return;
      const t = naamTip(inp.value, it);
      if (t) { fouten += 1; g.wrong(t); inp.focus(); return; }
      klaar = true; gemaakt.push(inp.value.trim()); n += 1; g.good('Goede naam. Die vind je met één zoekwoord terug.', g.root.querySelector('.mm-kijk')); g.after(1500, ronde);
    });
  };
  ronde();
  // Ook tijdens de pauze mag een formulier de pagina nooit opnieuw laden.
  g.root.onsubmit = (e) => e.preventDefault();
}

// ---------- Master en Eindeloos: zoeken
const ONDERW = ['vulkanen', 'netwerken', 'dolfijnen', 'romeinen', 'pannenkoeken', 'voetbal', 'dansles', 'paarden', 'planeten', 'fotosynthese', 'skaten', 'graffiti', 'robots', 'orkanen'];
const VOOR = { docx: ['verslag', 'samenvatting', 'brief'], pptx: ['presentatie', 'spreekbeurt'], jpg: ['foto', 'schermafbeelding', 'poster'], mp3: ['opname', 'podcast'], xlsx: ['meting', 'planning'], pdf: ['werkblad', 'toets'], mp4: ['filmpje'] };
const MND = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
export function maakSchijf(aantal = 48) {
  const set = new Map();
  while (set.size < aantal) {
    const e = pick(Object.keys(VOOR)); const naam = `${pick(VOOR[e])}_${pick(ONDERW)}.${e}`;
    if (!set.has(naam)) set.set(naam, { naam, e, dag: rnd(1, 330), kb: e === 'mp4' ? rnd(20000, 250000) : e === 'mp3' || e === 'jpg' ? rnd(900, 9000) : rnd(20, 900) });
  }
  const files = [...set.values()]; const dagen = shuffle(Array.from({ length: 330 }, (_, i) => i + 1)); files.forEach((f, i) => { f.dag = dagen[i]; f.kb += i; });
  return files;
}
const datum = (d) => { const m = Math.min(11, Math.floor((d - 1) / 28)); return `${((d - 1) % 28) + 1} ${MND[m]}`; };
const maat = (kb) => (kb > 999 ? `${(kb / 1000).toFixed(1).replace('.', ',')} MB` : `${kb} KB`);
/** Zoekvragen: `best` is het aantal stappen dat een pro nodig heeft (zoeken, filteren of sorteren). */
export function maakVraag(files) {
  const soort = pick(['naam', 'nieuwst', 'grootst', 'oudst', 'combi']); const max = (l, f) => l.reduce((a, b) => (f(b) > f(a) ? b : a));
  if (soort === 'naam') { const f = pick(files); const [w, o] = f.naam.replace(/\..*/, '').split('_'); return { t: `Zoek: ${w} over ${o} (${SOORT[f.e][2]})`, goed: f, best: 1, tip: `Typ een stukje van de naam in het zoekvak, bijvoorbeeld "${o.slice(0, 5)}".` }; }
  if (soort === 'grootst') { return { t: 'Je schijf is bijna vol. Vind het allergrootste bestand.', goed: max(files, (f) => f.kb), best: 1, tip: 'Klik op de kolom Grootte. Klik nog een keer om de volgorde om te draaien.' }; }
  const e = pick(['docx', 'pptx', 'jpg', 'xlsx'].filter((x) => files.filter((f) => f.e === x).length > 2)); const lijst = files.filter((f) => f.e === e);
  if (soort === 'nieuwst') return { t: `Vind het ${SOORT[e][2]}-bestand waar je het laatst aan werkte.`, goed: max(lijst, (f) => f.dag), best: 2, tip: `Filter eerst op ${SOORT[e][2]}. Sorteer daarna op datum.` };
  if (soort === 'oudst') return { t: `Vind je alleroudste ${SOORT[e][2]}-bestand.`, goed: max(lijst, (f) => -f.dag), best: 2, tip: `Filter op ${SOORT[e][2]} en sorteer op datum, met de oudste bovenaan.` };
  const o = pick(files).naam.replace(/\..*/, '').split('_')[1]; const l2 = files.filter((f) => f.naam.includes(o));
  return { t: `Vind het nieuwste bestand over ${o}.`, goed: max(l2, (f) => f.dag), best: 2, tip: `Zoek op "${o}" en sorteer daarna op datum.` };
}
function zoeken(g, { rondes = 6, eindeloos = false } = {}) {
  let n = 0; let extra = 0; let gevonden = 0; let mis = 0; let left = 75; let stopKlok = null;
  const files = maakSchijf(eindeloos ? 60 : 48); let vraag; let zoek = ''; let filter = ''; let sort = ['naam', 1]; let stappen = 0; let gezocht = false;
  g.root.innerHTML = `<div class="gk-head"><div><span class="gk-label">Zoekopdracht</span><h3 data-v aria-live="polite"></h3></div><div data-d></div></div>
    <div class="mm-win"><div class="mm-win__bar"><label class="mm-zoek">${icon('search', { size: 18 })}<input type="search" placeholder="Zoeken in Documenten" aria-label="Zoeken" autocomplete="off" spellcheck="false"></label>
      <div class="mm-filters" role="group" aria-label="Filter op soort">${['docx', 'pptx', 'jpg', 'xlsx', 'pdf', 'mp3', 'mp4'].map((e) => `<button type="button" data-f="${e}" aria-pressed="false">${SOORT[e][2]}</button>`).join('')}</div></div>
      <div class="mm-kop">${[['naam', 'Naam'], ['dag', 'Gewijzigd'], ['kb', 'Grootte']].map(([k, t]) => `<button type="button" data-s="${k}">${t}<i></i></button>`).join('')}</div>
      <div class="mm-rijen" tabindex="0" aria-label="Bestanden"></div></div>
    <div class="gk-bar"><span class="gk-label">Stappen: <b data-st>0</b></span><button type="button" class="btn" data-act="tip">${icon('sparkles', { size: 18 })} Tip</button></div>`;
  const $ = (s) => g.root.querySelector(s); const inp = $('input');
  const stap = () => { stappen += 1; $('[data-st]').textContent = stappen; };
  const lijst = () => files.filter((f) => (!zoek || f.naam.includes(zoek)) && (!filter || f.e === filter)).sort((a, b) => (a[sort[0]] > b[sort[0]] ? 1 : -1) * sort[1]);
  const paint = () => {
    const l = lijst();
    $('.mm-rijen').innerHTML = l.length ? l.map((f) => `<button type="button" class="mm-rij" data-n="${esc(f.naam)}">${plaatje(f.naam, 20)}<span>${esc(f.naam)}</span><span>${datum(f.dag)}</span><span>${maat(f.kb)}</span></button>`).join('') : '<p class="mm-leeg">Niets gevonden. Probeer een korter zoekwoord of zet het filter uit.</p>';
    g.root.querySelectorAll('[data-f]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.f === filter)));
    g.root.querySelectorAll('[data-s]').forEach((b) => { b.querySelector('i').textContent = b.dataset.s === sort[0] ? (sort[1] > 0 ? '▲' : '▼') : ''; });
  };
  const klok = () => { stopKlok = g.after(1000, () => { left -= 1; $('[data-d]').innerHTML = `<span class="gk-label">${left} seconden · Gevonden: ${gevonden}</span>`; if (left <= 0) einde(); else klok(); }); };
  const einde = () => { stopKlok?.(); g.finish({ score: gevonden, stars: Math.min(3, Math.floor(gevonden / 4)), titel: `${gevonden} bestanden gevonden`, tekst: 'De tijd is op. Elk bestand gaf je extra seconden. Bij 12 bestanden haal je drie sterren.' }); };
  const nieuw = () => {
    if (!eindeloos && n >= rondes) { g.finish({ score: Math.max(0, 100 - extra * 4 - mis * 8), stars: extra + mis * 2 <= 3 ? 3 : extra + mis * 2 <= 9 ? 2 : 1, titel: 'Jij vindt alles terug', tekst: extra ? `Je gebruikte ${extra} stappen meer dan nodig. Denk eerst: zoek ik op naam, op soort of op datum?` : 'Je deed elke opdracht in zo min mogelijk stappen.', geleerd: 'In Verkenner werkt het net zo: zoekvak rechtsboven, en klikken op een kolom om te sorteren.' }); return; }
    vraag = maakVraag(files); zoek = ''; filter = ''; sort = ['naam', 1]; stappen = 0; gezocht = false; inp.value = ''; $('[data-st]').textContent = 0; $('[data-v]').textContent = vraag.t; if (!eindeloos) $('[data-d]').innerHTML = dots(rondes, n); paint();
  };
  g.on(inp, 'input', () => { if (!gezocht) { gezocht = true; stap(); } zoek = inp.value.trim().toLowerCase(); paint(); });
  g.root.querySelectorAll('[data-f]').forEach((b) => g.on(b, 'click', () => { filter = filter === b.dataset.f ? '' : b.dataset.f; stap(); g.audio.play('click'); paint(); }));
  g.root.querySelectorAll('[data-s]').forEach((b) => g.on(b, 'click', () => { const k = b.dataset.s; const was = sort[0]; sort = was === k ? [k, -sort[1]] : [k, k === 'naam' ? 1 : -1]; if (was !== k) stap(); g.audio.play('click'); paint(); }));
  g.on($('[data-act="tip"]'), 'click', () => { extra += 1; g.hint(vraag.tip); });
  let bezig = false;
  g.on($('.mm-rijen'), 'click', (e) => {
    const b = e.target.closest('[data-n]'); if (!b || bezig) return;
    if (b.dataset.n === vraag.goed.naam) {
      bezig = true; const over = Math.max(0, stappen - vraag.best); extra += over; gevonden += 1; n += 1; left += 8; b.classList.add('is-raak');
      g.good(eindeloos ? '' : stappen === 0 ? 'Gevonden met alleen scrollen. Bij duizend bestanden lukt dat niet meer. Probeer het zoekvak.' : over ? `Gevonden. Het kon in ${vraag.best} ${vraag.best === 1 ? 'stap' : 'stappen'}.` : 'Gevonden, en sneller kan niet.', b);
      g.after(eindeloos ? 350 : 1100, () => { bezig = false; nieuw(); });
    } else { mis += 1; left -= 5; b.classList.add('gk-shake'); g.wrong('Dit is hem niet. Lees de opdracht nog eens: gaat het om de naam, het soort, de datum of de grootte?'); }
  });
  nieuw(); if (eindeloos) { $('[data-d]').innerHTML = `<span class="gk-label">${left} seconden</span>`; klok(); }
}

export default defineModule({ css: 'mappen-mayhem', levels: { starter, pro, master: (g) => zoeken(g), eindeloos: (g) => zoeken(g, { eindeloos: true }) } });
