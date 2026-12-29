// Gamestudio: bouw je eigen spel. Teken het level, kies de regels, speel het en deel het als één bestand.
// De spelmotor (speelGame) staat helemaal op zichzelf, zodat hij ook in het gedownloade bestand werkt.
import { icon } from '../core/icons.js';
import { esc, download } from '../core/ui.js';
import { classroomState } from '../core/classroom-live.js';
import { WERELDEN, wereldById, dingSVG, dingURL, voorkeur } from '../core/voorkeur.js';

const B = 20; const H = 11;
const TEGEL = [['0', 'Gum', 'leeg'], ['1', 'Blok', 'muur'], ['2', 'Speler', 'held'], ['3', 'Schat', 'ding'], ['4', 'Stekels', 'pijn'], ['5', 'Monster', 'monster'], ['6', 'Vlag', 'vlag']];
const REGEL = {
  ding: ['Als de speler een schat pakt, dan', { punt: 'komt er 1 punt bij', snel: 'komt er 1 punt bij en ga je sneller', hoog: 'komt er 1 punt bij en spring je hoger' }],
  pijn: ['Als de speler stekels raakt, dan', { leven: 'gaat er een leven af', begin: 'ga je terug naar het begin', punt: 'ben je 1 punt kwijt en stuiter je weg' }],
  monster: ['Als de speler een monster raakt, dan', { leven: 'gaat er een leven af', plet: 'verdwijnt het monster als je erop springt', punt: 'verdwijnt het monster voor 3 punten' }],
  vlag: ['Als de speler de vlag haalt, dan', { win: 'win je meteen', alles: 'win je alleen als je alles hebt verzameld' }],
};
const START = ['00000000000000000000', '00000000000000000000', '00000000000000000000', '00000000000000000000', '00000000000000300000', '00000000000001110000', '00000003000000000000', '00000011100000000000', '00000000000000000000', '02000000000400000060', '11111111111111111111'];

/** De spelmotor. Gebruikt niets van buiten deze functie. Geeft een stop-functie terug. */
export function speelGame(doek, spel, plaat, klaar, rem) {
  const c = doek.getContext('2d'); const B = 20; const H = 11; const S = 32; doek.width = B * S; doek.height = H * S;
  const beeld = new Image(); beeld.src = plaat; let kaart; let monsters; let held; let punten; let levens = spel.levens; let begin; let af = false; let boost; let totaal; let onschendbaar = 0; let frame = 0; const knop = {}; const boven = spel.modus === 'boven';
  const laad = () => { kaart = spel.kaart.map((r) => r.split('')); monsters = []; punten = 0; totaal = 0; boost = { snel: 0, hoog: 0 }; begin = { x: 1, y: 1 }; kaart.forEach((r, y) => r.forEach((t, x) => { if (t === '2') { begin = { x, y }; r[x] = '0'; } if (t === '5') { monsters.push({ x: x * S + 3, y: y * S + 5, v: 1.1 }); r[x] = '0'; } if (t === '3') totaal += 1; })); };
  const zet = () => { held = { x: begin.x * S + 5, y: begin.y * S + 4, vx: 0, vy: 0, grond: false }; onschendbaar = 50; };
  laad(); zet();
  const op = (x, y) => (kaart[Math.floor(y / S)] || [])[Math.floor(x / S)]; const dicht = (x, y) => x < 0 || x >= B * S || op(x, y) === '1'; const bw = 22; const bh = 27;
  const botst = (x, y) => [[0, 0], [bw, 0], [0, bh], [bw, bh], [0, bh / 2], [bw, bh / 2]].some(([a, b]) => dicht(x + a, y + b));
  const einde = (won) => { af = true; klaar({ won, punten, totaal }); };
  const leven = () => { if (onschendbaar > 0) return; levens -= 1; if (levens <= 0) einde(false); else zet(); };
  const raak = (regel) => { if (onschendbaar > 0) return; if (regel === 'leven') leven(); else if (regel === 'begin') zet(); else { punten = Math.max(0, punten - 1); held.vy = boven ? 0 : -7; onschendbaar = 40; } };
  const stap = () => {
    frame += 1; onschendbaar -= 1; const snel = (spel.snelheid + boost.snel) * 0.75 + 1.2; held.vx = (knop.rechts ? snel : 0) - (knop.links ? snel : 0);
    if (boven) held.vy = (knop.omlaag ? snel : 0) - (knop.omhoog ? snel : 0); else { held.vy = Math.min(11, held.vy + 0.55); if (knop.omhoog && held.grond) held.vy = -(8.4 + spel.sprong * 0.75 + boost.hoog); }
    if (!botst(held.x + held.vx, held.y)) held.x += held.vx; held.grond = false;
    const n = Math.ceil(Math.abs(held.vy)); for (let i = 0; i < n; i += 1) { const d = Math.sign(held.vy) * Math.min(1, Math.abs(held.vy)); if (botst(held.x, held.y + d)) { if (d > 0) held.grond = true; held.vy = 0; break; } held.y += d; }
    if (held.y > H * S + 40) { onschendbaar = 0; leven(); return; }
    [[4, 4], [18, 4], [4, 23], [18, 23]].forEach(([a, b]) => { const x = Math.floor((held.x + a) / S); const y = Math.floor((held.y + b) / S); const t = kaart[y] && kaart[y][x]; if (t === '3') { kaart[y][x] = '0'; punten += 1; if (spel.regels.ding === 'snel') boost.snel = Math.min(3, boost.snel + 0.5); if (spel.regels.ding === 'hoog') boost.hoog = Math.min(3, boost.hoog + 0.5); } else if (t === '4') raak(spel.regels.pijn); else if (t === '6' && (spel.regels.vlag === 'win' || !kaart.some((r) => r.includes('3')))) { if (!af) einde(true); } });
    monsters = monsters.filter((m) => { const nx = m.x + m.v; const rand = m.v > 0 ? nx + 26 : nx; if (dicht(rand, m.y + 12) || (!boven && !dicht(rand, m.y + 30))) m.v = -m.v; else m.x = nx; if (Math.abs(m.x - held.x) < 22 && Math.abs(m.y - held.y) < 25) { if (spel.regels.monster === 'punt') { punten += 3; return false; } if (spel.regels.monster === 'plet' && (boven || held.vy > 1.5) && held.y < m.y) { held.vy = -8; return false; } leven(); } return true; });
  };
  const teken = () => {
    const g = c.createLinearGradient(0, 0, 0, H * S); g.addColorStop(0, spel.lucht[0]); g.addColorStop(1, spel.lucht[1]); c.fillStyle = g; c.fillRect(0, 0, B * S, H * S);
    kaart.forEach((r, y) => r.forEach((t, x) => { const X = x * S; const Y = y * S; if (t === '1') { c.fillStyle = spel.blok; c.fillRect(X, Y, S, S); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(X, Y, S, 5); c.strokeStyle = 'rgba(0,0,0,.25)'; c.strokeRect(X + 0.5, Y + 0.5, S - 1, S - 1); } else if (t === '3') { const w = Math.sin(frame / 14 + x) * 2; if (beeld.complete && beeld.naturalWidth) c.drawImage(beeld, X + 2, Y + 2 + w, 28, 28); } else if (t === '4') { c.fillStyle = '#ff5a6b'; for (let i = 0; i < 3; i += 1) { c.beginPath(); c.moveTo(X + i * 10.6, Y + S); c.lineTo(X + 5.3 + i * 10.6, Y + 10); c.lineTo(X + 10.6 + i * 10.6, Y + S); c.fill(); } } else if (t === '6') { c.fillStyle = '#fff'; c.fillRect(X + 6, Y + 2, 4, S - 2); c.fillStyle = '#c6f432'; c.beginPath(); c.moveTo(X + 10, Y + 3); c.lineTo(X + 29, Y + 10); c.lineTo(X + 10, Y + 17); c.fill(); } }));
    monsters.forEach((m) => { c.fillStyle = '#8a3ffc'; c.beginPath(); c.arc(m.x + 13, m.y + 13, 13, Math.PI, 0); c.lineTo(m.x + 26, m.y + 27); c.lineTo(m.x, m.y + 27); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(m.x + 8, m.y + 12, 4, 0, 7); c.arc(m.x + 18, m.y + 12, 4, 0, 7); c.fill(); c.fillStyle = '#16182e'; c.fillRect(m.x + 7 + m.v, m.y + 11, 3, 3); c.fillRect(m.x + 17 + m.v, m.y + 11, 3, 3); });
    if (onschendbaar < 1 || frame % 8 < 5) { const { x, y } = held; c.fillStyle = '#ffd43b'; c.fillRect(x, y, bw, bh); c.fillStyle = '#16182e'; const k = held.vx < 0 ? -3 : held.vx > 0 ? 3 : 0; c.fillRect(x + 5 + k, y + 7, 4, 6); c.fillRect(x + 13 + k, y + 7, 4, 6); c.fillRect(x + 6 + k, y + 18, 10, 3); }
    c.font = '700 16px sans-serif'; c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(6, 6, 210, 26); c.fillStyle = '#fff'; c.fillText(`Punten ${punten}   Levens ${Math.max(0, levens)}`, 14, 25);
  };
  const T = { ArrowLeft: 'links', a: 'links', ArrowRight: 'rechts', d: 'rechts', ArrowUp: 'omhoog', w: 'omhoog', ' ': 'omhoog', ArrowDown: 'omlaag', s: 'omlaag' };
  const toets = (e) => { const k = T[e.key]; if (!k || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return; e.preventDefault(); knop[k] = e.type === 'keydown'; }; addEventListener('keydown', toets); addEventListener('keyup', toets);
  let loop = 0; let vorige = 0; let over = 0; const lus = (nu) => { if (af) return; loop = requestAnimationFrame(lus); if (rem && rem()) { vorige = nu; return; } over = Math.min(100, over + nu - (vorige || nu)); vorige = nu; while (over >= 1000 / 60 && !af) { stap(); over -= 1000 / 60; } teken(); }; loop = requestAnimationFrame(lus);
  return { knop, stop() { af = true; cancelAnimationFrame(loop); removeEventListener('keydown', toets); removeEventListener('keyup', toets); } };
}

const tel = (kaart, t) => kaart.join('').split(t).length - 1;
export const uitdagingen = [
  { id: 'speelbaar', titel: 'Het werkt', tekst: 'Maak een eigen level met 3 schatten en 1 monster. Haal zelf de vlag.', gelukt: 'Je eerste game. Een maker speelt zijn eigen level altijd als eerste uit.', check: (x) => x.gewonnen && x.anders && tel(x.spel.kaart, '3') >= 3 && tel(x.spel.kaart, '5') >= 1 },
  { id: 'regels', titel: 'Jouw regels', tekst: 'Verander 2 als-dan-regels en win daarna nog een keer.', gelukt: 'Als dit, dan dat. Zo beslist elke game wat er gebeurt.', check: (x) => x.gewonnen && Object.entries(x.spel.regels).filter(([k, v]) => v !== BEGIN.regels[k]).length >= 2 },
  { id: 'testen', titel: 'Testen en verbeteren', tekst: 'Test 4 versies van je level en win er een met stekels en 5 schatten.', gelukt: 'Maken, testen, aanpassen. Bij grote games gaat dat jaren zo door.', check: (x) => x.gewonnen && x.versies >= 4 && tel(x.spel.kaart, '4') >= 1 && tel(x.spel.kaart, '3') >= 5 },
];
const BEGIN = { kaart: START, modus: 'zij', snelheid: 3, sprong: 3, levens: 3, regels: { ding: 'punt', pijn: 'leven', monster: 'leven', vlag: 'win' } };
const LUCHT = [['Dag', ['#5db7f0', '#c9ecff'], '#4d8f4a'], ['Avond', ['#ff8a5c', '#6a2f7a'], '#5b3560'], ['Nacht', ['#101540', '#3a2f86'], '#5566c9'], ['Ruimte', ['#05030f', '#24104f'], '#8a93b8']];
const KNOP = [['links', 'arrow-left', 'Links'], ['omhoog', 'chevron-right', 'Omhoog'], ['omlaag', 'chevron-right', 'Omlaag'], ['rechts', 'arrow-right', 'Rechts']];
const geldig = (w) => Array.isArray(w?.kaart) && w.kaart.length === H && w.kaart.every((r) => typeof r === 'string' && r.length === B);

export function start(root, { store, meet, feedback }) {
  const oud = store.get('werk', null); const kopie = (x) => JSON.parse(JSON.stringify(x));
  let werk = { hobby: voorkeur().hobbys[0] || 'gamen', lucht: 2, naam: 'Mijn game', ...kopie(BEGIN), ...(geldig(oud) ? oud : {}) }; if (!wereldById.has(werk.hobby)) werk.hobby = 'gamen';
  let tool = '1'; let spel = null; let terug = []; const versies = new Set(store.get('versies', []));
  root.innerHTML = `
    <div class="gs-veld"><canvas class="gs-doek" width="640" height="352" tabindex="0" aria-label="Je level van 20 bij 11 vakjes. Teken met de muis, of met de pijltjes en de spatiebalk."></canvas>
      <div class="gs-pad" hidden>${KNOP.map(([k, i, l]) => `<button type="button" class="gs-pad__${k}" data-pad="${k}" aria-label="${l}">${icon(i, { size: 30 })}</button>`).join('')}</div>
      <div class="px-acties"><button type="button" class="btn btn--primary btn--lg" data-act="speel"></button><button type="button" class="btn" data-act="terug">${icon('undo-2', { size: 18 })} Terug</button><button type="button" class="btn" data-act="save">${icon('download', { size: 18 })} Download je game</button><button type="button" class="btn btn--ghost" data-act="wis">${icon('trash', { size: 18 })} Leeg level</button></div></div>
    <div class="gs-kant"><div class="px-tools" role="group" aria-label="Bouwstenen">${TEGEL.map(([t, l, k]) => `<button type="button" class="px-tool" data-tegel="${t}"><span class="gs-ic gs-ic--${k}">${t === '0' ? icon('x', { size: 24 }) : ''}</span><span>${l}</span></button>`).join('')}</div>
      <label class="gs-rij">Naam<input class="field" data-w="naam" maxlength="24"></label>
      <div class="gs-twee"><label class="gs-rij">Hobby<select class="field" data-w="hobby">${WERELDEN.map((w) => `<option value="${w.id}">${esc(w.label)}</option>`).join('')}</select></label><label class="gs-rij">Sfeer<select class="field" data-w="lucht">${LUCHT.map((l, i) => `<option value="${i}">${l[0]}</option>`).join('')}</select></label></div>
      <label class="gs-rij">Soort game<select class="field" data-w="modus"><option value="zij">Springen, van opzij</option><option value="boven">Doolhof, van boven</option></select></label>
      <div class="gs-twee">${[['snelheid', 'Snelheid', 1, 6], ['sprong', 'Springkracht', 1, 6], ['levens', 'Levens', 1, 5]].map(([k, l, a, b]) => `<label class="gs-rij">${l}<input type="range" data-w="${k}" min="${a}" max="${b}"></label>`).join('')}</div>
      <fieldset class="gs-regels"><legend>De regels van jouw game</legend>${Object.entries(REGEL).map(([k, [t, o]]) => `<label>${t}<select class="field" data-regel="${k}">${Object.entries(o).map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></label>`).join('')}</fieldset></div>`;
  const $ = (s) => root.querySelector(s); const doek = $('.gs-doek'); const c = doek.getContext('2d'); const cur = { x: 2, y: 8, aan: false }; let plaatje = new Image();
  const invoer = () => { root.querySelectorAll('[data-w]').forEach((i) => { i.value = werk[i.dataset.w]; }); root.querySelectorAll('[data-regel]').forEach((s) => { s.value = werk.regels[s.dataset.regel]; }); };
  const nieuwPlaatje = () => { plaatje = new Image(); plaatje.onload = teken; plaatje.src = dingURL(werk.hobby); $('.gs-ic--ding').innerHTML = dingSVG(werk.hobby, 30); };
  function teken() {
    if (spel) return; const [, l, blok] = LUCHT[werk.lucht] || LUCHT[0]; doek.width = 640; doek.height = 352; const g = c.createLinearGradient(0, 0, 0, 352); g.addColorStop(0, l[0]); g.addColorStop(1, l[1]); c.fillStyle = g; c.fillRect(0, 0, 640, 352); c.strokeStyle = 'rgba(255,255,255,.18)'; for (let x = 0; x <= B; x += 1) { c.beginPath(); c.moveTo(x * 32, 0); c.lineTo(x * 32, 352); c.stroke(); } for (let y = 0; y <= H; y += 1) { c.beginPath(); c.moveTo(0, y * 32); c.lineTo(640, y * 32); c.stroke(); }
    werk.kaart.forEach((r, y) => [...r].forEach((t, x) => { const X = x * 32; const Y = y * 32; if (t === '1') { c.fillStyle = blok; c.fillRect(X + 1, Y + 1, 30, 30); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(X + 1, Y + 1, 30, 5); } if (t === '2') { c.fillStyle = '#ffd43b'; c.fillRect(X + 5, Y + 4, 22, 27); c.fillStyle = '#16182e'; c.fillRect(X + 11, Y + 11, 4, 6); c.fillRect(X + 18, Y + 11, 4, 6); } if (t === '3' && plaatje.complete && plaatje.naturalWidth) c.drawImage(plaatje, X + 2, Y + 2, 28, 28); if (t === '4') { c.fillStyle = '#ff5a6b'; for (let i = 0; i < 3; i += 1) { c.beginPath(); c.moveTo(X + i * 10.6, Y + 32); c.lineTo(X + 5.3 + i * 10.6, Y + 10); c.lineTo(X + 10.6 + i * 10.6, Y + 32); c.fill(); } } if (t === '5') { c.fillStyle = '#8a3ffc'; c.beginPath(); c.arc(X + 16, Y + 18, 13, Math.PI, 0); c.lineTo(X + 29, Y + 32); c.lineTo(X + 3, Y + 32); c.fill(); c.fillStyle = '#fff'; c.fillRect(X + 9, Y + 14, 5, 6); c.fillRect(X + 18, Y + 14, 5, 6); } if (t === '6') { c.fillStyle = '#fff'; c.fillRect(X + 6, Y + 2, 4, 30); c.fillStyle = '#c6f432'; c.beginPath(); c.moveTo(X + 10, Y + 3); c.lineTo(X + 29, Y + 10); c.lineTo(X + 10, Y + 17); c.fill(); } }));
    if (cur.aan) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(cur.x * 32 + 2, cur.y * 32 + 2, 28, 28); c.lineWidth = 1; }
  }
  const knoppen = () => { root.querySelectorAll('[data-tegel]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tegel === tool))); $('[data-act=speel]').innerHTML = `${icon(spel ? 'pencil' : 'play', { size: 20 })} ${spel ? 'Terug naar bouwen' : 'Speel je game'}`; $('[data-act=terug]').disabled = !terug.length || Boolean(spel); $('.gs-pad').hidden = !spel; $('.gs-pad').classList.toggle('is-boven', werk.modus === 'boven'); };
  const bewaar = () => store.set('werk', werk);
  const zet = (x, y) => { if (x < 0 || y < 0 || x >= B || y >= H) return; const k = werk.kaart.map((r) => [...r]); if (tool === '2' || tool === '6') k.forEach((r) => r.forEach((t, i) => { if (t === tool) r[i] = '0'; })); k[y][x] = tool; werk.kaart = k.map((r) => r.join('')); teken(); };
  const plek = (e) => { const r = doek.getBoundingClientRect(); return [Math.floor(((e.clientX - r.left) / r.width) * B), Math.floor(((e.clientY - r.top) / r.height) * H)]; }; const onthoud = () => { terug.push(werk.kaart); if (terug.length > 40) terug.shift(); }; let sleep = false;
  doek.addEventListener('pointerdown', (e) => { if (spel || e.button) return; e.preventDefault(); doek.focus({ preventScroll: true }); doek.setPointerCapture(e.pointerId); cur.aan = false; onthoud(); sleep = true; zet(...plek(e)); }); doek.addEventListener('pointermove', (e) => { if (sleep) zet(...plek(e)); }); const los = () => { if (sleep) { sleep = false; bewaar(); knoppen(); } }; doek.addEventListener('pointerup', los); doek.addEventListener('pointercancel', los);
  doek.addEventListener('keydown', (e) => { if (spel) return; const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { e.preventDefault(); cur.aan = true; cur.x = (cur.x + d[0] + B) % B; cur.y = (cur.y + d[1] + H) % H; teken(); } if (e.key === ' ') { e.preventDefault(); cur.aan = true; onthoud(); zet(cur.x, cur.y); bewaar(); knoppen(); } });
  const pakket = () => ({ kaart: werk.kaart, modus: werk.modus, snelheid: Number(werk.snelheid), sprong: Number(werk.sprong), levens: Number(werk.levens), regels: werk.regels, lucht: LUCHT[werk.lucht][1], blok: LUCHT[werk.lucht][2] });
  const stopSpel = () => { spel?.stop(); spel = null; teken(); knoppen(); };
  const speel = () => {
    if (!tel(werk.kaart, '2') || !tel(werk.kaart, '6')) { feedback.hint(tel(werk.kaart, '2') ? 'Zet nog een vlag neer. Zonder vlag kan niemand winnen.' : 'Zet eerst een speler in je level.'); return; }
    const deze = JSON.stringify([werk.kaart, werk.regels, werk.modus, werk.snelheid, werk.sprong]); versies.add([...deze].reduce((h, x) => (h * 31 + x.charCodeAt(0)) | 0, 7)); store.set('versies', [...versies].slice(-20));
    const bewaard = kopie(werk); spel = speelGame(doek, pakket(), dingURL(werk.hobby), ({ won, punten, totaal }) => {
      feedback.coach(won ? `Uitgespeeld met ${punten} ${punten === 1 ? 'punt' : 'punten'}. Was het te makkelijk, te moeilijk of precies goed?` : 'Af. Is je level te moeilijk of ging jij te snel? Pas iets aan en test opnieuw.', { type: won ? 'goed' : 'info', ms: 6000 });
      setTimeout(stopSpel, 700); if (won) meet({ gewonnen: true, spel: bewaard, versies: versies.size, anders: bewaard.kaart.join() !== START.join(), totaal });
    }, () => Boolean(classroomState().paused)); doek.focus({ preventScroll: true }); knoppen();
  };
  root.addEventListener('input', (e) => { const t = e.target; if (t.dataset.w) { werk[t.dataset.w] = ['snelheid', 'sprong', 'levens', 'lucht'].includes(t.dataset.w) ? Number(t.value) : t.value; if (t.dataset.w === 'hobby') nieuwPlaatje(); } if (t.dataset.regel) werk.regels[t.dataset.regel] = t.value; if (spel) stopSpel(); teken(); bewaar(); });
  const pad = (e) => { const b = e.target.closest?.('[data-pad]'); if (b && spel) { e.preventDefault(); spel.knop[b.dataset.pad] = e.type === 'pointerdown'; } }; ['pointerdown', 'pointerup', 'pointerleave', 'pointercancel'].forEach((t) => root.querySelectorAll('[data-pad]').forEach((b) => b.addEventListener(t, pad)));
  let wis = 0;
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.tegel) { tool = d.tegel; if (spel) stopSpel(); knoppen(); } else if (d.act === 'speel') { if (spel) stopSpel(); else speel(); } else if (d.act === 'terug') { const k = terug.pop(); if (k) { werk.kaart = k; teken(); bewaar(); knoppen(); } }
    else if (d.act === 'wis') { if (Date.now() - wis > 3000) { wis = Date.now(); feedback.coach('Weet je het zeker? Klik nog een keer om het level leeg te maken.', { type: 'info', ms: 3000 }); return; } wis = 0; if (spel) stopSpel(); onthoud(); werk.kaart = [...Array.from({ length: H - 1 }, () => '0'.repeat(B)), '1'.repeat(B)]; teken(); bewaar(); knoppen(); }
    else if (d.act === 'save') { download('mijn-game.html', bestand(werk, pakket()), 'text/html'); feedback.coach('Gedownload. Dubbelklik op het bestand en je game start, ook zonder internet.', { type: 'goed', ms: 6000 }); }
  });
  invoer(); nieuwPlaatje(); teken(); knoppen();
  return () => { spel?.stop(); spel = null; bewaar(); };
}

/** Eén los HTML-bestand met de game erin. */
export function bestand(werk, pakket) {
  const veilig = (x) => JSON.stringify(x).replace(/</g, '\\u003c');
  return `<!DOCTYPE html>\n<html lang="nl">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${esc(werk.naam)}</title>\n<style>body{margin:0;min-height:100vh;display:grid;place-content:center;justify-items:center;gap:14px;background:#0a0c16;color:#fff;font-family:sans-serif}canvas{width:min(96vw,960px);border-radius:12px}button{padding:14px 26px;border:0;border-radius:12px;background:#7c5cff;color:#fff;font:700 18px sans-serif}</style>\n</head>\n<body>\n<h1>${esc(werk.naam)}</h1>\n<canvas id="doek"></canvas>\n<p id="tekst">Gebruik de pijltjes op je toetsenbord.</p>\n<button id="opnieuw">Opnieuw</button>\n<script>\nconst speelGame = ${speelGame.toString()};\nconst spel = ${veilig(pakket)};\nconst plaat = ${veilig(dingURL(werk.hobby))};\nlet nu;\nfunction start() { if (nu) nu.stop(); document.getElementById('tekst').textContent = 'Gebruik de pijltjes op je toetsenbord.'; nu = speelGame(document.getElementById('doek'), spel, plaat, function (u) { document.getElementById('tekst').textContent = u.won ? 'Gewonnen met ' + u.punten + ' punten!' : 'Af. Probeer het nog eens.'; }); }\ndocument.getElementById('opnieuw').onclick = function () { this.blur(); start(); };\nstart();\n</script>\n</body>\n</html>`;
}
