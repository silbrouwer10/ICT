// Sneltoets Ninja: er komt een opdracht aanvliegen, jij slaat de goede sneltoets.
// Met een toetsenbord druk je echt op de toetsen. Op een tablet tik je ze aan.
// Leerdoel: sneller werken met sneltoetsen. Alleen toetsen die de browser ons laat opvangen:
// Ctrl+W, Ctrl+T en Ctrl+N doen dus niet mee, die zouden de pagina sluiten.

import { loop, clock, pick, shuffle, RONDE_SECONDEN } from '../engine.js';

const TOETSEN = [
  ['c', 'Kopieer deze tekst', 'Ctrl + C kopieert. De C is van copy.'],
  ['v', 'Plak wat je net kopieerde', 'Ctrl + V plakt. De V staat naast de C.'],
  ['x', 'Knip dit stukje eruit', 'Ctrl + X knipt. De X lijkt op een schaar.'],
  ['z', 'Oeps! Maak dat ongedaan', 'Ctrl + Z draait je laatste stap terug.'],
  ['s', 'Sla je werk op', 'Ctrl + S slaat op. De S is van save.'],
  ['a', 'Selecteer alles in één keer', 'Ctrl + A pakt alles. De A is van all.'],
  ['b', 'Maak dit woord vet', 'Ctrl + B maakt vet. De B is van bold.'],
  ['i', 'Zet dit schuin', 'Ctrl + I maakt cursief. De I is van italic.'],
  ['u', 'Onderstreep de titel', 'Ctrl + U onderstreept. De U is van underline.'],
  ['f', 'Zoek een woord op deze pagina', 'Ctrl + F zoekt. De F is van find.'],
  ['p', 'Print je verslag', 'Ctrl + P print. De P is van print.'],
  ['y', 'Toch wel! Doe die stap opnieuw', 'Ctrl + Y doet een stap opnieuw, na Ctrl + Z.'],
];
const uitleg = Object.fromEntries(TOETSEN.map(([k, , t]) => [k, t]));

export default {
  id: 'sneltoets-ninja',
  titel: 'Sneltoets Ninja',
  tagline: 'Sla de goede toetsen, voor de opdracht landt.',
  ic: 'keyboard',
  kleur: '--c-violet',
  leerdoel: 'Sneltoetsen',
  uitleg: 'Er valt een opdracht naar beneden. Druk op Ctrl met de goede letter, bijvoorbeeld Ctrl + C om te kopiëren. Op een Mac gebruik je Cmd. Geen toetsenbord? Tik de toets aan op het scherm.',

  create(stage, { audio, feedback, onEnd }) {
    const time = clock(RONDE_SECONDEN);
    let score = 0; let streak = 0; let raak = 0; let nu = null; let y = 0; let ended = false; let zak = []; const mis = new Map();
    stage.innerHTML = `
      <div class="ag-hud">
        <span class="ag-hud__score"><small>Score</small><b data-h="score">0</b></span>
        <span class="ag-hud__combo" data-h="combo"></span>
        <span class="ag-hud__lives bb-level" data-h="level">3 toetsen</span>
        <span class="ag-hud__time"><i data-h="bar"></i><b data-h="time">60</b></span>
      </div>
      <div class="sn"><div class="sn-lucht"><div class="sn-kaart" data-h="kaart"></div><div class="sn-lijn"></div></div>
        <div class="sn-toetsen" data-h="keys"></div></div>`;
    const $ = (k) => stage.querySelector(`[data-h="${k}"]`);
    const open = () => TOETSEN.slice(0, Math.min(TOETSEN.length, 4 + Math.floor(raak / 3) * 2));
    const paint = () => {
      $('score').textContent = score; $('combo').textContent = streak > 1 ? `${streak} op rij` : ''; $('combo').classList.toggle('on', streak > 1); $('level').textContent = `${open().length} toetsen`;
    };
    const keys = () => { $('keys').innerHTML = `<span class="sn-ctrl">Ctrl +</span>${[...open()].sort((a, b) => a[0].localeCompare(b[0])).map(([k]) => `<button type="button" data-k="${k}">${k.toUpperCase()}</button>`).join('')}`; };
    const nieuw = () => {
      if (!zak.length) zak = shuffle(open().filter((t) => t !== nu)); // elke toets komt langs voor er een terugkomt
      nu = zak.pop() || pick(open()); y = 0; $('kaart').textContent = nu[1]; $('kaart').className = 'sn-kaart';
    };
    const fout = (tekst) => { streak = 0; mis.set(nu[0], (mis.get(nu[0]) || 0) + 1); audio.play('fout'); feedback.coach(tekst, { type: 'fout', ms: 3200 }); };
    const sla = (k) => {
      if (!game.running || !nu) return;
      if (k === nu[0]) {
        raak += 1; streak += 1; score += 10 + Math.round((1 - y) * 10) + Math.min(streak, 10); time.add(0.6);
        audio.play('goed'); feedback.burst($('kaart'), 0, { count: 14 }); const n = open().length; nieuw(); if (open().length !== n || $('keys').children.length !== open().length + 1) { zak = []; keys(); }
      } else { fout(`${uitleg[k] ? `${uitleg[k]} Hier heb je een andere nodig.` : 'Die toets doet hier niets.'}`); $('kaart').classList.remove('mis'); void $('kaart').offsetWidth; $('kaart').classList.add('mis'); time.add(-1); }
      paint();
    };
    const onKey = (e) => {
      const k = e.key.toLowerCase();
      if (!(e.ctrlKey || e.metaKey)) { if (/^[a-z]$/.test(k) && uitleg[k] && game.running && !e.repeat) feedback.hint('Houd eerst Ctrl ingedrukt en druk dan op de letter.'); return; }
      if (uitleg[k] && !e.altKey && !e.shiftKey) { e.preventDefault(); if (!e.repeat) sla(k); }
    };
    const onTap = (e) => { const b = e.target.closest('[data-k]'); if (b) sla(b.dataset.k); };
    const end = () => {
      if (ended) return; ended = true; game.stop();
      const lastig = [...mis].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k]) => uitleg[k]);
      onEnd({ score, regels: [`${raak} sneltoetsen goed`, `${open().length} verschillende toetsen vrijgespeeld`], tips: lastig.length ? lastig : ['Gebruik ze ook in Word. Je hand blijft op het toetsenbord en dat scheelt elke dag tijd.'] });
    };
    const game = loop((dt) => {
      time.tick(dt); $('time').textContent = Math.ceil(time.left); $('bar').style.transform = `scaleX(${time.frac})`;
      if (time.left <= 0) { end(); return; }
      y += dt / Math.max(2.2, 5.5 - raak * 0.09); $('kaart').style.setProperty('--y', Math.min(1, y));
      if (y >= 1) { fout(uitleg[nu[0]]); nieuw(); paint(); }
    });
    addEventListener('keydown', onKey); stage.addEventListener('click', onTap);
    keys(); nieuw(); paint();
    return { start: () => game.start(), pause: () => game.stop(), resume: () => { if (!ended) game.start(); }, destroy() { game.stop(); removeEventListener('keydown', onKey); stage.removeEventListener('click', onTap); stage.innerHTML = ''; } };
  },
};
