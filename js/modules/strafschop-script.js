// Strafschop Script — programmeer je spits met codeblokken.
// Leerdoelen: 22B-2 (algoritme), 22B-3 (events, herhaling, logische operatoren), 22B-4 (testen/debuggen),
// 22B-5 (probleem programmeerbaar maken), 22A-3 (computationeel denken).
//
// Opbouw
//   MISSIES      per niveau een reeks opdrachten (blokken, keeper, doel)
//   Programma    boom van blokken; wordt getekend als bewerkbare blokken (klik/tik, geen slepen nodig)
//   Interpreter  async generator die blok voor blok uitvoert en wacht op animaties
//   Veld         Canvas: veld, doel, keeper, verdediger, spits, bal met fysica en partikels

const HOEKEN = ['links', 'midden', 'rechts'];
const HOEK_LABEL = { links: 'links', midden: 'midden', rechts: 'rechts' };

// ---------------------------------------------------------------- missies
// keeper.type: 'statisch' (blijft staan) | 'lerend' (duikt naar je vaakste hoek) | 'gretig' (trapt in schijnbewegingen)
// keeper.stand / verdediger: vaste hoek, 'random' of null
const MISSIES = {
  starter: [
    {
      id: 's1', titel: 'Eerste penalty', blokken: ['loop', 'schiet'], afstand: 3, pogingen: 1, nodig: 1,
      keeper: { type: 'statisch', stand: 'midden' },
      intro: 'De spits staat 3 stappen van de bal. Laat hem naar de bal lopen en schieten. De keeper blijft in het midden.',
      start: [],
    },
    {
      id: 's2', titel: 'Wat gaat hier mis?', blokken: ['loop', 'schiet'], afstand: 4, pogingen: 1, nodig: 1,
      keeper: { type: 'statisch', stand: 'midden' },
      intro: 'Een teamgenoot schreef dit script, maar het werkt niet. Speel het af, kijk wat er gebeurt en repareer het.',
      start: [{ t: 'schiet', hoek: 'rechts' }, { t: 'loop', n: 4 }],
    },
    {
      id: 's3', titel: 'Kijk waar de keeper staat', blokken: ['loop', 'schiet'], afstand: 5, pogingen: 1, nodig: 1,
      keeper: { type: 'statisch', stand: 'links' },
      intro: 'Deze keeper staat links en blijft daar. Waar schiet jij?',
      start: [],
    },
  ],
  pro: [
    {
      id: 'p1', titel: 'Stap voor stap', blokken: ['stap', 'herhaal', 'schiet'], afstand: 7, pogingen: 1, nodig: 1, maxBlokken: 4,
      keeper: { type: 'statisch', stand: 'rechts' },
      intro: 'Nu kan de spits maar één stap per blok zetten, en je mag maximaal 4 blokken gebruiken. De bal ligt 7 stappen verder. Hoe kom je er?',
      start: [],
    },
    {
      id: 'p2', titel: 'Als ... dan ...', blokken: ['loop', 'als', 'schiet'], afstand: 3, pogingen: 5, nodig: 4,
      keeper: { type: 'statisch', stand: 'random' },
      intro: 'Bij elke penalty staat de keeper ergens anders. Eén script voor alle vijf. Scoor er minstens 4.',
      start: [{ t: 'loop', n: 3 }],
    },
    {
      id: 'p3', titel: 'Debug de aanvoerder', blokken: ['loop', 'als', 'schiet'], afstand: 3, pogingen: 5, nodig: 5,
      keeper: { type: 'statisch', stand: 'random' },
      intro: 'De aanvoerder zegt dat zijn script altijd scoort. Test het. Klopt dat? Repareer het zodat je 5 van de 5 scoort.',
      start: [
        { t: 'loop', n: 3 },
        { t: 'als', cond: { a: { wie: 'keeper', hoek: 'links' } }, dan: [{ t: 'schiet', hoek: 'links' }], anders: [{ t: 'schiet', hoek: 'links' }] },
      ],
    },
  ],
  master: [
    {
      id: 'm1', titel: 'De lerende keeper', blokken: ['loop', 'als', 'schiet', 'onthoud'], afstand: 3, pogingen: 6, nodig: 5,
      keeper: { type: 'lerend', stand: 'midden' },
      intro: 'Deze keeper onthoudt waar je de vorige keer schoot en duikt daar nu naartoe. Gebruik "vorige schot was" in een als-blok om hem te slim af te zijn.',
      start: [{ t: 'loop', n: 3 }],
    },
    {
      id: 'm2', titel: 'Keeper én verdediger', blokken: ['loop', 'als', 'schiet'], afstand: 3, pogingen: 6, nodig: 6, logica: true,
      keeper: { type: 'statisch', stand: 'random' }, verdediger: 'random',
      intro: 'Nu staat er ook een verdediger in een van de hoeken. Combineer voorwaarden met EN, OF en NIET zodat je altijd een vrije hoek kiest.',
      start: [{ t: 'loop', n: 3 }],
    },
    {
      id: 'm3', titel: 'Schijnbeweging', blokken: ['loop', 'als', 'schijn', 'schiet'], afstand: 3, pogingen: 5, nodig: 5, logica: true,
      keeper: { type: 'gretig', stand: 'random' },
      intro: 'Deze keeper duikt meteen de kant op van je schijnbeweging. Schrijf een script dat hem altijd de verkeerde kant op stuurt.',
      start: [{ t: 'loop', n: 3 }],
    },
  ],
  eindeloos: [
    {
      id: 'e1', titel: 'Eindeloze reeks', blokken: ['loop', 'als', 'schijn', 'onthoud', 'schiet'], afstand: 3, pogingen: Infinity, nodig: Infinity, logica: true,
      eindeloos: true,
      intro: 'Elke penalty is anders: keepers die leren, verdedigers, gretige keepers. Hoe lang blijft jouw script scoren? Eén misser en de reeks stopt.',
      start: [{ t: 'loop', n: 3 }],
    },
  ],
};

const BLOK_INFO = {
  loop:    { label: 'loop', kleur: 'var(--c-cyan)',   uitleg: 'Loop een aantal stappen naar voren.' },
  stap:    { label: 'stap', kleur: 'var(--c-cyan)',   uitleg: 'Zet één stap naar voren.' },
  herhaal: { label: 'herhaal', kleur: 'var(--c-amber)', uitleg: 'Doe de blokken erin een aantal keer.' },
  als:     { label: 'als', kleur: 'var(--c-violet)', uitleg: 'Doe iets alleen als een voorwaarde klopt, anders iets anders.' },
  schiet:  { label: 'schiet', kleur: 'var(--c-volt)', uitleg: 'Schiet de bal naar een hoek.' },
  schijn:  { label: 'schijnbeweging', kleur: 'var(--c-coral)', uitleg: 'Doe alsof je naar een hoek schiet.' },
  onthoud: { label: 'vorige schot', kleur: 'var(--c-amber)', uitleg: 'Gebruik in "als": waar schoot je de vorige keer?' },
};

const nieuwBlok = (t) => ({
  loop: { t: 'loop', n: 1 },
  stap: { t: 'stap' },
  herhaal: { t: 'herhaal', n: 2, body: [] },
  als: { t: 'als', cond: { a: { wie: 'keeper', hoek: 'links' } }, dan: [], anders: [] },
  schiet: { t: 'schiet', hoek: 'links' },
  schijn: { t: 'schijn', hoek: 'links' },
}[t]);

let uid = 0;
const withIds = (list) => list.map((b) => ({ ...b, id: `b${uid++}`, ...(b.body && { body: withIds(b.body) }), ...(b.dan && { dan: withIds(b.dan), anders: withIds(b.anders) }) }));
const clone = (x) => JSON.parse(JSON.stringify(x));
const countBlocks = (list) => list.reduce((n, b) => n + 1 + (b.body ? countBlocks(b.body) : 0) + (b.dan ? countBlocks(b.dan) + countBlocks(b.anders) : 0), 0);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// ---------------------------------------------------------------- Canvas-veld
const W = 600; const H = 620;
const GOAL = { x1: 165, x2: 435, y: 70 };
const laneX = (h) => ({ links: 210, midden: 300, rechts: 390 }[h]);
const BALL_Y = 340; const STEP = 34;

class Veld {
  constructor(canvas) {
    this.c = canvas; this.ctx = canvas.getContext('2d');
    this.time = 0; this.paused = false; this.tweens = []; this.particles = [];
    this.state = { striker: { x: 300, y: BALL_Y + 3 * STEP + 24 }, ball: { x: 300, y: BALL_Y, z: 0 }, keeper: { x: 300, y: 92, lean: 0 }, defender: null, net: 0, flash: null, trail: [] };
    this.resize();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(this.c);
    let last = performance.now();
    const loop = (t) => {
      const dt = Math.min(50, t - last); last = t;
      if (!this.paused) { this.time += dt; this.update(dt); }
      this.draw();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const r = this.c.getBoundingClientRect();
    const w = r.width || W; // hoogte volgt via CSS aspect-ratio
    this.scale = w / W;
    this.c.width = Math.round(w * dpr); this.c.height = Math.round(H * this.scale * dpr);
    this.ctx.setTransform(dpr * this.scale, 0, 0, dpr * this.scale, 0, 0);
  }

  destroy() { cancelAnimationFrame(this.raf); this.ro.disconnect(); this.tweens.forEach((t) => t.resolve()); }

  /** Animeer een eigenschap; geeft een promise die afloopt als de animatie klaar is. */
  tween(obj, to, ms, ease = (k) => 1 - (1 - k) ** 3) {
    return new Promise((resolve) => {
      const from = Object.fromEntries(Object.keys(to).map((k) => [k, obj[k]]));
      this.tweens.push({ obj, from, to, start: this.time, ms, ease, resolve });
    });
  }
  wait(ms) { return this.tween({ v: 0 }, { v: 1 }, ms); }

  update(dt) {
    this.tweens = this.tweens.filter((tw) => {
      const k = Math.min(1, (this.time - tw.start) / tw.ms);
      for (const key of Object.keys(tw.to)) tw.obj[key] = tw.from[key] + (tw.to[key] - tw.from[key]) * tw.ease(k);
      if (k >= 1) { tw.resolve(); return false; }
      return true;
    });
    const s = this.state;
    if (s.ballFlying) { s.trail.push({ x: s.ball.x, y: s.ball.y, life: 1 }); }
    s.trail.forEach((p) => { p.life -= dt / 260; });
    s.trail = s.trail.filter((p) => p.life > 0);
    this.particles.forEach((p) => { p.x += p.vx * dt / 16; p.y += p.vy * dt / 16; p.vy += 0.15; p.life -= dt / 900; });
    this.particles = this.particles.filter((p) => p.life > 0);
    if (s.net > 0) s.net = Math.max(0, s.net - dt / 600);
  }

  burst(x, y, colors) {
    for (let i = 0; i < 40; i++) {
      const a = Math.random() * Math.PI * 2; const v = 2 + Math.random() * 5;
      this.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, life: 1, c: pick(colors), r: 2 + Math.random() * 3 });
    }
  }

  css(name, fallback) { return getComputedStyle(this.c).getPropertyValue(name).trim() || fallback; }

  draw() {
    const { ctx } = this; const s = this.state;
    const violet = this.css('--c-violet', '#7c5cff'); const volt = this.css('--c-volt', '#c6f432');
    const cyan = this.css('--c-cyan', '#3ddcff'); const coral = this.css('--c-coral', '#ff6b6b'); const amber = this.css('--c-amber', '#ffb547');
    // veld met banen
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0f2a24'); g.addColorStop(1, '#0b1d1a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 10; i++) { ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.04)'; ctx.fillRect(0, i * (H / 10), W, H / 10); }
    // lijnen
    ctx.strokeStyle = 'rgba(220,255,240,0.35)'; ctx.lineWidth = 2;
    ctx.strokeRect(60, GOAL.y, W - 120, 250);
    ctx.strokeRect(150, GOAL.y, W - 300, 110);
    ctx.beginPath(); ctx.arc(300, 320, 70, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
    ctx.fillStyle = 'rgba(220,255,240,0.6)'; ctx.beginPath(); ctx.arc(300, BALL_Y, 3, 0, Math.PI * 2); ctx.fill();
    // doel + hoekzones
    HOEKEN.forEach((h, i) => {
      const x = GOAL.x1 + i * 90;
      const hl = s.flash?.hoek === h;
      ctx.fillStyle = hl ? (s.flash.goal ? `${volt}55` : `${coral}44`) : 'rgba(255,255,255,0.04)';
      ctx.fillRect(x + 2, GOAL.y - 44, 86, 42);
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.font = '600 12px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
      ctx.fillText(h.toUpperCase(), x + 45, GOAL.y - 18);
    });
    ctx.save(); ctx.translate(0, s.net * 3 * Math.sin(this.time / 30));
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1;
    for (let x = GOAL.x1; x <= GOAL.x2; x += 15) { ctx.beginPath(); ctx.moveTo(x, GOAL.y - 46); ctx.lineTo(x, GOAL.y); ctx.stroke(); }
    for (let y = GOAL.y - 46; y <= GOAL.y; y += 12) { ctx.beginPath(); ctx.moveTo(GOAL.x1, y); ctx.lineTo(GOAL.x2, y); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = '#f1f5ff'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(GOAL.x1, GOAL.y); ctx.lineTo(GOAL.x1, GOAL.y - 46); ctx.lineTo(GOAL.x2, GOAL.y - 46); ctx.lineTo(GOAL.x2, GOAL.y); ctx.stroke();
    // verdediger
    if (s.defender) this.person(s.defender.x, s.defender.y, amber, 18, 0);
    // keeper
    this.person(s.keeper.x, s.keeper.y, coral, 20, s.keeper.lean, true);
    // spits
    this.person(s.striker.x, s.striker.y, violet, 19, s.striker.lean || 0);
    // spoor + bal
    s.trail.forEach((p) => { ctx.fillStyle = `rgba(198,244,50,${p.life * 0.35})`; ctx.beginPath(); ctx.arc(p.x, p.y, 7 * p.life, 0, Math.PI * 2); ctx.fill(); });
    const bz = s.ball.z || 0;
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(s.ball.x + bz * 0.3, s.ball.y + 6, 8, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(s.ball.x, s.ball.y - bz, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#141829'; ctx.beginPath(); ctx.arc(s.ball.x - 2, s.ball.y - bz - 1, 2.6, 0, Math.PI * 2); ctx.fill();
    // partikels
    this.particles.forEach((p) => { ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.r, p.r); });
    ctx.globalAlpha = 1;
    // stand-aanduiding keeper
    if (s.keeperLabel) {
      ctx.font = '600 11px "JetBrains Mono", monospace'; ctx.textAlign = 'center'; ctx.fillStyle = cyan;
      ctx.fillText(s.keeperLabel, s.keeper.x, s.keeper.y + 40);
    }
  }

  person(x, y, color, r, lean, keeper = false) {
    const { ctx } = this;
    ctx.save(); ctx.translate(x, y); ctx.rotate(lean);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, r * 0.7, r, r * 0.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(-r, -r * 0.6, r * 2, r * 1.3, r * 0.6); ctx.fill();
    if (keeper) { ctx.fillStyle = color; ctx.fillRect(-r * 1.6, -r * 0.4, r * 0.7, r * 0.5); ctx.fillRect(r * 0.9, -r * 0.4, r * 0.7, r * 0.5); }
    ctx.fillStyle = '#f6d7c3'; ctx.beginPath(); ctx.arc(0, -r * 0.75, r * 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

// ---------------------------------------------------------------- module
function createModule() {
  let ctx; let root; let veld; let complete = () => {};
  let niveau; let missie; let program = []; let target = null; let running = false; let stopFlag = false;
  let eindRecord = 0;

  const el = (sel) => root.querySelector(sel);

  // ---------- blok-editor
  function condHTML(b, m) {
    const c = b.cond;
    const part = (p, key) => {
      const wieOpts = [['keeper', 'keeper staat'], ...(m.verdediger || m.eindeloos ? [['verdediger', 'verdediger staat']] : []), ...(m.blokken.includes('onthoud') ? [['vorige', 'vorige schot was']] : [])];
      return `
        ${m.logica ? `<label class="ss-neg"><input type="checkbox" data-c="${key}.niet" ${p.niet ? 'checked' : ''}> niet</label>` : ''}
        <select data-c="${key}.wie">${wieOpts.map(([v, l]) => `<option value="${v}" ${p.wie === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
        <select data-c="${key}.hoek">${HOEKEN.map((h) => `<option ${p.hoek === h ? 'selected' : ''}>${h}</option>`).join('')}</select>`;
    };
    return `${part(c.a, 'a')}
      ${m.logica ? `<select data-c="op"><option value="">—</option><option value="en" ${c.op === 'en' ? 'selected' : ''}>EN</option><option value="of" ${c.op === 'of' ? 'selected' : ''}>OF</option></select>` : ''}
      ${c.op ? part(c.b || { wie: 'keeper', hoek: 'rechts' }, 'b') : ''}`;
  }

  function blockHTML(b, m) {
    const info = BLOK_INFO[b.t];
    const del = `<button type="button" class="ss-x" data-del="${b.id}" aria-label="Verwijder blok">×</button>`;
    const moves = `<span class="ss-mv"><button type="button" data-up="${b.id}" aria-label="Omhoog">↑</button><button type="button" data-down="${b.id}" aria-label="Omlaag">↓</button></span>`;
    const head = (inner) => `<div class="ss-blk__head"><b>${info.label}</b>${inner}${moves}${del}</div>`;
    const hoekSel = `<select data-f="hoek">${HOEKEN.map((h) => `<option ${b.hoek === h ? 'selected' : ''}>${h}</option>`).join('')}</select>`;
    const slot = (list, key, label) => `
      <div class="ss-slot ${target?.id === b.id && target.key === key ? 'is-target' : ''}" data-slot="${b.id}:${key}">
        ${label ? `<span class="ss-slot__label">${label}</span>` : ''}
        ${list.map((x) => blockHTML(x, m)).join('')}
        <button type="button" class="ss-add" data-target="${b.id}:${key}">+ blok hier</button>
      </div>`;
    let body = '';
    if (b.t === 'loop') body = head(`<input type="number" min="1" max="9" value="${b.n}" data-f="n" aria-label="aantal stappen"> stappen`);
    else if (b.t === 'stap') body = head('');
    else if (b.t === 'schiet') body = head(`naar ${hoekSel}`);
    else if (b.t === 'schijn') body = head(`naar ${hoekSel}`);
    else if (b.t === 'herhaal') body = head(`<input type="number" min="1" max="9" value="${b.n}" data-f="n" aria-label="aantal keer"> keer`) + slot(b.body, 'body');
    else if (b.t === 'als') body = head(`<span class="ss-cond">${condHTML(b, m)}</span>`) + slot(b.dan, 'dan', 'dan') + slot(b.anders, 'anders', 'anders');
    return `<div class="ss-blk" data-id="${b.id}" style="--bk:${info.kleur}">${body}</div>`;
  }

  function find(id, list = program, parent = null) {
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      if (b.id === id) return { b, list, i, parent };
      for (const key of ['body', 'dan', 'anders']) if (b[key]) { const r = find(id, b[key], b); if (r) return r; }
    }
    return null;
  }
  const listFor = (t) => (!t ? program : find(t.id)?.b[t.key] || program);

  function renderEditor() {
    const m = missie;
    const used = countBlocks(program);
    el('.ss-palette').innerHTML = m.blokken.filter((t) => t !== 'onthoud').map((t) =>
      `<button type="button" class="ss-pal" data-add="${t}" style="--bk:${BLOK_INFO[t].kleur}" title="${BLOK_INFO[t].uitleg}"><b>${BLOK_INFO[t].label}</b></button>`).join('');
    el('.ss-prog').innerHTML = `
      <div class="ss-hat">wanneer fluitsignaal</div>
      <div class="ss-slot ss-slot--root ${!target ? 'is-target' : ''}">
        ${program.map((b) => blockHTML(b, m)).join('') || '<p class="ss-empty">Klik op een blok hierboven om het toe te voegen.</p>'}
        ${program.length ? '<button type="button" class="ss-add" data-target="root">+ blok hier</button>' : ''}
      </div>`;
    el('.ss-count').textContent = m.maxBlokken ? `${used} / ${m.maxBlokken} blokken` : `${used} blokken`;
    el('.ss-count').classList.toggle('is-over', Boolean(m.maxBlokken && used > m.maxBlokken));
    saveDraft();
  }

  function editorEvents() {
    const prog = el('.ss-prog');
    el('.ss-palette').addEventListener('click', (e) => {
      const b = e.target.closest('[data-add]'); if (!b || running) return;
      const list = listFor(target);
      list.push(withIds([nieuwBlok(b.dataset.add)])[0]);
      ctx.audio?.play('click');
      renderEditor();
    });
    prog.addEventListener('click', (e) => {
      if (running) return;
      const t = e.target;
      if (t.dataset.del) { const r = find(t.dataset.del); if (r) { r.list.splice(r.i, 1); if (target?.id === t.dataset.del) target = null; } renderEditor(); }
      else if (t.dataset.up || t.dataset.down) {
        const r = find(t.dataset.up || t.dataset.down); if (!r) return;
        const j = r.i + (t.dataset.up ? -1 : 1);
        if (j >= 0 && j < r.list.length) { [r.list[r.i], r.list[j]] = [r.list[j], r.list[r.i]]; renderEditor(); }
      } else if (t.dataset.target) {
        if (t.dataset.target === 'root') target = null;
        else { const [id, key] = t.dataset.target.split(':'); target = { id, key }; }
        renderEditor();
      }
    });
    prog.addEventListener('change', (e) => {
      const t = e.target; const blk = t.closest('.ss-blk'); if (!blk) return;
      const r = find(blk.dataset.id); if (!r) return;
      if (t.dataset.f === 'n') r.b.n = Math.max(1, Math.min(9, Number(t.value) || 1));
      if (t.dataset.f === 'hoek') r.b.hoek = t.value;
      if (t.dataset.c) {
        const [k, f] = t.dataset.c.split('.');
        if (k === 'op') { r.b.cond.op = t.value || undefined; if (t.value && !r.b.cond.b) r.b.cond.b = { wie: 'keeper', hoek: 'rechts' }; }
        else { r.b.cond[k] ||= { wie: 'keeper', hoek: 'links' }; r.b.cond[k][f] = t.type === 'checkbox' ? t.checked : t.value; }
      }
      renderEditor();
    });
  }

  const draftKey = () => `draft:${missie.id}`;
  const saveDraft = () => ctx.store?.set(draftKey(), program);

  // ---------- spelregels per penalty
  function maakSituatie(m, nr, geschiedenis) {
    let k = m.keeper; let verd = m.verdediger;
    if (m.eindeloos) {
      const lvl = Math.min(4, Math.floor(nr / 3));
      k = { type: pick(['statisch', 'statisch', ...(lvl > 0 ? ['lerend'] : []), ...(lvl > 1 ? ['gretig'] : [])]), stand: 'random' };
      verd = lvl > 2 || (lvl > 1 && Math.random() < 0.5) ? 'random' : null;
    }
    const stand = k.stand === 'random' ? pick(HOEKEN) : k.stand;
    let verdediger = null;
    if (verd) verdediger = pick(HOEKEN.filter((h) => h !== stand));
    return { keeperType: k.type, stand, verdediger, afstand: m.afstand, vorige: geschiedenis.at(-1)?.hoek || null };
  }

  function evalCond(c, sit) {
    const one = (p) => {
      if (!p) return false;
      const v = p.wie === 'keeper' ? sit.stand === p.hoek : p.wie === 'verdediger' ? sit.verdediger === p.hoek : sit.vorige === p.hoek;
      return p.niet ? !v : v;
    };
    if (c.op === 'en') return one(c.a) && one(c.b);
    if (c.op === 'of') return one(c.a) || one(c.b);
    return one(c.a);
  }

  /** Voert het programma uit voor één penalty. Geeft { geschoten, hoek, fout, schijn, foutBlok } terug. */
  async function voerUit(sit) {
    const s = veld.state;
    const st = { pos: 0, schijn: null, geschoten: false, hoek: null, fout: null, foutBlok: null, stappen: 0 };
    const mark = (id, cls = 'is-run') => { root.querySelectorAll('.ss-blk.is-run').forEach((n) => n.classList.remove('is-run')); if (id) root.querySelector(`.ss-blk[data-id="${id}"]`)?.classList.add(cls); };

    async function run(list) {
      for (const b of list) {
        if (stopFlag || st.geschoten || st.fout) return;
        if (++st.stappen > 120) { st.fout = 'Je script blijft maar doorgaan. Zit er een herhaling in een herhaling?'; st.foutBlok = b.id; return; }
        mark(b.id);
        if (b.t === 'loop' || b.t === 'stap') {
          const n = b.t === 'stap' ? 1 : b.n;
          for (let i = 0; i < n; i++) {
            if (st.pos >= sit.afstand) { st.fout = 'De spits loopt voorbij de bal. Tel de stappen nog eens: hoeveel stappen is het tot de bal?'; st.foutBlok = b.id; return; }
            st.pos += 1;
            await veld.tween(s.striker, { y: s.striker.y - STEP }, 230);
          }
        } else if (b.t === 'herhaal') {
          for (let i = 0; i < b.n && !st.geschoten && !st.fout; i++) await run(b.body);
        } else if (b.t === 'als') {
          await veld.wait(220);
          await run(evalCond(b.cond, sit) ? b.dan : b.anders);
        } else if (b.t === 'schijn') {
          if (st.pos < sit.afstand) { st.fout = 'Een schijnbeweging werkt pas als je bij de bal staat.'; st.foutBlok = b.id; return; }
          st.schijn = b.hoek;
          const dir = b.hoek === 'links' ? -1 : b.hoek === 'rechts' ? 1 : 0;
          await veld.tween(s.striker, { lean: dir * 0.5, x: 300 + dir * 10 }, 180);
          if (sit.keeperType === 'gretig') veld.tween(s.keeper, { x: laneX(b.hoek), lean: dir * 0.9 }, 300);
          await veld.tween(s.striker, { lean: 0, x: 300 }, 180);
        } else if (b.t === 'schiet') {
          if (st.pos < sit.afstand) { st.fout = `De spits staat nog ${sit.afstand - st.pos} ${sit.afstand - st.pos === 1 ? 'stap' : 'stappen'} van de bal. Een computer doet precies wat je zegt, in die volgorde.`; st.foutBlok = b.id; return; }
          st.geschoten = true; st.hoek = b.hoek;
        }
        await veld.wait(60);
      }
    }
    await run(program);
    mark(st.foutBlok, 'is-bug');
    return st;
  }

  function keeperDuik(sit, st, geschiedenis) {
    if (sit.keeperType === 'gretig' && st.schijn) return st.schijn;
    if (sit.keeperType === 'lerend' && geschiedenis.length) return geschiedenis.at(-1).hoek; // onthoudt je vorige schot
    return sit.stand;
  }

  async function plaats(sit) {
    const s = veld.state;
    s.flash = null; s.trail = []; s.ballFlying = false;
    s.ball = { x: 300, y: BALL_Y, z: 0 };
    s.striker = { x: 300, y: BALL_Y + sit.afstand * STEP + 24, lean: 0 };
    s.keeper = { x: laneX(sit.stand), y: 92, lean: 0 };
    s.keeperLabel = { statisch: '', lerend: 'lerende keeper', gretig: 'gretige keeper' }[sit.keeperType] || '';
    s.defender = sit.verdediger ? { x: laneX(sit.verdediger), y: 190 } : null;
    await veld.wait(350);
  }

  async function schiet(sit, st, duik) {
    const s = veld.state;
    const tx = laneX(st.hoek); const ty = GOAL.y - 24;
    const geblokt = sit.verdediger === st.hoek;
    const dirK = duik === 'links' ? -1 : duik === 'rechts' ? 1 : 0;
    veld.tween(s.keeper, { x: laneX(duik), lean: dirK * 1.1 }, 380);
    s.ballFlying = true;
    ctx.audio?.play('click');
    if (geblokt) {
      await veld.tween(s.ball, { x: s.defender.x, y: s.defender.y + 14, z: 10 }, 320);
      await veld.tween(s.ball, { x: s.defender.x - 70, y: s.defender.y + 120, z: 0 }, 500);
      s.ballFlying = false;
      return { goal: false, reden: `De verdediger stond ${HOEK_LABEL[st.hoek]} en blokte je schot. Check ook waar de verdediger staat.` };
    }
    const gered = duik === st.hoek;
    await veld.tween(s.ball, { x: tx, y: gered ? 100 : ty, z: 18 }, 420, (k) => 1 - (1 - k) ** 2);
    s.ballFlying = false;
    if (gered) {
      await veld.tween(s.ball, { x: tx + (dirK || 1) * 60, y: 190, z: 0 }, 420);
      const why = sit.keeperType === 'lerend' ? `De keeper wist nog dat je de vorige keer ${HOEK_LABEL[st.hoek]} schoot.`
        : sit.keeperType === 'gretig' && st.schijn ? `De keeper volgde je schijnbeweging naar ${st.schijn}, en jij schoot daar ook heen.`
          : `De keeper stond ${HOEK_LABEL[sit.stand]} en jij schoot ${HOEK_LABEL[st.hoek]}.`;
      return { goal: false, reden: `Gestopt. ${why}` };
    }
    s.net = 1; s.flash = { hoek: st.hoek, goal: true };
    veld.burst(tx, ty, ['#c6f432', '#7c5cff', '#3ddcff', '#ffb547']);
    return { goal: true };
  }

  // ---------- spelen
  async function speel() {
    if (running) return;
    const m = missie;
    if (m.maxBlokken && countBlocks(program) > m.maxBlokken) { ctx.feedback.hint(`Je gebruikt te veel blokken (max. ${m.maxBlokken}). Welk blok kan iets meerdere keren doen?`); return; }
    if (!program.length) { ctx.feedback.hint('Je script is nog leeg. Klik op een blok om te beginnen.'); return; }
    running = true; stopFlag = false;
    root.classList.add('is-running');
    root.querySelectorAll('.ss-blk.is-bug').forEach((n) => n.classList.remove('is-bug'));
    const geschiedenis = []; let goals = 0; let nr = 0;
    const scoreEl = el('.ss-score');
    const paint = () => { scoreEl.innerHTML = m.eindeloos ? `Reeks <b>${goals}</b> · record ${eindRecord}` : `<b>${goals}</b> / ${nr} gescoord · nodig ${m.nodig} van ${m.pogingen}`; };
    paint();
    let laatsteFout = null;
    while (!stopFlag && nr < m.pogingen) {
      const sit = maakSituatie(m, nr, geschiedenis);
      await plaats(sit);
      const st = await voerUit(sit);
      nr += 1;
      if (stopFlag) break;
      if (st.fout) { laatsteFout = st.fout; ctx.feedback.coach(st.fout, { type: 'fout', ms: 6500 }); ctx.audio?.play('fout'); paint(); break; }
      if (!st.geschoten) { laatsteFout = 'Je script is klaar, maar de spits heeft niet geschoten. Mist er een schiet-blok, of zit het in een "als" die niet klopte?'; ctx.feedback.coach(laatsteFout, { type: 'fout', ms: 6500 }); paint(); break; }
      const duik = keeperDuik(sit, st, geschiedenis);
      const res = await schiet(sit, st, duik);
      geschiedenis.push({ hoek: st.hoek });
      if (res.goal) { goals += 1; ctx.audio?.play('goed'); } else { ctx.audio?.play('fout'); ctx.feedback.coach(res.reden, { type: 'hint', ms: 5000 }); veld.state.flash = { hoek: st.hoek, goal: false }; }
      paint();
      await veld.wait(650);
      if (m.eindeloos && !res.goal) break;
      if (!m.eindeloos && (nr - goals) > (m.pogingen - m.nodig)) break; // kan het doel niet meer halen
    }
    root.querySelectorAll('.ss-blk.is-run').forEach((n) => n.classList.remove('is-run'));
    running = false; root.classList.remove('is-running');
    if (stopFlag) return;
    afronden(goals, nr, laatsteFout);
  }

  function afronden(goals, nr, fout) {
    const m = missie;
    if (m.eindeloos) {
      const sterren = goals >= 20 ? 3 : goals >= 10 ? 2 : goals >= 5 ? 1 : 0;
      if (goals > eindRecord) { eindRecord = goals; ctx.store?.set('eindRecord', goals); }
      ctx.feedback.coach(goals >= 5 ? `Reeks van ${goals}! Je script werkt in veel verschillende situaties. Dat heet een algemene oplossing.` : `Reeks van ${goals}. Welke situatie had je script nog niet bedacht?`, { type: goals >= 5 ? 'goed' : 'hint', ms: 7000 });
      beloon(sterren, goals * 10, goals);
      return;
    }
    if (goals >= m.nodig) {
      const blokken = countBlocks(program);
      const sterren = 1 + (goals === m.pogingen ? 1 : 0) + (blokken <= optimum(m) ? 1 : 0);
      veld.burst(300, 200, ['#c6f432', '#7c5cff', '#3ddcff', '#ffb547']);
      ctx.feedback.burst?.(el('.ss-canvas'));
      ctx.feedback.coach(succesTekst(m, sterren, blokken), { type: 'goed', ms: 8000 });
      beloon(sterren, 30 + sterren * 15, goals);
      toonVolgende();
    } else {
      if (!fout) ctx.feedback.coach(`${goals} van de ${nr} gescoord, je had er ${m.nodig} nodig. Kijk naar de penalty's die misgingen: wat was er anders?`, { type: 'hint', ms: 7000 });
      // Ook een mislukte poging telt als poging: zo ziet de docent wie vastloopt.
      complete({ score: goals, stars: 0, xp: 0, data: { missie: m.id, gelukt: false } });
    }
  }

  const optimum = (m) => ({ s1: 2, s2: 2, s3: 2, p1: 3, p2: 4, p3: 4, m1: 4, m2: 6, m3: 3 }[m.id] ?? 99);
  function succesTekst(m, sterren, blokken) {
    const tip = sterren < 3 && blokken > optimum(m) ? ` Het kan met ${optimum(m)} blokken. Lukt het korter?` : '';
    return ({
      s1: 'Goal! Een algoritme is een stappenplan: eerst lopen, dan schieten.',
      s2: 'Gerepareerd. De volgorde was fout: een computer kan niet schieten voordat hij bij de bal is. Zo debug je: afspelen, kijken, aanpassen.',
      s3: 'Goed gezien. Je keek eerst naar de situatie en koos toen een hoek.',
      p1: 'Met "herhaal" laat je één blok meerdere keren werken. Zo hou je een script kort.',
      p2: 'Je script beslist zelf. Met "als ... dan ... anders" reageert een programma op wat er gebeurt.',
      p3: 'Testen loont: het script leek goed, maar schoot altijd links. Nu werkt het in elke situatie.',
      m1: 'Je bent de lerende keeper te slim af door je vorige schot te gebruiken. Je programma onthoudt iets: dat is data.',
      m2: 'EN, OF en NIET heten logische operatoren. Daarmee combineer je voorwaarden.',
      m3: 'Je stuurt de keeper de verkeerde kant op. Een slim algoritme gebruikt hoe de tegenstander werkt.',
    }[m.id] || 'Gehaald!') + tip;
  }

  function beloon(sterren, xpBasis, score) {
    if (sterren <= 0) return;
    const key = `sterren:${missie.id}`;
    const eerder = ctx.store?.get(key, 0) || 0;
    if (sterren > eerder) ctx.store?.set(key, sterren);
    const xp = sterren > eerder ? xpBasis : 5; // nieuwe sterren leveren XP op, herhalen bijna niets
    renderTabs();
    complete({ score, stars: sterren, xp, data: { missie: missie.id } });
  }

  function toonVolgende() {
    const list = MISSIES[niveau]; const i = list.indexOf(missie);
    const btn = el('[data-act="next"]');
    btn.hidden = i >= list.length - 1;
  }

  // ---------- missies
  function renderTabs() {
    el('.ss-tabs').innerHTML = MISSIES[niveau].map((m, i) => {
      const s = ctx.store?.get(`sterren:${m.id}`, 0) || 0;
      return `<button type="button" class="ss-tab" data-m="${m.id}" aria-current="${m === missie}"><span>${m.eindeloos ? '∞' : i + 1}</span>${esc(m.titel)}<i>${'★'.repeat(s)}${'☆'.repeat(m.eindeloos ? 0 : 3 - s)}</i></button>`;
    }).join('');
  }

  function kiesMissie(m) {
    if (running) return;
    missie = m; target = null;
    const draft = ctx.store?.get(`draft:${m.id}`);
    program = withIds(clone(Array.isArray(draft) && draft.length ? draft : m.start));
    el('.ss-intro').textContent = m.intro;
    el('.ss-score').textContent = m.eindeloos ? `Record ${eindRecord}` : `Nodig: ${m.nodig} van ${m.pogingen}`;
    el('[data-act="next"]').hidden = true;
    renderTabs(); renderEditor();
    plaats(maakSituatie(m, 0, []));
  }

  return {
    init(c) {
      ctx = c; root = c.root; niveau = c.level;
      eindRecord = ctx.store?.get('eindRecord', 0) || 0;
      const css = document.createElement('link');
      css.rel = 'stylesheet'; css.href = new URL('../../css/modules/strafschop-script.css', import.meta.url).href;
      root.append(css);
      root.classList.add('ss');
      root.insertAdjacentHTML('beforeend', `
        <div class="ss-top"><div class="ss-tabs" role="tablist"></div></div>
        <div class="ss-main">
          <section class="ss-editor" aria-label="Jouw script">
            <p class="ss-intro"></p>
            <div class="ss-palette" aria-label="Blokken"></div>
            <div class="ss-prog"></div>
            <div class="ss-bar">
              <span class="ss-count"></span>
              <button type="button" class="ss-btn" data-act="reset">Opnieuw</button>
            </div>
          </section>
          <section class="ss-pitch">
            <canvas class="ss-canvas" aria-label="Voetbalveld met doel, keeper en spits"></canvas>
            <div class="ss-bar">
              <span class="ss-score" aria-live="polite"></span>
              <button type="button" class="ss-btn ss-btn--stop" data-act="stop">Stop</button>
              <button type="button" class="ss-btn ss-btn--go" data-act="play">Speel af</button>
              <button type="button" class="ss-btn" data-act="next" hidden>Volgende missie</button>
            </div>
          </section>
        </div>`);
      veld = new Veld(el('.ss-canvas'));
      editorEvents();
      el('.ss-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (b) kiesMissie(MISSIES[niveau].find((m) => m.id === b.dataset.m)); });
      el('[data-act="play"]').addEventListener('click', speel);
      el('[data-act="stop"]').addEventListener('click', () => { stopFlag = true; });
      el('[data-act="reset"]').addEventListener('click', () => { if (running) return; program = withIds(clone(missie.start)); target = null; renderEditor(); });
      el('[data-act="next"]').addEventListener('click', () => { const l = MISSIES[niveau]; kiesMissie(l[l.indexOf(missie) + 1]); });
      const eersteOpen = MISSIES[niveau].find((m) => !(ctx.store?.get(`sterren:${m.id}`, 0))) || MISSIES[niveau][0];
      kiesMissie(eersteOpen);
    },
    start() { /* de leerling start zelf met "Speel af" */ },
    pause() { if (veld) veld.paused = true; },
    resume() { if (veld) veld.paused = false; },
    destroy() { stopFlag = true; veld?.destroy(); root?.replaceChildren(); root?.classList.remove('ss', 'is-running'); },
    onComplete(cb) { complete = cb; },
  };
}

export default createModule();
