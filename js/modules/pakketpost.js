// Pakketpost: volg een internetpakketje van je laptop op school naar de server van Google.
//
// Starter    Bouw de route: zet de stations in de goede volgorde en verstuur het pakketje.
// Pro        Pakketjes-detective: lees een zaak en wijs aan waar het pakketje stopt of omrijdt.
// Master     Puzzel de pakketjes: zet binnengekomen pakketjes op volgnummer en vraag ontbrekende opnieuw aan.
// Eindeloos  Steeds langere berichten, meer pakketjes en meer die kwijtraken.
//
// Leerdoelen: 21A-1 (netwerk), 21A-2 (werking internet), 23A-3 (firewall, proxy).

const SVGNS = 'http://www.w3.org/2000/svg';

const STATIONS = {
  laptop:    { naam: 'Jouw laptop',        rol: 'Maakt de pakketjes en zet de adressen erop.' },
  switch:    { naam: 'Switch',             rol: 'Verbindt de apparaten binnen één netwerk, zoals alle laptops in het lokaal.' },
  router:    { naam: 'Router',             rol: 'Verbindt verschillende netwerken en kiest de beste route.' },
  proxy:     { naam: 'Proxyserver',        rol: 'Controleert op school welke websites wel en niet mogen.' },
  firewall:  { naam: 'Firewall',           rol: 'De poortwachter van de school: houdt gevaarlijk verkeer tegen.' },
  modem:     { naam: 'Modem',              rol: 'Zet het signaal om, zodat het over de kabel van de provider kan.' },
  internet:  { naam: 'Internet',           rol: 'Heel veel routers, kabels en zeekabels. Er zijn altijd meerdere routes.' },
  gfirewall: { naam: 'Firewall Google',    rol: 'Ook Google controleert of een pakketje veilig is.' },
  server:    { naam: 'Server Google',      rol: 'Stuurt de website in pakketjes terug naar jouw IP-adres.' },
};
const ROUTE = ['laptop', 'switch', 'router', 'proxy', 'firewall', 'modem', 'internet', 'gfirewall', 'server'];

// Waarom hoort dit station op deze plek? Gebruikt als hint bij een fout in de route.
const WAAROM = {
  switch: 'Je laptop zit eerst in het netwerk van het lokaal. Welk apparaat verbindt de laptops in één netwerk?',
  router: 'Het pakketje moet van het netwerk van het lokaal naar een ander netwerk. Wie kiest de route tussen netwerken?',
  proxy: 'Voordat het pakketje de school uit gaat, checkt de school of de website wel mag. Welk station doet dat?',
  firewall: 'Na de check op websites komt de poortwachter die gevaarlijk verkeer tegenhoudt.',
  modem: 'Het laatste station van de school zet het signaal om voor de kabel van de provider.',
  internet: 'Na de modem gaat het pakketje de wijde wereld in: kabels, routers en zeekabels.',
  gfirewall: 'Bij Google aangekomen controleert eerst hun poortwachter het pakketje.',
};

// Zaken voor de detective (Pro). uitkomst: 'aan' | 'stop' | 'omweg'
const ZAKEN = [
  { titel: 'Mila\'s schildpad-vraag', tekst: 'Tijdens biologie typt Mila: "Hoe oud kan een schildpad worden?" Haar laptop weet het IP-adres van Google en alles werkt.', station: null, uitkomst: 'aan',
    uitleg: 'Geen verboden website, geen gevaar en alle apparaten werken. Het pakketje komt gewoon aan.' },
  { titel: 'Kai\'s gamesite', tekst: 'Kai wil in de les een gamesite openen. Die website staat op school op de lijst van sites die niet mogen.', station: 'proxy', uitkomst: 'stop',
    uitleg: 'De proxyserver ziet dat de site op school niet mag en houdt het pakketje tegen. Kai krijgt een blokkeerpagina.' },
  { titel: 'Verdachte bijlage', tekst: 'Iemand stuurt een pakketje met een stukje schadelijke code naar de server van Google. Op school ziet het er nog normaal uit.', station: 'gfirewall', uitkomst: 'stop',
    uitleg: 'De firewall van Google controleert ook. Die herkent de schadelijke code en laat het pakketje niet door.' },
  { titel: 'Kabel kapot', tekst: 'Een schip heeft per ongeluk een zeekabel kapotgetrokken. Sara zoekt net iets op.', station: 'internet', uitkomst: 'omweg',
    uitleg: 'Het internet is robuust: er zijn heel veel routes. Het pakketje neemt een andere kabel en komt toch aan, met een omweg.' },
  { titel: 'Geen adres', tekst: 'Bij Noah werkt de DNS niet. Zijn laptop weet niet welk IP-adres bij google.nl hoort.', station: 'laptop', uitkomst: 'stop',
    uitleg: 'Zonder IP-adres van de ontvanger kan de laptop geen adres op het pakketje zetten. Het pakketje vertrekt niet eens.' },
  { titel: 'Modem uit', tekst: 'De conciërge heeft per ongeluk de stekker van de modem van school eruit getrokken.', station: 'modem', uitkomst: 'stop',
    uitleg: 'Zonder modem kan het signaal niet over de kabel van de provider. Het pakketje komt niet op het internet.' },
  { titel: 'Pakketje kwijt', tekst: 'Google stuurt een foto terug in 3 pakketjes. Pakketje 2 raakt onderweg op het internet kwijt.', station: 'internet', uitkomst: 'omweg',
    uitleg: 'De laptop merkt dat nummer 2 ontbreekt en vraagt het opnieuw aan. Het komt alsnog aan, alleen later.' },
];

const BERICHTEN = [
  'Een schildpad kan wel honderd jaar oud worden',
  'Zeekabels zijn ongeveer zo dik als een tuinslang',
  'Het eerste internetbericht was LO want toen crashte het',
  'Nederland was het eerste Europese land op internet',
  'Een pakketje kan in een fractie van een seconde de oceaan over',
  'Een firewall is de poortwachter van een netwerk',
  'De DNS werkt als de contactenlijst van je telefoon',
  'Meer dan vijfhonderd zeekabels liggen op de bodem van de oceaan',
];

// ---------------------------------------------------------------- tekeningen
const GLYPH = {
  laptop: '<rect x="-15" y="-12" width="30" height="19" rx="2"/><path d="M-19 11h38"/>',
  switch: '<rect x="-17" y="-8" width="34" height="16" rx="3"/><path d="M-11 0h2M-5 0h2M1 0h2M7 0h2"/>',
  router: '<rect x="-16" y="-2" width="32" height="12" rx="3"/><path d="M-9-2l-4-12M9-2l4-12M-8 4h2M-2 4h2"/>',
  proxy: '<path d="M0-15l13 5v8c0 9-6 14-13 17-7-3-13-8-13-17v-8z"/><path d="M-6 0h12M-4 5h8"/>',
  firewall: '<rect x="-16" y="-12" width="32" height="24" rx="2"/><path d="M-16-4h32M-16 4h32M-6-12v8M6-4v8M-6 4v8"/>',
  modem: '<rect x="-16" y="0" width="32" height="12" rx="3"/><path d="M-8-4a11 11 0 0 1 16 0M-4-8a6 6 0 0 1 8 0"/>',
  internet: '<circle r="15"/><path d="M-15 0h30M0-15c-6 6-6 24 0 30M0-15c6 6 6 24 0 30"/>',
  gfirewall: '<rect x="-16" y="-12" width="32" height="24" rx="2"/><path d="M-16-4h32M-16 4h32M-6-12v8M6-4v8M-6 4v8"/>',
  server: '<rect x="-14" y="-15" width="28" height="9" rx="2"/><rect x="-14" y="-4" width="28" height="9" rx="2"/><rect x="-14" y="7" width="28" height="9" rx="2"/><path d="M7-11h2M7 0h2M7 11h2"/>',
};

// Slangvorm: school bovenin (links naar rechts), buitenwereld onderin (rechts naar links).
const POS = [[90, 90], [280, 90], [470, 90], [660, 90], [850, 90], [850, 300], [600, 300], [360, 300], [120, 300]];

function el(name, attrs = {}, html = '') {
  const n = document.createElementNS(SVGNS, name);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (html) n.innerHTML = html;
  return n;
}
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const shuffle = (a, rnd = Math.random) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------- module
function createPakketpost() {
  let ctx; let root; let done = () => {};
  let alive = true; let paused = false;
  const timers = new Set();
  const wait = (ms) => new Promise((r) => { const t = setTimeout(() => { timers.delete(t); r(); }, ms); timers.add(t); });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- gedeelde kaart
  function drawMap(holder, { slots = ROUTE, onNode } = {}) {
    const svg = el('svg', { viewBox: '0 0 940 390', class: 'pp-map', role: 'img', 'aria-label': 'Route van het pakketje' });
    svg.append(
      el('rect', { x: 14, y: 18, width: 912, height: 150, rx: 22, class: 'pp-zone pp-zone--school' }),
      el('text', { x: 34, y: 44, class: 'pp-zone__label' }, 'SCHOOLNETWERK'),
      el('rect', { x: 14, y: 226, width: 912, height: 150, rx: 22, class: 'pp-zone pp-zone--net' }),
      el('text', { x: 34, y: 252, class: 'pp-zone__label' }, 'DE WIJDE WERELD'),
    );
    const d = POS.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
    svg.append(el('path', { d, class: 'pp-wire' }), el('path', { d, class: 'pp-wire pp-wire--flow' }));
    const nodes = POS.map(([x, y], i) => {
      const g = el('g', { class: 'pp-node', transform: `translate(${x} ${y})`, 'data-i': i, tabindex: onNode ? 0 : -1 });
      g.append(el('rect', { x: -62, y: -46, width: 124, height: 92, rx: 18, class: 'pp-node__bg' }));
      g.append(el('g', { class: 'pp-node__glyph', transform: 'translate(0 -10)' }));
      g.append(el('text', { y: 32, class: 'pp-node__label' }));
      svg.append(g);
      if (onNode) {
        g.setAttribute('role', 'button');
        g.addEventListener('click', () => onNode(i, g));
        g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onNode(i, g); } });
      }
      return g;
    });
    const packet = el('g', { class: 'pp-packet', opacity: 0 }, '<rect x="-13" y="-10" width="26" height="20" rx="5"/><path d="M-13-6l13 9 13-9"/>');
    svg.append(packet);
    holder.append(svg);
    const paint = (list) => list.forEach((id, i) => {
      const g = nodes[i];
      g.querySelector('.pp-node__glyph').innerHTML = id ? GLYPH[id] : '<path d="M-8 0h16M0-8v16" class="pp-plus"/>';
      g.querySelector('.pp-node__label').textContent = id ? STATIONS[id].naam : 'Leeg';
      g.classList.toggle('is-empty', !id);
      g.setAttribute('aria-label', id ? STATIONS[id].naam : `Plek ${i + 1}: leeg`);
    });
    paint(slots);
    return { svg, nodes, packet, paint };
  }

  /** Laat het pakketje van station a naar b reizen. */
  async function travel(map, from, to, { ms = 520, detour = false } = {}) {
    const [x1, y1] = POS[from]; const [x2, y2] = POS[to];
    map.packet.setAttribute('opacity', 1);
    if (reduced) { map.packet.setAttribute('transform', `translate(${x2} ${y2 - 52})`); await wait(120); return; }
    const t0 = performance.now();
    await new Promise((resolve) => {
      const step = (now) => {
        if (!alive) return resolve();
        if (paused) { requestAnimationFrame(step); return; }
        const t = Math.min(1, (now - t0) / ms);
        const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
        const bulge = detour ? Math.sin(t * Math.PI) * 80 : 0;
        const x = x1 + (x2 - x1) * e; const y = y1 + (y2 - y1) * e - 52 + bulge;
        map.packet.setAttribute('transform', `translate(${x} ${y})`);
        if (t < 1) requestAnimationFrame(step); else resolve();
      };
      requestAnimationFrame(step);
    });
  }

  function flash(node, cls, ms = 900) { node.classList.add(cls); const t = setTimeout(() => node.classList.remove(cls), ms); timers.add(t); }

  function header(titel, tekst) {
    return `<div class="pp-head"><h3>${esc(titel)}</h3><p>${esc(tekst)}</p></div>`;
  }

  // ---------- Starter: bouw de route
  function startRoute() {
    let attempts = 0;
    const slots = ROUTE.map((id, i) => (i === 0 || i === ROUTE.length - 1 ? id : null));
    let pool = shuffle(ROUTE.slice(1, -1));
    root.innerHTML = `${header('Bouw de route', 'Tik op een station om het op de eerstvolgende lege plek te zetten. Tik op een geplaatst station om het terug te leggen. Klaar? Verstuur het pakketje.')}
      <div class="pp-mapwrap"></div>
      <div class="pp-tray" aria-label="Stations om te plaatsen"></div>
      <div class="pp-bar"><button type="button" class="btn btn--primary btn--lg" data-act="send" disabled>Verstuur pakketje</button></div>`;
    const map = drawMap(root.querySelector('.pp-mapwrap'), {
      slots,
      onNode: (i) => {
        if (busy || i === 0 || i === ROUTE.length - 1 || !slots[i]) return;
        pool.push(slots[i]); slots[i] = null; ctx.audio.play('click'); paint();
      },
    });
    const tray = root.querySelector('.pp-tray');
    const send = root.querySelector('[data-act="send"]');
    let busy = false;
    const paint = () => {
      map.paint(slots);
      map.nodes.forEach((n) => n.classList.remove('is-wrong', 'is-ok'));
      tray.innerHTML = pool.map((id) => `<button type="button" class="pp-tile" data-id="${id}"><svg viewBox="-22 -22 44 44" aria-hidden="true">${GLYPH[id]}</svg><span>${STATIONS[id].naam}</span></button>`).join('')
        || '<p class="pp-tray__done">Alle stations staan op hun plek.</p>';
      send.disabled = slots.some((s) => !s);
    };
    tray.addEventListener('click', (e) => {
      const b = e.target.closest('.pp-tile'); if (!b || busy) return;
      const free = slots.indexOf(null); if (free < 0) return;
      slots[free] = b.dataset.id; pool = pool.filter((x) => x !== b.dataset.id);
      ctx.audio.play('click'); paint();
    });
    send.addEventListener('click', async () => {
      if (busy || send.disabled) return;
      busy = true; send.disabled = true; attempts += 1;
      const wrong = slots.findIndex((s, i) => s !== ROUTE[i]);
      const stopAt = wrong < 0 ? ROUTE.length - 1 : wrong;
      map.packet.setAttribute('transform', `translate(${POS[0][0]} ${POS[0][1] - 52})`);
      for (let i = 1; i <= stopAt; i++) {
        await travel(map, i - 1, i);
        if (!alive) return;
        if (i < stopAt || wrong < 0) { flash(map.nodes[i], 'is-ok', 700); ctx.audio.play('click'); }
      }
      if (wrong >= 0) {
        map.nodes[wrong].classList.add('is-wrong');
        ctx.audio.play('fout');
        ctx.feedback.coach(`Het pakketje strandt bij ${STATIONS[slots[wrong]].naam}. ${WAAROM[ROUTE[wrong]]}`, { type: 'hint', ms: 8000 });
        await wait(900);
        map.packet.setAttribute('opacity', 0);
        // Alles vanaf de fout gaat terug naar de bak, de goede stappen blijven staan.
        for (let i = wrong; i < ROUTE.length - 1; i++) { if (slots[i]) pool.push(slots[i]); slots[i] = null; }
        busy = false; paint();
        map.nodes[wrong].classList.add('is-wrong');
        return;
      }
      ctx.audio.play('goed');
      ctx.feedback.burst(map.nodes[ROUTE.length - 1]);
      // Het antwoord gaat terug naar je laptop.
      for (let i = ROUTE.length - 1; i > 0; i--) await travel(map, i, i - 1, { ms: 180 });
      if (!alive) return;
      const stars = attempts === 1 ? 3 : attempts === 2 ? 2 : 1;
      ctx.feedback.coach('Aangekomen. Laptop, switch, router, proxy, firewall, modem, internet, firewall en server. En het antwoord reist net zo hard terug.', { type: 'goed', ms: 8000 });
      finish({ score: Math.max(10 - attempts, 1), stars, titel: 'Route gebouwd', tekst: attempts === 1 ? 'In één keer goed.' : `Gelukt in ${attempts} pogingen. Fouten maken hoort erbij: zo leer je wat elk station doet.` });
    });
    paint();
  }

  // ---------- Pro: detective
  function startDetective() {
    const zaken = ZAKEN;
    let idx = 0; let goed = 0; let busy = false;
    root.innerHTML = `<div class="pp-case" aria-live="polite"></div><div class="pp-mapwrap"></div>
      <div class="pp-bar pp-bar--case">
        <button type="button" class="btn btn--lg" data-act="aan">Komt gewoon aan</button>
        <span class="pp-or">of tik op het station waar het misgaat</span>
      </div>
      <div class="pp-pop" hidden></div>`;
    const caseBox = root.querySelector('.pp-case');
    const pop = root.querySelector('.pp-pop');
    const map = drawMap(root.querySelector('.pp-mapwrap'), { onNode: (i, g) => !busy && ask(i, g) });

    const showCase = () => {
      const z = zaken[idx];
      map.nodes.forEach((n) => n.classList.remove('is-wrong', 'is-ok', 'is-picked'));
      map.packet.setAttribute('opacity', 0);
      caseBox.innerHTML = `<span class="pp-case__n">Zaak ${idx + 1} van ${zaken.length}</span><h3>${esc(z.titel)}</h3><p>${esc(z.tekst)}</p>
        <div class="pp-dots">${zaken.map((_, i) => `<i class="${i < idx ? 'done' : i === idx ? 'now' : ''}"></i>`).join('')}</div>`;
    };
    const ask = (i, g) => {
      map.nodes.forEach((n) => n.classList.toggle('is-picked', n === g));
      const r = g.getBoundingClientRect(); const box = root.getBoundingClientRect();
      pop.hidden = false;
      pop.style.left = `${Math.min(Math.max(r.left - box.left + r.width / 2, 120), box.width - 120)}px`;
      pop.style.top = `${r.bottom - box.top + 8}px`;
      pop.innerHTML = `<b>${STATIONS[ROUTE[i]].naam}</b>
        <button type="button" class="btn btn--small" data-out="stop">Pakketje stopt hier</button>
        <button type="button" class="btn btn--small" data-out="omweg">Omweg of opnieuw</button>`;
      pop.querySelectorAll('[data-out]').forEach((b) => b.addEventListener('click', () => answer(ROUTE[i], b.dataset.out)));
    };
    root.querySelector('[data-act="aan"]').addEventListener('click', () => !busy && answer(null, 'aan'));

    async function answer(station, uitkomst) {
      busy = true; pop.hidden = true;
      const z = zaken[idx];
      const ok = z.uitkomst === uitkomst && (z.uitkomst === 'aan' || z.station === station);
      if (ok) goed += 1;
      await playCase(z);
      if (!alive) return;
      ctx.audio.play(ok ? 'goed' : 'fout');
      ctx.feedback.coach(`${ok ? 'Goed gezien.' : 'Net niet.'} ${z.uitleg}`, { type: ok ? 'goed' : 'hint', ms: 9000 });
      await wait(1600);
      idx += 1; busy = false;
      if (idx < zaken.length) { showCase(); return; }
      const stars = goed >= 7 ? 3 : goed >= 6 ? 2 : goed >= 4 ? 1 : 0;
      finish({ score: goed, stars, titel: `${goed} van ${zaken.length} zaken opgelost`,
        tekst: stars ? 'Je weet waar een pakketje kan stranden en waarom.' : 'Kijk nog eens naar wat elk station doet en probeer het opnieuw.' });
    }

    async function playCase(z) {
      const stop = z.station ? ROUTE.indexOf(z.station) : ROUTE.length - 1;
      map.packet.setAttribute('transform', `translate(${POS[0][0]} ${POS[0][1] - 52})`);
      map.packet.setAttribute('opacity', 1);
      if (z.station === 'laptop' && z.uitkomst === 'stop') { map.nodes[0].classList.add('is-wrong'); await wait(700); return; }
      for (let i = 1; i < ROUTE.length; i++) {
        const detour = z.uitkomst === 'omweg' && i === stop;
        await travel(map, i - 1, i, { ms: detour ? 1100 : 380, detour });
        if (!alive) return;
        if (z.uitkomst === 'stop' && i === stop) { map.nodes[i].classList.add('is-wrong'); return; }
        flash(map.nodes[i], 'is-ok', 600);
      }
    }
    showCase();
  }

  // ---------- Master en eindeloos: puzzel de pakketjes
  function startPuzzel(endless) {
    let ronde = 0; let fouten = 0; let totaal = 0;
    const rondes = endless ? Infinity : 3;

    const nieuweRonde = () => {
      ronde += 1;
      const zin = BERICHTEN[Math.floor(Math.random() * BERICHTEN.length)];
      const woorden = zin.split(' ');
      const per = Math.max(1, Math.round(woorden.length / Math.min(6 + ronde, 10)));
      const pakketjes = [];
      for (let i = 0; i < woorden.length; i += per) pakketjes.push(woorden.slice(i, i + per).join(' '));
      const nKwijt = endless ? Math.min(1 + Math.floor(ronde / 2), Math.max(1, pakketjes.length - 3)) : (ronde >= 2 ? 2 : 1);
      const kwijt = new Set(shuffle(pakketjes.map((_, i) => i)).slice(0, nKwijt));
      let binnen = shuffle(pakketjes.map((t, i) => ({ n: i + 1, t })).filter((p) => !kwijt.has(p.n - 1)));
      const geplaatst = Array(pakketjes.length).fill(null);
      let aangevraagd = new Set();

      root.innerHTML = `${header(`Puzzel de pakketjes · ronde ${ronde}${endless ? '' : ` van ${rondes}`}`, 'Een bericht is in genummerde pakketjes binnengekomen, door elkaar. Zet ze op volgorde. Ontbreekt er een nummer? Vraag dat pakketje opnieuw aan.')}
        <div class="pp-inbox" aria-label="Binnengekomen pakketjes"></div>
        <ol class="pp-line" aria-label="Het bericht op volgorde"></ol>
        <div class="pp-bar"><button type="button" class="btn btn--primary btn--lg" data-act="check">Lees het bericht</button></div>`;
      const inbox = root.querySelector('.pp-inbox');
      const line = root.querySelector('.pp-line');
      const paint = () => {
        inbox.innerHTML = binnen.map((p) => `<button type="button" class="pp-pkt" data-n="${p.n}"><b>#${p.n}</b>${esc(p.t)}</button>`).join('') || '<p class="pp-tray__done">Alle pakketjes liggen in de rij.</p>';
        line.innerHTML = geplaatst.map((p, i) => p
          ? `<li><button type="button" class="pp-pkt is-placed" data-slot="${i}"><b>#${p.n}</b>${esc(p.t)}</button></li>`
          : `<li><span class="pp-gap">#${i + 1}${kwijt.has(i) && !aangevraagd.has(i) ? ` <button type="button" class="btn btn--small" data-ask="${i}">Vraag opnieuw aan</button>` : ''}</span></li>`).join('');
      };
      inbox.addEventListener('click', (e) => {
        const b = e.target.closest('.pp-pkt'); if (!b) return;
        const p = binnen.find((x) => x.n === Number(b.dataset.n));
        // Eerste lege plek waar een pakketje kan liggen (niet op een gat dat nog aangevraagd moet worden).
        const slot = geplaatst.findIndex((x, i) => !x && !(kwijt.has(i) && !aangevraagd.has(i)));
        if (slot < 0) return;
        geplaatst[slot] = p; binnen = binnen.filter((x) => x !== p);
        ctx.audio.play('click'); paint();
      });
      line.addEventListener('click', (e) => {
        const ask = e.target.closest('[data-ask]');
        if (ask) {
          const i = Number(ask.dataset.ask);
          aangevraagd.add(i);
          binnen = [...binnen, { n: i + 1, t: pakketjes[i] }];
          ctx.audio.play('goed');
          ctx.feedback.coach(`Pakketje #${i + 1} is opnieuw verstuurd en net binnengekomen. Zo werkt het echt: de ontvanger merkt dat een nummer ontbreekt.`, { type: 'info', ms: 6000 });
          paint(); return;
        }
        const b = e.target.closest('[data-slot]'); if (!b) return;
        const i = Number(b.dataset.slot);
        binnen.push(geplaatst[i]); geplaatst[i] = null; paint();
      });
      root.querySelector('[data-act="check"]').addEventListener('click', () => {
        if (geplaatst.some((x) => !x)) {
          const mis = geplaatst.findIndex((x) => !x);
          ctx.feedback.hint(kwijt.has(mis) && !aangevraagd.has(mis)
            ? `Pakketje #${mis + 1} is nooit aangekomen. Kijk in de rij: daar kun je het opnieuw aanvragen.`
            : 'Er zijn nog lege plekken in de rij. Zet eerst alle pakketjes neer.');
          return;
        }
        const fout = geplaatst.findIndex((p, i) => p.n !== i + 1);
        if (fout >= 0) {
          fouten += 1;
          ctx.audio.play('fout');
          line.children[fout]?.classList.add('is-wrong');
          ctx.feedback.hint(`Plek ${fout + 1} klopt niet. Kijk naar het volgnummer op elk pakketje: daarom staat het er ook op.`);
          return;
        }
        totaal += 1;
        ctx.audio.play('goed');
        ctx.feedback.burst(line);
        ctx.feedback.coach(`"${zin}." Het bericht is compleet.`, { type: 'goed', ms: 6000 });
        if (ronde >= rondes) {
          const stars = fouten === 0 ? 3 : fouten <= 2 ? 2 : 1;
          finish({ score: totaal * 10 - fouten, stars, titel: 'Alle berichten compleet', tekst: 'Je zette pakketjes op volgnummer en vroeg ontbrekende opnieuw aan, net als je laptop.' });
        } else {
          const t = setTimeout(nieuweRonde, 1400); timers.add(t);
          if (endless) ctx.store.set('record', Math.max(ctx.store.get('record', 0), totaal));
        }
      });
      paint();
    };

    if (endless) {
      root.addEventListener('click', (e) => { if (e.target.closest('[data-act="stop"]')) finish({ score: totaal, stars: totaal >= 6 ? 3 : totaal >= 4 ? 2 : totaal >= 2 ? 1 : 0, titel: `${totaal} berichten compleet`, tekst: `Je record: ${Math.max(ctx.store.get('record', 0), totaal)}.` }); });
    }
    nieuweRonde();
    if (endless) {
      const bar = document.createElement('div'); bar.className = 'pp-endless';
      bar.innerHTML = '<button type="button" class="btn btn--ghost" data-act="stop">Stoppen en punten pakken</button>';
      root.after?.(bar);
      root._endlessBar = bar;
    }
  }

  // ---------- einde van een ronde
  function finish({ score, stars, titel, tekst }) {
    const xp = stars ? 15 + stars * 10 : 0;
    const best = ctx.store.get(`best:${ctx.level}`, 0);
    const xpGain = stars > best ? xp : Math.min(xp, 5);
    if (stars > best) ctx.store.set(`best:${ctx.level}`, stars);
    root._endlessBar?.remove();
    root.innerHTML = `<div class="pp-done">
      <div class="pp-done__stars">${[0, 1, 2].map((i) => `<i class="${i < stars ? 'on' : ''}"></i>`).join('')}</div>
      <h3>${esc(titel)}</h3><p>${esc(tekst)}</p>
      <button type="button" class="btn btn--primary" data-act="again">Nog een keer</button></div>`;
    root.querySelector('[data-act="again"]').addEventListener('click', () => api.start());
    done({ score, stars, xp: xpGain, data: { level: ctx.level } });
  }

  const api = {
    init(c) {
      ctx = c; root = c.root; alive = true;
      if (!document.querySelector('link[data-pp-css]')) {
        const css = document.createElement('link');
        css.rel = 'stylesheet'; css.dataset.ppCss = '1';
        css.href = new URL('../../css/modules/pakketpost.css', import.meta.url).href;
        document.head.append(css);
      }
      root.classList.add('pp');
    },
    start() {
      root._endlessBar?.remove();
      if (ctx.level === 'starter') startRoute();
      else if (ctx.level === 'pro') startDetective();
      else startPuzzel(ctx.level === 'eindeloos');
    },
    pause() { paused = true; },
    resume() { paused = false; },
    destroy() {
      alive = false;
      timers.forEach(clearTimeout); timers.clear();
      root?._endlessBar?.remove();
      if (root) { root.innerHTML = ''; root.classList.remove('pp'); }
    },
    onComplete(cb) { done = cb; },
  };
  return api;
}

export default createPakketpost();
export { createPakketpost, ROUTE, STATIONS, ZAKEN };
