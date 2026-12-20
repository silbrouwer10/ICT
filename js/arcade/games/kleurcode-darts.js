// Kleurcode Darts: gooi drie pijlen en meng zo een kleur met licht, net als een beeldscherm.
// Pijl 1 kiest hoeveel rood licht, pijl 2 groen, pijl 3 blauw. De vakken van het bord zijn de
// cijfers van een kleurcode: 0 (licht uit) tot F (vol aan). Samen maken ze een code als #F80,
// precies zoals je die in CSS gebruikt om een website kleur te geven.
// Leerdoel: hoe een scherm kleuren maakt (RGB) en hoe een kleurcode (hexadecimaal) werkt.

import { loop, clock, fitCanvas, particles, cssColor, rand, pick, reducedMotion, RONDE_SECONDEN } from '../engine.js';

const HEX = '0123456789ABCDEF';
const KANAAL = [
  { naam: 'Rood', kort: 'R', rgb: (v) => `rgb(${v * 17},0,0)`, glow: '#ff4d5e' },
  { naam: 'Groen', kort: 'G', rgb: (v) => `rgb(0,${v * 17},0)`, glow: '#3dff7a' },
  { naam: 'Blauw', kort: 'B', rgb: (v) => `rgb(0,0,${v * 17})`, glow: '#4d8bff' },
];

// Doelkleuren: eerst de basiskleuren van licht, dan mengkleuren. `uitleg` komt terug als tip.
const MAKKELIJK = [
  { c: 'F00', n: 'rood', u: 'Alleen rood licht aan, de rest uit.' },
  { c: '0F0', n: 'groen', u: 'Alleen groen licht aan.' },
  { c: '00F', n: 'blauw', u: 'Alleen blauw licht aan.' },
  { c: 'FF0', n: 'geel', u: 'Rood en groen licht samen maken geel. Licht mengen werkt anders dan verf!' },
  { c: 'F0F', n: 'magenta', u: 'Rood en blauw licht samen maken magenta.' },
  { c: '0FF', n: 'cyaan', u: 'Groen en blauw licht samen maken cyaan.' },
  { c: 'FFF', n: 'wit', u: 'Alle drie de lampjes vol aan: wit. Een scherm maakt wit uit rood, groen en blauw.' },
];
const MOEILIJK = [
  { c: 'F80', n: 'oranje', u: 'Oranje is veel rood en half zoveel groen.' },
  { c: '80F', n: 'paars', u: 'Paars is vol blauw met een beetje rood.' },
  { c: 'F8C', n: 'roze', u: 'Roze: veel rood, en groen en blauw half aan. Zo wordt rood lichter.' },
  { c: '888', n: 'grijs', u: 'Grijs: alle drie even veel, maar niet vol. Hoe lager, hoe donkerder.' },
  { c: '0A5', n: 'voetbalgroen', u: 'Geen rood, veel groen en een beetje blauw.' },
  { c: '840', n: 'bruin', u: 'Bruin is eigenlijk donker oranje: rood, half zoveel groen, geen blauw.' },
  { c: '6CF', n: 'hemelsblauw', u: 'Lichtblauw: blauw vol, groen bijna vol en een beetje rood.' },
  { c: 'CF0', n: 'limoen', u: 'Limoen: groen vol en bijna net zoveel rood.' },
  { c: '000', n: 'zwart', u: 'Zwart is alle lampjes uit: 000.' },
];

const hexKleur = (code) => `#${code}`;

export default {
  id: 'kleurcode-darts',
  titel: 'Kleurcode Darts',
  tagline: 'Meng een kleur met drie pijlen licht.',
  ic: 'target',
  kleur: '--c-amber',
  leerdoel: 'Kleurcodes (RGB)',
  uitleg: 'Een scherm maakt elke kleur uit rood, groen en blauw licht. Gooi drie pijlen: de eerste kiest het rood, de tweede het groen, de derde het blauw. 0 is licht uit, F is vol aan. De smalle buitenring telt dubbel, de roos geeft altijd het goede cijfer. Richten met muis of vinger, loslaten om te gooien. Met de pijltjestoetsen en spatie kan het ook.',

  create(stage, { audio, onEnd }) {
    stage.innerHTML = `
      <div class="ag-hud">
        <span class="ag-hud__score"><small>Score</small><b data-h="score">0</b></span>
        <span class="ag-hud__combo" data-h="combo"></span>
        <span class="ag-hud__lives kd-darts" data-h="darts"></span>
        <span class="ag-hud__time"><i data-h="bar"></i><b data-h="time">60</b></span>
      </div>
      <div class="kd">
        <canvas class="ag-canvas kd-canvas" aria-label="Dartbord met zestien vakken, van 0 tot en met F. Richt en laat los om te gooien."></canvas>
        <aside class="kd-panel">
          <div class="kd-swatch">
            <div class="kd-swatch__box" data-h="doel"></div>
            <small>Maak deze kleur</small>
            <b data-h="doelnaam">rood</b>
            <code data-h="doelcode">#F00</code>
          </div>
          <div class="kd-swatch kd-swatch--jij">
            <div class="kd-swatch__box" data-h="jij"></div>
            <small>Jouw kleur</small>
            <code class="kd-code" data-h="jijcode"><span>#</span><i>?</i><i>?</i><i>?</i></code>
          </div>
          <p class="kd-css" data-h="css">color: <b>#???</b>;</p>
          <p class="kd-tip" data-h="tip" aria-live="polite"></p>
        </aside>
      </div>`;
    const canvas = stage.querySelector('canvas');
    const $ = (k) => stage.querySelector(`[data-h="${k}"]`);
    const { ctx, size, destroy: unfit } = fitCanvas(canvas);
    const fx = particles();
    const time = clock(RONDE_SECONDEN);
    const kleur = {};
    const readColors = () => Object.assign(kleur, { text: cssColor('--text'), dim: cssColor('--text-dim'), faint: cssColor('--text-faint'), line: cssColor('--line-strong'), s1: cssColor('--surface-1'), s2: cssColor('--surface-2'), s3: cssColor('--surface-3'), amber: cssColor('--c-amber'), volt: cssColor('--c-volt'), coral: cssColor('--c-coral'), violet: cssColor('--c-violet') });
    readColors();

    let score = 0; let combo = 1; let t = 0; let ended = false;
    let doel = null; let gooi = 0; let cijfers = []; let ronde = 0; let wacht = 0;
    let perfect = 0; let roos = 0; let kleurenKlaar = 0; let gemist = 0; let beste = null;
    const fouten = [];                    // { kanaal, wil, kreeg }
    const uitlegGezien = new Set();
    const vorige = [];
    const pijlen = [];                    // pijlen in het bord (deze kleur)
    let vlucht = null;                    // pijl in de lucht
    const aim = { x: 0, y: 0, set: false };
    let keyAim = false;

    const bord = () => {
      const w = size.w; const h = size.h;
      const R = Math.max(60, Math.min(w, h) / 2 - 34);
      return { cx: w / 2, cy: h / 2 + 6, R };
    };
    // Vak 0 staat bovenaan, daarna met de klok mee tot F: buren liggen dicht bij elkaar,
    // dus een bijna-raak geeft ook een bijna-goede kleur.
    const segOf = (x, y) => {
      const { cx, cy, R } = bord();
      const dx = x - cx; const dy = y - cy; const d = Math.hypot(dx, dy) / R;
      if (d > 1) return { mis: true };
      if (d < 0.1) return { roos: true };
      let a = Math.atan2(dx, -dy); if (a < 0) a += Math.PI * 2;
      const i = Math.floor((a + Math.PI / 16) / (Math.PI / 8)) % 16;
      return { i, dubbel: d >= 0.86 };
    };

    const nieuweKleur = () => {
      const pool = ronde < 3 ? MAKKELIJK : ronde < 5 ? [...MAKKELIJK.slice(3), ...MOEILIJK.slice(0, 4)] : MOEILIJK;
      let k; let n = 0;
      do { k = pick(pool); n++; } while (vorige.includes(k.c) && n < 20);
      vorige.push(k.c); if (vorige.length > 4) vorige.shift();
      doel = k; gooi = 0; cijfers = []; pijlen.length = 0; ronde++;
      const verborgen = ronde > 4;
      $('doel').style.background = hexKleur(k.c);
      $('doel').classList.remove('pop'); void $('doel').offsetWidth; $('doel').classList.add('pop');
      $('doelnaam').textContent = k.n;
      $('doelcode').textContent = verborgen ? '#???' : `#${k.c}`;
      $('doelcode').classList.toggle('is-hidden', verborgen);
      $('tip').textContent = ronde === 5 ? 'Vanaf nu zie je de code niet meer. Lees de kleur zelf af.' : '';
      paintJij();
    };

    const paintJij = () => {
      const slots = [0, 1, 2].map((i) => {
        const v = cijfers[i];
        const cls = i === gooi && !wacht ? 'now' : v == null ? '' : 'set';
        return `<i class="${cls}" style="--kk:${KANAAL[i].glow}">${v == null ? '?' : HEX[v]}</i>`;
      }).join('');
      $('jijcode').innerHTML = `<span>#</span>${slots}`;
      const r = (cijfers[0] ?? 0) * 17; const g = (cijfers[1] ?? 0) * 17; const b = (cijfers[2] ?? 0) * 17;
      $('jij').style.background = `rgb(${r},${g},${b})`;
      const code = [0, 1, 2].map((i) => (cijfers[i] == null ? '?' : HEX[cijfers[i]])).join('');
      $('css').innerHTML = `color: <b style="color:${cijfers.length === 3 ? `#${code}` : 'inherit'}">#${code}</b>;`;
    };

    const paintHud = () => {
      $('score').textContent = score;
      $('combo').textContent = combo > 1 ? `x${combo}` : '';
      $('combo').classList.toggle('on', combo > 1);
      $('darts').innerHTML = KANAAL.map((k, i) => `<i class="${i < gooi ? 'used' : i === gooi ? 'now' : ''}" style="--kk:${k.glow}" title="Pijl ${i + 1}: ${k.naam}">${k.kort}</i>`).join('');
      $('time').textContent = Math.ceil(time.left);
      $('bar').style.transform = `scaleX(${time.frac})`;
    };

    // Zwaai: het vizier beweegt een beetje, en steeds iets meer naarmate de klok loopt.
    const zwaai = () => {
      const { R } = bord();
      const amp = R * (reducedMotion() ? 0.045 : 0.06 + 0.05 * Math.min(1, t / RONDE_SECONDEN));
      return {
        x: amp * (Math.sin(t * 1.9) * 0.7 + Math.sin(t * 3.3 + 1.3) * 0.3),
        y: amp * (Math.sin(t * 2.4 + 0.6) * 0.7 + Math.sin(t * 3.9) * 0.3),
      };
    };
    const vizier = () => {
      if (!aim.set) { const { cx, cy } = bord(); aim.x = cx; aim.y = cy; aim.set = true; }
      const z = zwaai();
      return { x: aim.x + z.x, y: aim.y + z.y };
    };

    const gooiPijl = () => {
      if (!game.running || vlucht || wacht || ended) return;
      const v = vizier();
      vlucht = { tx: v.x, ty: v.y, sx: size.w * 0.5 + rand(-40, 40), sy: size.h + 40, p: 0 };
      audio.play('click');
    };

    const land = (x, y) => {
      const kanaal = gooi;
      const wil = HEX.indexOf(doel.c[kanaal]);
      const s = segOf(x, y);
      let kreeg; let punten = 0; let label = '';
      if (s.mis) {
        kreeg = 0; gemist++; label = 'Mis: 0';
        fx.text(x, y - 10, 'Naast het bord', kleur.coral);
        audio.play('fout');
      } else if (s.roos) {
        kreeg = wil; roos++; punten = 25; label = 'Roos!';
        fx.burst(x, y, kleur.amber, 26); fx.burst(x, y, KANAAL[kanaal].glow, 14);
        fx.text(x, y - 16, `Roos! ${HEX[wil]}`, kleur.amber);
        audio.play('goed');
      } else {
        kreeg = s.i;
        const afstand = Math.abs(kreeg - wil);
        punten = Math.max(0, 10 - afstand * 3) * (s.dubbel ? 2 : 1);
        label = `${HEX[kreeg]}${s.dubbel ? ' x2' : ''}`;
        fx.burst(x, y, KANAAL[kanaal].glow, afstand === 0 ? 20 : 8, afstand === 0 ? 200 : 110);
        fx.text(x, y - 16, punten ? `+${punten * combo}` : HEX[kreeg], afstand === 0 ? kleur.volt : afstand <= 2 ? kleur.amber : kleur.dim);
        audio.play(afstand <= 1 ? 'goed' : 'click');
      }
      if (kreeg !== wil) fouten.push({ kanaal, wil, kreeg });
      score += punten * combo;
      pijlen.push({ x, y, kanaal, label });
      cijfers[kanaal] = kreeg;
      gooi++;
      paintJij();
      if (gooi === 3) klaarMetKleur();
      paintHud();
    };

    const klaarMetKleur = () => {
      const code = cijfers.map((v) => HEX[v]).join('');
      const afstand = cijfers.reduce((a, v, i) => a + Math.abs(v - HEX.indexOf(doel.c[i])), 0);
      kleurenKlaar++;
      if (!beste || afstand < beste.afstand) beste = { afstand, code, n: doel.n };
      if (afstand === 0) {
        const bonus = 30 * combo;
        perfect++; score += bonus; combo = Math.min(5, combo + 1);
        $('tip').textContent = `Perfect: #${code} is ${doel.n}. +${bonus} bonus.`;
        const { cx, cy } = bord(); fx.burst(cx, cy, hexKleur(doel.c), 40, 320); audio.play('levelup');
      } else {
        combo = 1;
        $('tip').textContent = `Jij maakte #${code}, het doel was #${doel.c}. ${uitlegGezien.has(doel.c) ? '' : doel.u}`;
      }
      uitlegGezien.add(doel.c);
      $('doelcode').textContent = `#${doel.c}`; $('doelcode').classList.remove('is-hidden');
      wacht = 1.5;
    };

    const end = () => {
      if (ended) return; ended = true; game.stop();
      const perKanaal = [0, 1, 2].map((k) => fouten.filter((f) => f.kanaal === k).length);
      const zwakste = perKanaal.indexOf(Math.max(...perKanaal));
      const teLaag = fouten.filter((f) => f.kreeg < f.wil).length;
      const tips = [];
      if (fouten.some((f) => f.wil === 15 && f.kreeg >= 9 && f.kreeg <= 11)) tips.push('A, B, C, D, E en F zijn ook cijfers: A is 10 en F is 15. F is dus het hoogste, niet 9.');
      if (fouten.length && Math.max(...perKanaal) >= 2) tips.push(`Je miste het vaakst bij ${KANAAL[zwakste].naam.toLowerCase()} (pijl ${zwakste + 1}). Kijk voor je gooit welk cijfer er bij ${KANAAL[zwakste].kort} hoort.`);
      if (teLaag > fouten.length / 2 && fouten.length > 2) tips.push('Je kleuren werden vaak te donker. Hoe hoger het cijfer, hoe feller het licht.');
      tips.push('Zo geef je een website kleur: in CSS schrijf je bijvoorbeeld color: #F80; voor oranje.');
      onEnd({
        score,
        regels: [
          `${kleurenKlaar} ${kleurenKlaar === 1 ? 'kleur' : 'kleuren'} gemengd, ${perfect} perfect`,
          `${roos} keer in de roos, ${gemist} keer naast het bord`,
          beste ? `Beste kleur: #${beste.code} voor ${beste.n}${beste.afstand === 0 ? ' (precies goed)' : ''}` : 'Gooi de volgende keer alle drie de pijlen voor een kleur',
        ],
        tips: tips.slice(0, 3),
      });
    };

    const tick = (dt) => {
      t += dt;
      if (time.tick(dt) <= 0) { paintHud(); end(); return; }
      if (vlucht) {
        vlucht.p += dt / (reducedMotion() ? 0.12 : 0.26);
        if (vlucht.p >= 1) { const { tx, ty } = vlucht; vlucht = null; land(tx, ty); }
      }
      if (wacht) { wacht = Math.max(0, wacht - dt); if (!wacht && !ended) { nieuweKleur(); paintHud(); } }
      fx.update(dt);
      draw();
      $('time').textContent = Math.ceil(time.left);
      $('bar').style.transform = `scaleX(${time.frac})`;
    };

    const draw = () => {
      const { w, h } = size;
      const { cx, cy, R } = bord();
      ctx.clearRect(0, 0, w, h);
      const kanaal = Math.min(2, gooi);
      const K = KANAAL[kanaal];

      // gloed achter het bord in de kleur van het kanaal
      const glow = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.35);
      glow.addColorStop(0, `${K.glow}33`); glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);

      // zestien vakken, elk zo fel als zijn cijfer
      const step = Math.PI / 8;
      for (let i = 0; i < 16; i++) {
        const a0 = -Math.PI / 2 - step / 2 + i * step; const a1 = a0 + step;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R * 0.86, a0, a1); ctx.closePath();
        ctx.fillStyle = K.rgb(i); ctx.fill();
        ctx.beginPath(); ctx.arc(cx, cy, R, a0, a1); ctx.arc(cx, cy, R * 0.86, a1, a0, true); ctx.closePath();
        ctx.fillStyle = i % 2 ? kleur.s3 : kleur.s2; ctx.fill();
        ctx.fillStyle = K.rgb(i); ctx.globalAlpha = 0.75; ctx.fill(); ctx.globalAlpha = 1;
      }
      // lijnen tussen de vakken
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 16; i++) {
        const a = -Math.PI / 2 - step / 2 + i * step;
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * R * 0.1, cy + Math.sin(a) * R * 0.1); ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); ctx.stroke();
      }
      for (const r of [R, R * 0.86]) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); }
      // de roos
      ctx.beginPath(); ctx.arc(cx, cy, R * 0.1, 0, Math.PI * 2);
      ctx.fillStyle = kleur.amber; ctx.fill(); ctx.strokeStyle = kleur.s1; ctx.lineWidth = 3; ctx.stroke();

      // cijfers rondom
      ctx.font = `800 ${Math.max(13, R * 0.1)}px "Space Grotesk", Inter, system-ui, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let i = 0; i < 16; i++) {
        const a = -Math.PI / 2 + i * step;
        ctx.fillStyle = i >= 12 ? kleur.text : kleur.dim;
        ctx.fillText(HEX[i], cx + Math.cos(a) * (R + 18), cy + Math.sin(a) * (R + 18));
      }

      // label: welke pijl, welk licht
      if (!wacht && gooi < 3) {
        ctx.font = '700 14px Inter, system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = K.glow;
        ctx.fillText(`Pijl ${gooi + 1}: ${K.naam.toLowerCase()} licht (${K.kort})`, 12, 18);
      }

      // pijlen in het bord
      for (const p of pijlen) drawPijl(p.x, p.y, KANAAL[p.kanaal].glow, 1);
      // pijl in de lucht
      if (vlucht) {
        const e = 1 - (1 - vlucht.p) ** 3;
        const x = vlucht.sx + (vlucht.tx - vlucht.sx) * e;
        const y = vlucht.sy + (vlucht.ty - vlucht.sy) * e - Math.sin(vlucht.p * Math.PI) * 60;
        drawPijl(x, y, K.glow, 1 + (1 - e) * 1.4);
      }
      // vizier
      if (!wacht && !vlucht && gooi < 3) {
        const v = vizier();
        ctx.strokeStyle = kleur.text; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(v.x, v.y, 14, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath();
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.moveTo(v.x + dx * 8, v.y + dy * 8); ctx.lineTo(v.x + dx * 22, v.y + dy * 22); }
        ctx.stroke();
        ctx.fillStyle = K.glow; ctx.beginPath(); ctx.arc(v.x, v.y, 3, 0, Math.PI * 2); ctx.fill();
        if (aim.set && keyAim) { ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(aim.x, aim.y, 4, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
      }
      fx.draw(ctx);
    };

    function drawPijl(x, y, col, s) {
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      ctx.strokeStyle = kleur.s1; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(14, 18); ctx.stroke();
      ctx.strokeStyle = kleur.text; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(14, 18); ctx.stroke();
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo(12, 15); ctx.lineTo(24, 18); ctx.lineTo(17, 28); ctx.closePath(); ctx.fill();
      ctx.fillStyle = kleur.text; ctx.beginPath(); ctx.arc(0, 0, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Besturing: richten met muis of vinger, loslaten is gooien. Pijltjes en spatie voor toetsenbord.
    const pos = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    let ingedrukt = false;
    // Met een vinger staat het vizier iets boven je vinger, anders zie je niet waar je richt.
    const onMove = (e) => { const p = pos(e); const op = e.pointerType === 'touch' ? 70 : 0; aim.x = p.x; aim.y = p.y - op; aim.set = true; keyAim = false; };
    const onDown = (e) => { ingedrukt = true; onMove(e); canvas.setPointerCapture?.(e.pointerId); };
    const onUp = (e) => { if (!ingedrukt) return; ingedrukt = false; onMove(e); gooiPijl(); };
    const onKey = (e) => {
      if (!game.running) return;
      const d = 14;
      const k = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[e.key];
      if (k) { e.preventDefault(); vizier(); aim.x += k[0]; aim.y += k[1]; keyAim = true; }
      else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); gooiPijl(); }
    };
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointerup', onUp);
    addEventListener('keydown', onKey);

    const game = loop(tick);
    nieuweKleur();
    paintHud();
    draw();
    return {
      start: () => { readColors(); game.start(); },
      pause: () => game.stop(),
      resume: () => { if (!ended) game.start(); },
      destroy: () => {
        game.stop(); unfit();
        canvas.removeEventListener('pointermove', onMove); canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointerup', onUp);
        removeEventListener('keydown', onKey);
      },
    };
  },
};

