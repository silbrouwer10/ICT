// Bit Blitz: zet de lampjes aan zodat ze samen het doelgetal maken. Een computer rekent zo met
// alleen nullen en enen. Hoe sneller je bent, hoe meer bonustijd. Begint met 4 bits, groeit naar 8.
// Leerdoel: binaire getallen (hoe een computer informatie opslaat).

import { loop, clock, rand, RONDE_SECONDEN } from '../engine.js';

export default {
  id: 'bit-blitz',
  titel: 'Bit Blitz',
  tagline: 'Maak het getal met nullen en enen.',
  ic: 'binary',
  kleur: '--c-volt',
  leerdoel: 'Binair tellen',
  uitleg: 'Elk lampje is een bit met een eigen waarde. Zet lampjes aan tot ze samen het doelgetal maken. Tip: begin bij het grootste lampje dat nog past. Toetsen 1 tot 8 werken ook.',

  create(stage, { audio, feedback, onEnd }) {
    const time = clock(RONDE_SECONDEN);
    let bits = 4; let target = 0; let on = 0; let score = 0; let streak = 0; let solved = 0; let since = 0; let ended = false; let snel = 0;
    stage.innerHTML = `
      <div class="ag-hud">
        <span class="ag-hud__score"><small>Score</small><b data-h="score">0</b></span>
        <span class="ag-hud__combo" data-h="combo"></span>
        <span class="ag-hud__lives bb-level" data-h="level"></span>
        <span class="ag-hud__time"><i data-h="bar"></i><b data-h="time">60</b></span>
      </div>
      <div class="bb">
        <div class="bb-target"><small>Maak dit getal</small><b data-h="target">0</b></div>
        <div class="bb-lamps" data-h="lamps"></div>
        <div class="bb-sum"><span data-h="sum">0</span><small data-h="binary">0000</small></div>
        <button type="button" class="btn btn--ghost bb-skip" data-h="skip">Overslaan (-3 s)</button>
      </div>`;
    const $ = (k) => stage.querySelector(`[data-h="${k}"]`);
    const values = () => Array.from({ length: bits }, (_, i) => 2 ** (bits - 1 - i));
    const sum = () => values().reduce((a, v, i) => a + ((on >> (bits - 1 - i)) & 1) * v, 0);

    const newTarget = () => {
      if (solved >= 4 && bits < 6) bits = 6;
      if (solved >= 9 && bits < 8) bits = 8;
      const max = 2 ** bits - 1;
      const prev = target;
      on = 0; since = 0;
      do { target = Math.round(rand(1, max)); } while (target === prev);
      paintLamps(true);
    };
    const paintLamps = (fresh) => {
      $('lamps').style.setProperty('--n', bits);
      $('lamps').innerHTML = values().map((v, i) => {
        const lit = (on >> (bits - 1 - i)) & 1;
        return `<button type="button" class="bb-lamp ${lit ? 'on' : ''} ${fresh ? 'fresh' : ''}" data-i="${i}" aria-pressed="${Boolean(lit)}" aria-label="Bit met waarde ${v}">
          <span class="bb-lamp__bulb"></span><b>${v}</b><small>${lit ? 1 : 0}</small></button>`;
      }).join('');
      paint();
    };
    const paint = () => {
      const s = sum();
      $('target').textContent = target;
      $('sum').textContent = s;
      $('sum').className = s > target ? 'over' : s === target ? 'ok' : '';
      $('binary').textContent = on.toString(2).padStart(bits, '0');
      $('score').textContent = score;
      $('combo').textContent = streak > 1 ? `${streak} op rij` : '';
      $('combo').classList.toggle('on', streak > 1);
      $('level').textContent = `${bits} bits`;
    };
    const paintTime = () => { $('time').textContent = Math.ceil(time.left); $('bar').style.transform = `scaleX(${time.frac})`; };

    const toggle = (i) => {
      if (!game.running || i >= bits) return;
      on ^= 1 << (bits - 1 - i);
      audio.play('click');
      const lamp = $('lamps').children[i];
      const lit = (on >> (bits - 1 - i)) & 1;
      lamp.classList.toggle('on', Boolean(lit)); lamp.classList.remove('fresh'); lamp.setAttribute('aria-pressed', String(Boolean(lit)));
      lamp.querySelector('small').textContent = lit ? 1 : 0;
      paint();
      if (sum() === target) {
        solved++; streak++;
        const bonus = since < 4 ? 3 : since < 8 ? 1 : 0;
        if (bonus === 3) snel++;
        time.add(bonus);
        const gain = 10 * bits / 4 * Math.min(streak, 5) | 0;
        score += gain;
        audio.play('goed');
        const r = $('target').getBoundingClientRect();
        feedback.burst(r.left + r.width / 2, r.top + r.height / 2, { count: 22, colors: ['--c-volt', '--c-cyan'] });
        $('target').parentElement.classList.remove('pop'); void $('target').offsetWidth; $('target').parentElement.classList.add('pop');
        setTimeout(() => { if (!ended) newTarget(); }, 260);
      } else if (sum() > target) streak = 0;
    };
    const onClick = (e) => { const b = e.target.closest('.bb-lamp'); if (b) toggle(Number(b.dataset.i)); };
    const onKey = (e) => { const n = Number(e.key); if (n >= 1 && n <= 8) { e.preventDefault(); toggle(n - 1); } };
    stage.addEventListener('click', onClick);
    addEventListener('keydown', onKey);
    $('skip').addEventListener('click', () => { if (!game.running) return; time.add(-3); streak = 0; newTarget(); });

    const end = () => {
      if (ended) return; ended = true; game.stop();
      onEnd({
        score,
        regels: [`${solved} getallen gemaakt`, `${snel} keer supersnel (binnen 4 seconden)`, `Je kwam tot ${bits} bits: getallen tot ${2 ** bits - 1}`],
        tips: [
          'Begin altijd bij het grootste lampje dat nog in het getal past. Zo vind je het in één keer.',
          bits >= 8 ? 'Met 8 bits (1 byte) kun je 256 verschillende getallen maken: 0 tot en met 255.' : 'Elk lampje is twee keer zoveel waard als het lampje rechts ervan.',
        ],
      });
    };
    const game = loop((dt) => { since += dt; if (time.tick(dt) <= 0) { paintTime(); end(); return; } paintTime(); });
    newTarget();
    paintTime();
    return {
      start: () => game.start(),
      pause: () => game.stop(),
      resume: () => { if (!ended) game.start(); },
      destroy: () => { game.stop(); removeEventListener('keydown', onKey); },
    };
  },
};
