// Firewall Frenzy: jij bent de firewall. Pakketjes razen van het internet naar jouw netwerk.
// Tik de gevaarlijke weg (malware, nepbestanden), laat de gewone door. Drie schilden, zestig seconden.
// Leerdoel: malware herkennen aan signalen zoals .exe, dubbele extensies en "gratis".

import { loop, clock, fitCanvas, particles, cssColor, roundRect, rand, pick, reducedMotion, RONDE_SECONDEN } from '../engine.js';

const SLECHT = [
  { t: 'gratis-vbucks.exe', w: 'Gratis iets in een .exe-bestand? Klassieke lokkertje voor malware.' },
  { t: 'LOVE-LETTER.txt.vbs', w: 'Dubbele extensie: het lijkt tekst, maar .vbs is een programma. Net als de ILOVEYOU-worm.' },
  { t: 'robux-generator.exe', w: 'Robux-generators bestaan niet. Het is een Trojaans paard.' },
  { t: 'factuur.pdf.exe', w: 'Het eindigt op .exe, dus het is een programma, geen pdf.' },
  { t: 'keylogger.js', w: 'Een keylogger is spyware: hij kijkt mee met wat je typt.' },
  { t: 'losgeld.lock', w: 'Ransomware zet je bestanden op slot en vraagt losgeld.' },
  { t: 'bot-opdracht', w: 'Een bot wacht op opdrachten van criminelen.' },
  { t: 'crack-minecraft.exe', w: 'Gekraakte games van onbekende sites zitten vaak vol malware.' },
  { t: 'WIN-iPhone.zip', w: 'Te mooi om waar te zijn. In zo\'n zip zit vaak malware.' },
  { t: 'ping x 9999', w: 'Duizenden verzoeken tegelijk: zo werkt een DDoS-aanval.' },
  { t: 'wachtwoord-stealer', w: 'Spyware die je wachtwoorden steelt.' },
  { t: 'skin-hack.scr', w: '.scr is een programma dat zich voordoet als schermbeveiliging.' },
];
const GOED = ['foto.jpg', 'verslag.docx', 'presentatie.pptx', 'Windows-update', 'muziek.mp3', 'rooster.pdf', 'bericht mentor', 'huiswerk.xlsx', 'video.mp4', 'cijfer Somtoday', 'game-update', 'mail van opa'];

export default {
  id: 'firewall-frenzy',
  titel: 'Firewall Frenzy',
  tagline: 'Jij bent de firewall. Hou de malware tegen.',
  ic: 'shield-check',
  kleur: '--c-coral',
  leerdoel: 'Malware herkennen',
  uitleg: 'Tik op gevaarlijke pakketjes voordat ze je netwerk bereiken. Laat gewone bestanden door. Let op .exe, dubbele extensies en dingen die gratis lijken.',

  create(stage, { audio, onEnd }) {
    stage.innerHTML = `
      <div class="ag-hud">
        <span class="ag-hud__score"><small>Score</small><b data-h="score">0</b></span>
        <span class="ag-hud__combo" data-h="combo"></span>
        <span class="ag-hud__lives" data-h="lives"></span>
        <span class="ag-hud__time"><i data-h="bar"></i><b data-h="time">60</b></span>
      </div>
      <canvas class="ag-canvas ff-canvas" aria-label="Firewall Frenzy speelveld. Tik op gevaarlijke pakketjes."></canvas>`;
    const canvas = stage.querySelector('canvas');
    const $ = (k) => stage.querySelector(`[data-h="${k}"]`);
    const { ctx, size, destroy: unfit } = fitCanvas(canvas);
    const fx = particles();
    const time = clock(RONDE_SECONDEN);
    let packets = []; let spawnIn = 0.6; let score = 0; let combo = 1; let lives = 3; let shake = 0; let flash = 0; let t = 0;
    let gestopt = 0; let doorgelaten = 0; let fouten = 0; const gemist = []; let ended = false;
    const kleur = {};
    const readColors = () => Object.assign(kleur, { coral: cssColor('--c-coral'), volt: cssColor('--c-volt'), amber: cssColor('--c-amber'), cyan: cssColor('--c-cyan'), violet: cssColor('--c-violet'), text: cssColor('--text'), dim: cssColor('--text-faint'), s2: cssColor('--surface-2'), s3: cssColor('--surface-3') });
    readColors();

    const paintHud = () => {
      $('score').textContent = score;
      $('combo').textContent = combo > 1 ? `x${combo}` : '';
      $('combo').classList.toggle('on', combo > 1);
      $('lives').innerHTML = [0, 1, 2].map((i) => `<i class="${i < lives ? 'on' : ''}"></i>`).join('');
      $('time').textContent = Math.ceil(time.left);
      $('bar').style.transform = `scaleX(${time.frac})`;
    };

    const spawn = () => {
      const level = Math.min(1, t / RONDE_SECONDEN);
      const bad = Math.random() < 0.5 + level * 0.1;
      const item = bad ? pick(SLECHT) : { t: pick(GOED) };
      ctx.font = '700 14px Inter, system-ui, sans-serif';
      const w = ctx.measureText(item.t).width + 40;
      const lanes = Math.max(3, Math.floor((size.h - 40) / 62));
      const lane = Math.floor(Math.random() * lanes);
      packets.push({ ...item, bad, x: -w, y: 40 + lane * ((size.h - 70) / lanes) + 10, w, h: 38, v: rand(90, 120) + level * 140, wob: rand(0, 6), hit: false });
    };

    const wallX = () => size.w - 46;
    const end = () => {
      if (ended) return; ended = true; game.stop();
      onEnd({
        score,
        regels: [`${gestopt} keer malware tegengehouden`, `${doorgelaten} gewone bestanden doorgelaten`, fouten ? `${fouten} keer een gewoon bestand geblokkeerd` : 'Geen enkel gewoon bestand per ongeluk geblokkeerd'],
        tips: [...new Set(gemist.map((g) => g.w))].slice(0, 2).concat(fouten > 2 ? ['Kijk naar het einde van de naam. .jpg, .docx en .mp3 zijn gewone bestanden.'] : []),
      });
    };

    const tick = (dt) => {
      t += dt;
      if (time.tick(dt) <= 0) { end(); return; }
      spawnIn -= dt;
      if (spawnIn <= 0) { spawn(); spawnIn = Math.max(0.42, 1.05 - t * 0.011) * rand(0.75, 1.2); }
      for (const p of packets) p.x += p.v * dt;
      for (const p of packets) {
        if (p.hit || p.x + p.w < wallX()) continue;
        p.hit = true;
        if (p.bad) {
          lives--; combo = 1; shake = reducedMotion() ? 0 : 0.35; flash = 0.4; gemist.push(p);
          fx.burst(wallX(), p.y + p.h / 2, kleur.coral, 24); audio.play('fout');
          if (lives <= 0) { paintHud(); end(); return; }
        } else { doorgelaten++; score += 2; fx.burst(wallX(), p.y + p.h / 2, kleur.volt, 6, 90); }
      }
      packets = packets.filter((p) => !p.hit && !p.dead);
      fx.update(dt); shake = Math.max(0, shake - dt); flash = Math.max(0, flash - dt);
      draw(); paintHud();
    };

    const draw = () => {
      const { w, h } = size;
      ctx.save();
      if (shake) ctx.translate(rand(-6, 6) * shake * 3, rand(-6, 6) * shake * 3);
      ctx.clearRect(-20, -20, w + 40, h + 40);
      // raster: het internet
      ctx.strokeStyle = kleur.s3; ctx.lineWidth = 1; ctx.globalAlpha = 0.55;
      const off = (t * 40) % 40;
      for (let x = -40 + off; x < w; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y < h; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      ctx.globalAlpha = 1;
      // de firewall
      const wx = wallX();
      const g = ctx.createLinearGradient(wx - 30, 0, wx + 20, 0);
      g.addColorStop(0, 'transparent'); g.addColorStop(1, flash ? kleur.coral : kleur.violet);
      ctx.fillStyle = g; ctx.globalAlpha = 0.35 + 0.15 * Math.sin(t * 4); ctx.fillRect(wx - 30, 0, 50, h); ctx.globalAlpha = 1;
      ctx.fillStyle = flash ? kleur.coral : kleur.violet;
      for (let y = 6; y < h; y += 26) roundRect(ctx, wx + 6, y, 18, 18, 4), ctx.fill();
      // pakketjes
      ctx.font = '700 14px Inter, system-ui, sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      for (const p of packets) {
        const y = p.y + Math.sin(t * 3 + p.wob) * 3;
        ctx.fillStyle = kleur.s2; roundRect(ctx, p.x, y, p.w, p.h, 10); ctx.fill();
        ctx.strokeStyle = kleur.dim; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = kleur.cyan; roundRect(ctx, p.x + 8, y + 12, 14, 14, 3); ctx.fill();
        ctx.fillStyle = kleur.text; ctx.fillText(p.t, p.x + 30, y + p.h / 2 + 1);
      }
      fx.draw(ctx);
      ctx.restore();
    };

    const hitAt = (e) => {
      if (!game.running) return;
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left; const y = e.clientY - r.top;
      const p = [...packets].reverse().find((q) => x >= q.x - 6 && x <= q.x + q.w + 6 && y >= q.y - 8 && y <= q.y + q.h + 8);
      if (!p) return;
      p.dead = true;
      if (p.bad) {
        gestopt++; score += 10 * combo; fx.text(p.x + p.w / 2, p.y, `+${10 * combo}`, kleur.volt); combo = Math.min(5, combo + 1);
        fx.burst(p.x + p.w / 2, p.y + p.h / 2, kleur.coral, 22); fx.burst(p.x + p.w / 2, p.y + p.h / 2, kleur.volt, 10); audio.play('goed');
      } else {
        fouten++; combo = 1; score = Math.max(0, score - 5); flash = 0.25;
        fx.text(p.x + p.w / 2, p.y, 'Was veilig', kleur.amber); audio.play('fout');
      }
      packets = packets.filter((q) => !q.dead);
    };
    canvas.addEventListener('pointerdown', hitAt);

    const game = loop(tick);
    paintHud();
    return {
      start: () => { readColors(); game.start(); },
      pause: () => game.stop(),
      resume: () => { if (!ended) game.start(); },
      destroy: () => { game.stop(); unfit(); canvas.removeEventListener('pointerdown', hitAt); },
    };
  },
};
