// Beatlab: een sequencer van 16 stappen. Elk vakje is 1 of 0. Geluid volgt het slot van de docent;
// zonder geluid blijft alles werken en zie je de beat lopen.
import { icon } from '../core/icons.js';

const S = 16;
const SPOREN = [
  { id: 'kick', naam: 'Kick', kleur: '#ff6b6b' }, { id: 'snare', naam: 'Snare', kleur: '#ffb547' }, { id: 'hat', naam: 'Hi-hat', kleur: '#ffd43b' }, { id: 'clap', naam: 'Klap', kleur: '#ff9ec7' },
  { id: 'n4', naam: 'La', kleur: '#c6f432', f: 440 }, { id: 'n3', naam: 'Sol', kleur: '#7af0c8', f: 392 }, { id: 'n2', naam: 'Mi', kleur: '#3ddcff', f: 329.63 }, { id: 'n1', naam: 'Re', kleur: '#5b9bff', f: 293.66 }, { id: 'n0', naam: 'Do', kleur: '#9b7bff', f: 261.63 },
];
const VOORBEELD = {
  Leeg: {}, Dance: { kick: '1000100010001000', snare: '0000100000001000', hat: '0010001000100010' },
  Hiphop: { kick: '1000000100100000', snare: '0000100000001000', hat: '1010101010101010' }, Rock: { kick: '1000001010000000', snare: '0000100000001000', hat: '1010101010101010' },
};
const uit = () => Object.fromEntries(SPOREN.map((s) => [s.id, '0'.repeat(S)]));
const tel = (r) => [...r].filter((x) => x === '1').length;

export const uitdagingen = [
  { id: 'vier', titel: 'Vier op de vloer', tekst: 'Zet de kick op stap 1, 5, 9 en 13. Voeg zelf nog een ander instrument toe.', gelukt: 'Dat is de basis van bijna alle dancemuziek. In code: 1000 1000 1000 1000.', check: (w) => [0, 4, 8, 12].every((i) => w.kick[i] === '1') && SPOREN.some((s) => s.id !== 'kick' && tel(w[s.id])) },
  { id: 'melodie', titel: 'Een melodie', tekst: 'Gebruik minstens 4 verschillende noten.', gelukt: 'Mooi. Deze vijf noten passen altijd bij elkaar. Dat heet een pentatonische ladder.', check: (w) => SPOREN.filter((s) => s.f && tel(w[s.id])).length >= 4 },
  { id: 'ruimte', titel: 'Minder is meer', tekst: 'Maak een track met 6 instrumenten of noten, maar met hooguit 30 vakjes aan.', gelukt: 'Goede muziek heeft stilte nodig. Een nul is dus net zo belangrijk als een één.', check: (w) => SPOREN.filter((s) => tel(w[s.id])).length >= 6 && SPOREN.reduce((n, s) => n + tel(w[s.id]), 0) <= 30 },
];

/** Speelt één klank op tijd t. Werkt voor live geluid en voor het maken van een bestand. */
function klank(ctx, doel, spoor, t) {
  const g = ctx.createGain(); g.connect(doel);
  const uitsterf = (v, d) => { g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); };
  if (spoor.f) { const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = spoor.f; o.connect(g); uitsterf(0.22, 0.38); o.start(t); o.stop(t + 0.4); return; }
  if (spoor.id === 'kick') { const o = ctx.createOscillator(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14); o.connect(g); uitsterf(0.7, 0.28); o.start(t); o.stop(t + 0.3); return; }
  const duur = { snare: 0.18, hat: 0.05, clap: 0.14 }[spoor.id];
  const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duur), ctx.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const bron = ctx.createBufferSource(); bron.buffer = buf; const f = ctx.createBiquadFilter(); f.type = spoor.id === 'clap' ? 'bandpass' : 'highpass'; f.frequency.value = { snare: 1200, hat: 7500, clap: 1700 }[spoor.id];
  bron.connect(f).connect(g); uitsterf({ snare: 0.4, hat: 0.2, clap: 0.6 }[spoor.id], duur); bron.start(t);
}
function wav(buf) {
  const d = buf.getChannelData(0); const v = new DataView(new ArrayBuffer(44 + d.length * 2)); const s = (p, t) => { for (let i = 0; i < 4; i++) v.setUint8(p + i, t.charCodeAt(i)); };
  s(0, 'RIFF'); v.setUint32(4, 36 + d.length * 2, true); s(8, 'WAVE'); s(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, buf.sampleRate, true); v.setUint32(28, buf.sampleRate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, d.length * 2, true);
  d.forEach((x, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x)) * 32767, true));
  return new Blob([v], { type: 'audio/wav' });
}

export function start(root, { store, meet, audio, feedback }) {
  const oud = store.get('werk', null);
  let werk = { ...uit(), ...(oud?.werk || VOORBEELD.Dance) }; let bpm = oud?.bpm || 110; let speelt = false; let stap = -1; let klok = null; let ctx = null;
  root.innerHTML = `
    <div class="bt-balk"><button type="button" class="btn btn--primary btn--lg" data-act="speel"></button>
      <label class="bt-tempo">Tempo <output>${bpm}</output><input type="range" min="60" max="180" value="${bpm}"></label>
      <div class="bt-voor" role="group" aria-label="Begin met een beat">${Object.keys(VOORBEELD).map((k) => `<button type="button" class="chip" data-voor="${k}">${k}</button>`).join('')}</div>
      <button type="button" class="btn" data-act="wav">${icon('download', { size: 18 })} Download</button></div>
    <p class="bt-stil" role="status"></p>
    <div class="bt-scroll"><div class="bt-raster">${SPOREN.map((s) => `<div class="bt-rij" data-s="${s.id}" style="--k:${s.kleur}"><b>${s.naam}</b>${Array.from({ length: S }, (_, i) => `<button type="button" class="bt-v ${i % 4 === 0 ? 'is-tel' : ''}" data-i="${i}" aria-label="${s.naam}, stap ${i + 1}"></button>`).join('')}<code></code></div>`).join('')}</div></div>
    <p class="px-info">Rechts zie je wat de computer onthoudt: een 1 is klank, een 0 is stilte.</p>`;
  const $ = (s) => root.querySelector(s);
  const verf = () => SPOREN.forEach((s) => { const r = $(`[data-s="${s.id}"]`); r.querySelectorAll('.bt-v').forEach((b, i) => b.setAttribute('aria-pressed', String(werk[s.id][i] === '1'))); r.querySelector('code').textContent = werk[s.id].replace(/(.{4})/g, '$1 ').trim(); });
  const stil = () => { $('.bt-stil').textContent = audio.muted ? 'Het geluid staat uit. Je beat loopt wel mee, dus je kunt gewoon bouwen. Download hem en luister thuis.' : ''; };
  const knop = () => { $('[data-act="speel"]').innerHTML = `${icon(speelt ? 'pause' : 'play', { size: 20 })} ${speelt ? 'Stop' : 'Speel af'}`; };
  let straks = null;
  const klaar = () => { verf(); clearTimeout(straks); straks = setTimeout(() => { store.set('werk', { werk, bpm }); meet(werk); }, 250); };
  const tik = () => {
    stap = (stap + 1) % S; stil();
    root.querySelectorAll('.bt-v.is-nu').forEach((b) => b.classList.remove('is-nu'));
    root.querySelectorAll(`.bt-v[data-i="${stap}"]`).forEach((b) => b.classList.add('is-nu'));
    if (!audio.muted) { ctx ||= new AudioContext(); if (ctx.state === 'suspended') ctx.resume(); SPOREN.forEach((s) => { if (werk[s.id][stap] === '1') klank(ctx, ctx.destination, s, ctx.currentTime + 0.01); }); }
  };
  // Zelfcorrigerende klok: setInterval loopt langzaam uit de maat.
  let volgende = 0;
  const loop = () => { tik(); volgende += 60000 / bpm / 4; if (volgende < performance.now() - 500) volgende = performance.now(); klok = setTimeout(loop, Math.max(0, volgende - performance.now())); };
  const speel = (aan) => { speelt = aan; clearTimeout(klok); if (aan) { stap = -1; volgende = performance.now(); loop(); } else root.querySelectorAll('.is-nu').forEach((b) => b.classList.remove('is-nu')); knop(); };

  let sleep = null;
  const zet = (b, w) => { const id = b.parentElement.dataset.s; const i = Number(b.dataset.i); werk[id] = werk[id].slice(0, i) + w + werk[id].slice(i + 1); };
  $('.bt-raster').addEventListener('pointerdown', (e) => { const b = e.target.closest('.bt-v'); if (!b) return; b.releasePointerCapture?.(e.pointerId); sleep = b.getAttribute('aria-pressed') === 'true' ? '0' : '1'; zet(b, sleep); klaar(); });
  $('.bt-raster').addEventListener('pointerover', (e) => { const b = e.target.closest('.bt-v'); if (sleep == null || !b || e.pointerType === 'touch') return; zet(b, sleep); klaar(); });
  const los = () => { sleep = null; }; addEventListener('pointerup', los);
  $('.bt-raster').addEventListener('keydown', (e) => { const b = e.target.closest('.bt-v'); if (!b) return; if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); zet(b, b.getAttribute('aria-pressed') === 'true' ? '0' : '1'); klaar(); } const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); b.parentElement.querySelector(`[data-i="${(Number(b.dataset.i) + d + S) % S}"]`).focus(); } });
  $('.bt-tempo input').addEventListener('input', (e) => { bpm = Number(e.target.value); $('.bt-tempo output').textContent = bpm; store.set('werk', { werk, bpm }); });
  root.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.act === 'speel') speel(!speelt);
    if (b.dataset.voor) { werk = { ...uit(), ...VOORBEELD[b.dataset.voor] }; klaar(); }
    if (b.dataset.act === 'wav') {
      if (!SPOREN.some((s) => tel(werk[s.id]))) { feedback.hint('Je track is nog leeg. Klik eerst een paar vakjes aan.'); return; }
      const per = 60 / bpm / 4; const maten = 4; const off = new OfflineAudioContext(1, Math.ceil(44100 * (per * S * maten + 0.5)), 44100);
      for (let m = 0; m < maten; m++) SPOREN.forEach((s) => { for (let i = 0; i < S; i++) if (werk[s.id][i] === '1') klank(off, off.destination, s, (m * S + i) * per); });
      const url = URL.createObjectURL(wav(await off.startRendering())); const a = Object.assign(document.createElement('a'), { href: url, download: 'mijn-beat.wav' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
    }
  });
  verf(); knop(); stil(); addEventListener('ictassen:geluid', stil);
  return () => { speel(false); clearTimeout(straks); store.set('werk', { werk, bpm }); removeEventListener('pointerup', los); removeEventListener('ictassen:geluid', stil); ctx?.close(); };
}
