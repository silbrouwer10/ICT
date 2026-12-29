// Duel: 60 seconden, twee klasgenoten, precies dezelfde puzzels. Je ziet alleen elkaars schuilnaam en figuur.
// Is er niemand, of speel je liever alleen, dan is er een computer-tegenstander.

import { getSync } from '../core/sync-adapter.js';
import { classroomState } from '../core/classroom-live.js';
import { PUZZELS, maakPuzzel, toonPuzzel, dobbel } from '../core/puzzels.js';
import { avatarSVG } from '../core/avatar.js';
import { audio } from '../core/audio.js';
import { feedback } from '../core/feedback.js';
import { recordResult, settleBadges } from '../core/rewards.js';
import { currentStudent } from '../core/session.js';
import { loadCss } from '../core/game-kit.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';

const DUUR = 60;
const MIX = ['bits', 'toetsen', 'nepadres', 'robot', 'pixels', 'poorten', 'typen', 'debug', 'volgorde'];
const KIES = ['bits', 'toetsen', 'nepadres', 'robot', 'pixels', 'poorten', 'typen', 'debug'];
const BOTS = [{ id: 'rustig', t: 'Rustig', traag: 13 }, { id: 'vlot', t: 'Vlot', traag: 8.5 }, { id: 'razend', t: 'Razendsnel', traag: 5 }];
const BOT = { naam: 'Byte de computer', figuur: { figuur: 'kubus', skin: 'cyaan', extra: 'geen', achtergrond: 'bg-violet' } };
const punten = (i) => 10 + Math.min(10, Math.floor(i / 2) * 2); // latere puzzels zijn lastiger en leveren meer op

/** Puzzel nummer i van een duel. Hangt alleen af van seed en nummer, dus voor allebei gelijk. */
export function duelPuzzel(spel, seed, i) {
  const r = dobbel(seed + i * 7919); const soort = PUZZELS[spel] ? spel : MIX[(Math.floor(dobbel(seed)() * MIX.length) + i) % MIX.length];
  return maakPuzzel(soort, 1 + Math.min(7, Math.floor(i / 2)), r);
}

export function renderDuel(root, student) {
  loadCss('kit'); loadCss('puzzels');
  let weg = false; let ab = new AbortController(); let klokken = []; let sync = null; let bezig = false; let zoekt = false;
  const na = (ms, f) => { const id = setTimeout(() => { if (!weg) f(); }, ms); klokken.push(id); return id; };
  const schoon = () => { ab.abort(); ab = new AbortController(); klokken.forEach(clearTimeout); klokken = []; };
  const ik = () => currentStudent() || student;
  const kaart = (naam, figuur, kant) => `<div class="du-speler du-speler--${kant}">${avatarSVG(figuur || {}, { size: 120 })}<b>${esc(naam)}</b></div>`;

  function menu(melding = '') {
    schoon(); zoekt = false; const open = classroomState().duelsOpen !== false; let bot = 'vlot';
    root.innerHTML = `<header class="page-head"><h1>Duel</h1><p class="lead">60 seconden, twee spelers, dezelfde puzzels. Wie haalt de meeste punten?</p></header>
      ${melding ? `<p class="du-meld" role="status">${esc(melding)}</p>` : ''}
      <section class="du-start"><div><h2>Tegen een klasgenoot</h2><p>We zoeken iemand uit jouw klas die nu ook wil spelen. Jullie zien alleen elkaars schuilnaam en figuur.</p></div>
        <button type="button" class="btn btn--primary btn--lg" data-spel="alles" ${open ? '' : 'disabled'}>${icon('users', { size: 22 })} ${open ? 'Zoek een tegenstander' : 'Je docent heeft duels nu dichtgezet'}</button></section>
      <h2 class="section-title">Of kies zelf waarin je duelleert</h2>
      <div class="du-kies">${KIES.map((s) => `<button type="button" data-spel="${s}" ${open ? '' : 'disabled'}>${icon(PUZZELS[s].icoon, { size: 28 })}<b>${PUZZELS[s].naam}</b></button>`).join('')}</div>
      <section class="du-start du-start--bot"><div><h2>Oefenen tegen de computer</h2><p>Kies hoe snel Byte is.</p></div><div class="gk-bar">${BOTS.map((b) => `<button type="button" class="btn" data-bot="${b.id}">${b.t}</button>`).join('')}</div></section>`;
    root.querySelectorAll('[data-spel]').forEach((b) => b.addEventListener('click', () => zoek(b.dataset.spel), { signal: ab.signal }));
    root.querySelectorAll('[data-bot]').forEach((b) => b.addEventListener('click', () => { bot = b.dataset.bot; tegenBot(bot); }, { signal: ab.signal }));
  }

  const tegenBot = (id) => { const nu = Date.now(); speel({ spel: 'alles', seed: Math.floor(Math.random() * 1e9), start: nu + 4000, nu, tegen: { ...BOT, score: 0 } }, BOTS.find((b) => b.id === id)); };

  async function zoek(spel) {
    if (bezig) return; bezig = true;
    const d = await sync.duelStart(spel); bezig = false; if (weg) return;
    if (d.error) { menu({ duels_dicht: 'Je docent heeft duels nu dichtgezet.', genoeg_voor_vandaag: 'Je hebt vandaag al 60 duels gespeeld. Knap, maar nu even iets anders.', niet_beschikbaar: 'Hier kun je alleen tegen de computer spelen.' }[d.error] || 'Geen verbinding. Probeer het zo nog eens.'); return; }
    if (d.status === 'bezig') { speel(d); return; }
    schoon(); zoekt = true; const sinds = Date.now();
    root.innerHTML = `<section class="du-zoek"><div class="du-radar" aria-hidden="true"><i></i><i></i><i></i>${avatarSVG(ik().avatar, { size: 110 })}</div><h1>We zoeken een tegenstander</h1><p role="status">Vraag iemand in je klas om ook op Duel te tikken.</p>
      <div class="gk-bar"><button type="button" class="btn btn--primary" data-act="bot">Speel tegen de computer</button><button type="button" class="btn" data-act="stop">Stoppen</button></div></section>`;
    root.querySelector('[data-act=stop]').addEventListener('click', async () => { await sync.duelStop(); menu(); }, { signal: ab.signal });
    root.querySelector('[data-act=bot]').addEventListener('click', async () => { await sync.duelStop(); schoon(); zoekt = false; tegenBot('vlot'); }, { signal: ab.signal });
    const kijk = async () => {
      const s = await sync.duelState({ id: d.id }).catch(() => null); if (weg || !zoekt) return;
      if (s?.status === 'bezig') { zoekt = false; audio.play('goed'); speel(s); return; }
      if (s?.error || Date.now() - sinds > 90000) { await sync.duelStop(); menu('Er is nu niemand vrij. Probeer het straks nog eens, of oefen tegen de computer.'); return; }
      na(1300, kijk);
    };
    na(1300, kijk);
  }

  function speel(d, bot = null) {
    schoon(); zoekt = false; const verschil = d.nu - Date.now(); const nu = () => Date.now() + verschil; let i = 0; let mijn = 0; let ander = d.tegen.score || 0; let klaar = false; let fouten = 0; let botI = 0;
    root.innerHTML = `<section class="du-vs">${kaart(ik().pseudonym, ik().avatar, 'ik')}<div class="du-tel" aria-live="assertive">3</div>${kaart(d.tegen.naam, d.tegen.figuur, 'ander')}<p>${d.spel === 'alles' ? 'Van alles door elkaar' : esc(PUZZELS[d.spel]?.naam || '')}</p></section>`;
    const aftel = () => { const s = Math.ceil((d.start - nu()) / 1000); if (s <= 0) { veld(); return; } const t = root.querySelector('.du-tel'); if (t && t.textContent !== String(s)) { t.textContent = s; audio.play('click'); } na(120, aftel); };
    aftel();

    function veld() {
      root.innerHTML = `<section class="du gk"><div class="du-kop"><div class="du-balk"><span>${esc(ik().pseudonym)}</span><b data-ik>0</b><i><u></u></i></div><div class="du-klok" role="timer"><b></b></div><div class="du-balk du-balk--ander"><span>${esc(d.tegen.naam)}</span><b data-ander>0</b><i><u></u></i></div></div><div class="du-veld gk-panel" data-puzzel></div><p class="du-tip" role="status"></p></section>`;
      const $ = (s) => root.querySelector(s); const balk = () => { const top = Math.max(60, mijn, ander) * 1.1; $('[data-ik]').textContent = mijn; $('[data-ander]').textContent = ander; const [a, b] = root.querySelectorAll('.du-balk u'); a.style.width = `${(mijn / top) * 100}%`; b.style.width = `${(ander / top) * 100}%`; };
      const volgende = () => {
        if (klaar) return; let straf = false; const p = duelPuzzel(d.spel, d.seed, i);
        toonPuzzel($('[data-puzzel]'), p, {
          on: (doel, t, f) => doel.addEventListener(t, (e) => { if (!straf && !klaar && !classroomState().paused) f(e); }, { signal: ab.signal }), klik: () => audio.play('click'),
          goed: () => { mijn += punten(i); i += 1; $('.du-tip').textContent = ''; audio.play('goed'); feedback.burst($('[data-ik]'), undefined, { count: 12 }); balk(); na(350, volgende); },
          fout: (t) => { fouten += 1; audio.play('fout'); $('.du-tip').textContent = t; straf = true; $('[data-puzzel]').classList.add('is-straf'); na(1500, () => { straf = false; $('[data-puzzel]')?.classList.remove('is-straf'); }); },
        });
      };
      const einde = () => { if (klaar) return; klaar = true; if (!bot) stand(true); else na(500, () => slot(mijn, ander, true)); };
      const tik = () => { const s = Math.max(0, Math.ceil(DUUR - (nu() - d.start) / 1000)); $('.du-klok b').textContent = s; $('.du-klok').classList.toggle('is-bijna', s <= 10); if (s <= 0) einde(); else na(200, tik); };
      let mis = 0;
      const stand = async (af = false) => {
        const s = await sync.duelState({ id: d.id, score: mijn, klaar: af }).catch(() => null); if (weg) return;
        if (!s) mis += 1; else { mis = 0; if (s.error) { slot(mijn, ander, false); return; } ander = s.tegen?.score ?? ander; if ($('[data-ik]')) balk(); if (s.status === 'klaar') { slot(s.mijn, ander, false); return; } }
        if (mis > 12) { slot(mijn, ander, false); return; }
        na(af ? 900 : 1500, () => stand(klaar));
      };
      const botspeel = () => na(bot.traag * 1000 * (0.7 + Math.random() * 0.6), () => { if (klaar) return; ander += punten(botI); botI += 1; balk(); botspeel(); });
      balk(); volgende(); tik(); if (bot) botspeel(); else stand();
    }

    async function slot(ikP, anderP, oefen) {
      schoon(); const uit = ikP > anderP ? 'win' : ikP === anderP ? 'gelijk' : 'verlies'; if (uit === 'win') audio.play('levelup');
      root.innerHTML = `<section class="du-vs du-vs--eind is-${uit}">${kaart(ik().pseudonym, ik().avatar, 'ik')}<div><h1>${{ win: 'Gewonnen', gelijk: 'Gelijkspel', verlies: 'Net niet' }[uit]}</h1><p class="du-uitslag"><b>${ikP}</b><span>tegen</span><b>${anderP}</b></p></div>${kaart(d.tegen.naam, d.tegen.figuur, 'ander')}
        <p>${!i ? 'Nog geen puzzel gelukt. Kies eerst een soort die je al kent, of oefen tegen Byte op Rustig.' : `${i} ${i === 1 ? 'puzzel' : 'puzzels'} goed${fouten ? `, ${fouten} keer een fout` : ' en geen enkele fout'}. ${fouten > 2 ? 'Een fout kost je anderhalve seconde. Rustig kijken is vaak sneller.' : uit === 'verlies' ? 'Je speelde netjes. Met sneller doorklikken pak je hem de volgende keer.' : 'Goed gelezen en snel gedaan.'}`}</p>
        <div class="gk-bar"><button type="button" class="btn btn--primary btn--lg" data-act="weer">Nog een duel</button><button type="button" class="btn btn--lg" data-act="menu">Ander spel kiezen</button></div></section>`;
      if (uit === 'win') feedback.burst(innerWidth / 2, innerHeight / 3, { count: 40 });
      root.querySelector('[data-act=weer]').addEventListener('click', () => (bot ? tegenBot(bot.id) : zoek(d.spel)), { signal: ab.signal });
      root.querySelector('[data-act=menu]').addEventListener('click', () => menu(), { signal: ab.signal });
      if (oefen) { if (ikP > 0) await recordResult('duel-oefen', 'eindeloos', { score: ikP, stars: uit === 'win' ? BOTS.indexOf(bot) + 1 : 0, xp: uit === 'win' ? 10 : 5 }); } else await settleBadges(ik());
    }
  }

  root.innerHTML = '<p class="lead">Even laden.</p>';
  getSync().then((s) => { sync = s; if (!weg) menu(); });
  return () => { if (zoekt) sync?.duelStop(); weg = true; schoon(); };
}
