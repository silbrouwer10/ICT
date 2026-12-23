// Pixelstudio: teken op 16 bij 16 pixels, maak beelden achter elkaar en speel ze af.
import { icon } from '../core/icons.js';
import { maakGif } from '../core/gif.js';

const N = 16; const MAX = 12;
export const PALET = ['#000000', '#ffffff', '#1b1e3c', '#7c5cff', '#3ddcff', '#1279b8', '#2f9e6b', '#c6f432', '#ffd43b', '#ff9f43', '#ff6b6b', '#c0304f', '#ff9ec7', '#8a5a2b', '#f1c49b', '#9aa0bd'];
const leeg = () => new Uint8Array(N * N);
const naarTekst = (b) => [...b].map((x) => x.toString(16)).join('');
const vanTekst = (t) => Uint8Array.from({ length: N * N }, (_, i) => parseInt(t[i] || '0', 16) || 0);
const verschil = (a, b) => a.reduce((s, x, i) => s + (x !== b[i] ? 1 : 0), 0);
const gevuld = (b) => b.some((x) => x);

export const uitdagingen = [
  { id: 'kleur', titel: 'Kleurrijk', tekst: 'Teken een figuur met minstens 4 kleuren.', gelukt: 'Mooi. De computer onthoudt per pixel alleen een kleurnummer.', check: (f) => f.some((b) => new Set([...b].filter((x) => x)).size >= 4 && [...b].filter((x) => x).length >= 30) },
  { id: 'beweeg', titel: 'Het beweegt', tekst: 'Maak 3 beelden die van elkaar verschillen.', gelukt: 'Hij leeft. Drie stilstaande beelden snel achter elkaar, en je hersenen zien beweging.', check: (f) => f.length >= 3 && f.every(gevuld) && new Set(f.map(naarTekst)).size >= 3 },
  { id: 'vloeiend', titel: 'Vloeiend', tekst: 'Maak 6 beelden met steeds een kleine verandering.', gelukt: 'Zo werken echte animatoren. Kleine stapjes maken een beweging vloeiend.', check: (f) => f.length >= 6 && f.every(gevuld) && f.slice(1).every((b, i) => { const v = verschil(b, f[i]); return v >= 2 && v <= 70; }) },
];

export function start(root, { store, meet, feedback }) {
  const oud = store.get('werk', null);
  let beelden = (oud?.beelden?.length ? oud.beelden.map(vanTekst) : [leeg()]); let nu = 0; let tempo = oud?.tempo || 6;
  let kleur = 3; let tool = 'pen'; let spiegel = false; let schim = true; let speelt = false; let terug = [];
  root.innerHTML = `
    <div class="px-teken"><canvas class="px-doek" width="512" height="512" tabindex="0" aria-label="Tekenvlak van 16 bij 16 pixels. Gebruik de pijltjes en de spatiebalk om met het toetsenbord te tekenen."></canvas></div>
    <div class="px-kant">
      <div class="px-tools" role="group" aria-label="Gereedschap">
        ${[['pen', 'pencil', 'Pen'], ['gum', 'x', 'Gum'], ['emmer', 'paintbrush', 'Vullen']].map(([t, i, l]) => `<button type="button" class="px-tool" data-tool="${t}">${icon(i, { size: 22 })}<span>${l}</span></button>`).join('')}
        <button type="button" class="px-tool" data-act="spiegel" aria-pressed="false">${icon('contrast', { size: 22 })}<span>Spiegel</span></button>
        <button type="button" class="px-tool" data-act="terug">${icon('undo-2', { size: 22 })}<span>Terug</span></button>
      </div>
      <div class="px-palet" role="group" aria-label="Kleuren">${PALET.slice(1).map((k, i) => `<button type="button" data-kleur="${i + 1}" style="--k:${k}" aria-label="Kleur ${i + 1}"></button>`).join('')}</div>
      <div class="px-voor"><canvas class="px-klein" width="160" height="160" aria-label="Voorbeeld van je animatie" role="img"></canvas>
        <div><button type="button" class="btn btn--primary" data-act="speel"></button>
        <label class="px-tempo">Snelheid<input type="range" min="1" max="12" value="${tempo}"></label></div></div>
      <p class="px-info"></p>
      <div class="px-acties"><button type="button" class="btn" data-act="gif">${icon('download', { size: 18 })} GIF</button><button type="button" class="btn" data-act="png">${icon('image', { size: 18 })} Plaatje</button><button type="button" class="btn btn--ghost" data-act="wis">${icon('trash', { size: 18 })} Wis alles</button></div>
    </div>
    <div class="px-film" role="group" aria-label="Beelden"></div>`;
  const $ = (s) => root.querySelector(s);
  const doek = $('.px-doek'); const c = doek.getContext('2d'); const klein = $('.px-klein').getContext('2d');
  const cursor = { x: 8, y: 8, aan: false };

  const plak = (ctx, b, s, alfa = 1) => { ctx.globalAlpha = alfa; b.forEach((k, i) => { if (k) { ctx.fillStyle = PALET[k]; ctx.fillRect((i % N) * s, Math.floor(i / N) * s, s, s); } }); ctx.globalAlpha = 1; };
  const teken = () => {
    const s = 32; c.clearRect(0, 0, 512, 512);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { c.fillStyle = (x + y) % 2 ? 'rgba(140,145,180,.16)' : 'rgba(140,145,180,.08)'; c.fillRect(x * s, y * s, s, s); }
    if (schim && nu > 0) plak(c, beelden[nu - 1], s, 0.22);
    plak(c, beelden[nu], s);
    if (spiegel) { c.strokeStyle = 'rgba(124,92,255,.8)'; c.lineWidth = 2; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(256, 0); c.lineTo(256, 512); c.stroke(); c.setLineDash([]); }
    if (cursor.aan) { c.strokeStyle = '#fff'; c.lineWidth = 4; c.strokeRect(cursor.x * s + 2, cursor.y * s + 2, s - 4, s - 4); c.strokeStyle = '#7c5cff'; c.lineWidth = 2; c.strokeRect(cursor.x * s + 2, cursor.y * s + 2, s - 4, s - 4); }
  };
  const toonKlein = (i) => { klein.clearRect(0, 0, 160, 160); plak(klein, beelden[i % beelden.length], 10); };
  const film = () => {
    $('.px-film').innerHTML = beelden.map((_, i) => `<button type="button" class="px-beeld" data-i="${i}" aria-pressed="${i === nu}" aria-label="Beeld ${i + 1}"><canvas width="64" height="64"></canvas><small>${i + 1}</small></button>`).join('')
      + (beelden.length < MAX ? `<button type="button" class="px-beeld px-plus" data-act="kopie">${icon('plus', { size: 24 })}<small>Volgend beeld</small></button>` : '')
      + (beelden.length > 1 ? `<button type="button" class="px-beeld px-plus" data-act="weg">${icon('trash', { size: 20 })}<small>Beeld ${nu + 1} weg</small></button>` : '');
    root.querySelectorAll('.px-beeld canvas').forEach((k, i) => plak(k.getContext('2d'), beelden[i], 4));
  };
  const knoppen = () => {
    root.querySelectorAll('[data-tool]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tool === tool)));
    root.querySelectorAll('[data-kleur]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.kleur) === kleur && tool !== 'gum')));
    $('[data-act="spiegel"]').setAttribute('aria-pressed', String(spiegel)); $('[data-act="terug"]').disabled = !terug.length;
    $('[data-act="speel"]').innerHTML = `${icon(speelt ? 'pause' : 'play', { size: 18 })} ${speelt ? 'Stop' : 'Speel af'}`;
    const n = beelden.length;
    $('.px-info').textContent = `${n} ${n === 1 ? 'beeld' : 'beelden'} van 256 pixels. Met 4 bits per pixel is dat ${n * 128} bytes. Een foto uit je telefoon is al gauw ${Math.round(3e6 / (n * 128)).toLocaleString('nl-NL')} keer zo groot.`;
  };
  let straks = null;
  const alles = () => { teken(); film(); knoppen(); toonKlein(nu); };
  const klaar = () => { alles(); clearTimeout(straks); straks = setTimeout(() => { store.set('werk', { beelden: beelden.map(naarTekst), tempo }); meet(beelden); }, 250); };
  const onthoud = () => { terug.push({ beelden: beelden.map((b) => b.slice()), nu }); if (terug.length > 40) terug.shift(); };

  const zet = (x, y) => {
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    const k = tool === 'gum' ? 0 : kleur; const b = beelden[nu];
    b[y * N + x] = k; if (spiegel) b[y * N + (N - 1 - x)] = k;
  };
  const vul = (x, y) => {
    const b = beelden[nu]; const van = b[y * N + x]; if (van === kleur) return;
    const rij = [[x, y]];
    while (rij.length) { const [p, q] = rij.pop(); if (p < 0 || q < 0 || p >= N || q >= N || b[q * N + p] !== van) continue; b[q * N + p] = kleur; rij.push([p + 1, q], [p - 1, q], [p, q + 1], [p, q - 1]); }
  };
  const plek = (e) => { const r = doek.getBoundingClientRect(); return [Math.floor(((e.clientX - r.left) / r.width) * N), Math.floor(((e.clientY - r.top) / r.height) * N)]; };
  let vorige = null;
  doek.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); doek.focus({ preventScroll: true }); cursor.aan = false; doek.setPointerCapture(e.pointerId); onthoud(); const [x, y] = plek(e); if (tool === 'emmer') { vul(x, y); klaar(); return; } vorige = [x, y]; zet(x, y); teken(); });
  doek.addEventListener('pointermove', (e) => {
    if (!vorige) return; const [x, y] = plek(e); const [a, b] = vorige; const n = Math.max(Math.abs(x - a), Math.abs(y - b), 1);
    for (let i = 1; i <= n; i++) zet(Math.round(a + ((x - a) * i) / n), Math.round(b + ((y - b) * i) / n));
    vorige = [x, y]; teken();
  });
  const los = () => { if (vorige) { vorige = null; klaar(); } };
  doek.addEventListener('pointerup', los); doek.addEventListener('pointercancel', los);
  doek.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (d) { e.preventDefault(); cursor.aan = true; cursor.x = (cursor.x + d[0] + N) % N; cursor.y = (cursor.y + d[1] + N) % N; teken(); }
    if (e.key === ' ') { e.preventDefault(); cursor.aan = true; onthoud(); if (tool === 'emmer') vul(cursor.x, cursor.y); else zet(cursor.x, cursor.y); klaar(); }
  });
  doek.addEventListener('blur', () => { cursor.aan = false; teken(); });

  let klok = null; let stap = 0;
  const speel = (aan) => { speelt = aan; clearInterval(klok); if (aan) klok = setInterval(() => toonKlein(stap++), 1000 / tempo); else toonKlein(nu); knoppen(); };
  $('.px-tempo input').addEventListener('input', (e) => { tempo = Number(e.target.value); if (speelt) speel(true); clearTimeout(straks); straks = setTimeout(() => store.set('werk', { beelden: beelden.map(naarTekst), tempo }), 300); });
  const bewaarBestand = (blob, naam) => { const url = URL.createObjectURL(blob); const a = Object.assign(document.createElement('a'), { href: url, download: naam }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000); };
  let wisKlaar = 0;
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.tool) { tool = d.tool; knoppen(); } else if (d.kleur) { kleur = Number(d.kleur); if (tool === 'gum') tool = 'pen'; knoppen(); } else if (d.i) { nu = Number(d.i); alles(); } else if (d.act === 'spiegel') { spiegel = !spiegel; teken(); knoppen(); } else if (d.act === 'terug') { const t = terug.pop(); if (t) { beelden = t.beelden; nu = t.nu; klaar(); } } else if (d.act === 'kopie') { onthoud(); beelden.splice(nu + 1, 0, beelden[nu].slice()); nu += 1; klaar(); } else if (d.act === 'weg') { onthoud(); beelden.splice(nu, 1); nu = Math.min(nu, beelden.length - 1); klaar(); } else if (d.act === 'speel') speel(!speelt);
    else if (d.act === 'wis') {
      if (Date.now() - wisKlaar > 3000) { wisKlaar = Date.now(); feedback.coach('Weet je het zeker? Klik nog een keer om alles te wissen.', { type: 'info', ms: 3000 }); return; }
      wisKlaar = 0; onthoud(); beelden = [leeg()]; nu = 0; klaar();
    } else if (d.act === 'gif' || d.act === 'png') {
      if (!beelden.some(gevuld)) { feedback.hint('Teken eerst iets. Een leeg bestand is ook zo saai.'); return; }
      if (d.act === 'gif') bewaarBestand(new Blob([maakGif(beelden, N, PALET, 20, Math.round(100 / tempo))], { type: 'image/gif' }), 'mijn-animatie.gif');
      else { const k = Object.assign(document.createElement('canvas'), { width: 320, height: 320 }); plak(k.getContext('2d'), beelden[nu], 20); k.toBlob((x) => bewaarBestand(x, 'mijn-plaatje.png')); }
    }
  });
  alles();
  return () => { clearInterval(klok); clearTimeout(straks); store.set('werk', { beelden: beelden.map(naarTekst), tempo }); };
}
