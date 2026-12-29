// Maken: het Maaklab. Overzicht van de makers, of één maker op het hele scherm.
import { MAKERS, makerById, makerKey, GEREEDSCHAP } from '../data/makers.js';
import { coverSVG } from '../core/covers.js';
import { moduleStore } from '../core/module-store.js';
import { recordResult } from '../core/rewards.js';
import { feedback } from '../core/feedback.js';
import { audio } from '../core/audio.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';

const sterrenVan = (student, id) => (student()?.progress || []).find((p) => p.moduleId === makerKey(id))?.stars || 0;
const sterren = (n) => `<span class="stars" role="img" aria-label="${n} van 3 uitdagingen">${[0, 1, 2].map((i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;

export async function renderMaken(root, id, student) {
  if (!id) {
    root.innerHTML = `
      <header class="page-head"><h1>Maken</h1><p>Hier is niets fout. Maak wat jij mooi vindt en neem het mee naar huis.</p></header>
      <div class="maak-kaarten">${MAKERS.map((m, i) => `
        <a class="game" href="#/maken/${m.id}" style="--i:${i}"><div class="game__cover">${coverSVG(makerKey(m.id))}</div>
          <div class="game__body"><h3>${esc(m.titel)}</h3><p>${esc(m.pitch)}</p><div class="game__meta"><span>${esc(m.leert)}</span>${sterren(sterrenVan(student, m.id))}</div></div></a>`).join('')}</div>
      <h2 class="section-title">Verder bouwen met echte tools</h2>
      <div class="tools">${GEREEDSCHAP.map((t) => `<a class="tool" href="${esc(t.url)}" target="_blank" rel="noopener noreferrer">${icon(t.icoon, { size: 24 })}<span><b>${esc(t.naam)}</b><small>${esc(t.wat)}</small></span>${icon('external-link', { size: 16 })}</a>`).join('')}</div>`;
    return undefined;
  }
  const m = makerById.get(id);
  if (!m) { location.hash = '#/maken'; return undefined; }
  root.innerHTML = `
    <div class="maak-kop"><a class="back-link" href="#/maken">${icon('arrow-left', { size: 16 })} Maaklab</a><h1>${esc(m.titel)}</h1></div>
    <div class="maak-vlak maak-vlak--${m.id}"></div>
    <section class="uitd" aria-label="Uitdagingen"></section>`;
  const blad = root.firstElementChild;
  const { uitdagingen, start } = await import(`../makers/${id}.js`);
  if (!blad.isConnected) return undefined; // de leerling is al ergens anders
  const bak = moduleStore(makerKey(id));
  const gehaald = new Set(bak.get('gehaald', []));
  // Op een ander apparaat gehaald? Dan telt de stand uit de database.
  if (gehaald.size < sterrenVan(student, id)) uitdagingen.slice(0, sterrenVan(student, id)).forEach((u) => gehaald.add(u.id));
  const vak = root.querySelector('.uitd');
  const verf = () => { vak.innerHTML = uitdagingen.map((u, i) => `<div class="uitd__k ${gehaald.has(u.id) ? 'is-ok' : ''}"><span>${gehaald.has(u.id) ? icon('check', { size: 20 }) : i + 1}</span><p><b>${esc(u.titel)}</b>${esc(u.tekst)}</p></div>`).join(''); };
  verf();
  let rij = Promise.resolve();
  const stop = start(root.querySelector('.maak-vlak'), {
    store: bak, audio, feedback,
    /** Na elke wijziging: kijk welke uitdagingen nu gelukt zijn. */
    meet(werk) {
      const nieuw = uitdagingen.filter((u) => !gehaald.has(u.id) && u.check(werk));
      if (!nieuw.length) return;
      nieuw.forEach((u) => gehaald.add(u.id));
      bak.set('gehaald', [...gehaald]); verf();
      audio.play('goed'); feedback.coach(nieuw[0].gelukt, { type: 'goed', ms: 7000 });
      const n = gehaald.size;
      rij = rij.then(() => recordResult(makerKey(id), 'starter', { score: n, stars: n, xp: 25 * nieuw.length })).catch((e) => console.warn('[maken]', e));
    },
  });
  return () => stop?.();
}
