// Gereedschap voor modules: regelt het saaie werk (stijlblad laden, pauze, opruimen, eindscherm),
// zodat een spelbestand alleen over het spel gaat.
//
//   export default defineModule({
//     css: 'mijn-spel',                      // laadt css/modules/mijn-spel.css en zet class "mijn-spel" op het vlak
//     levels: { starter(g) {...}, pro(g) {...} },
//   });
//
// g (het spel-object) heeft:
//   g.root, g.level, g.audio, g.store
//   g.vlak()                 schoon vlak voor een nieuwe ronde (oude luisteraars verdwijnen mee)
//   g.on(doel, type, fn)     luisteraar die vanzelf wordt opgeruimd en stil is tijdens de pauze
//   g.after(ms, fn)          wachten; de tijd staat stil tijdens de pauze
//   g.good / g.wrong / g.hint / g.say   coachende melding met geluid
//   g.finish({ score, stars, titel, tekst, geleerd })

import { rustig } from './rust.js';
import { esc } from './ui.js';

const loaded = new Set();
export function loadCss(name) {
  if (loaded.has(name)) return;
  loaded.add(name);
  const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: new URL(`../../css/modules/${name}.css`, import.meta.url).href });
  document.head.append(link);
}

export const calm = rustig;
export const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const pick = (list) => list[Math.floor(Math.random() * list.length)];
export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
/** Voortgangsstreepjes: welke opdracht is klaar, welke is nu? */
export const dots = (n, now) => `<div class="gk-dots" role="img" aria-label="Opdracht ${Math.min(now + 1, n)} van ${n}">${Array.from({ length: n }, (_, i) => `<i class="${i < now ? 'done' : i === now ? 'nu' : ''}"></i>`).join('')}</div>`;
/** Sterren op basis van fouten: 0-1 fout is 3 sterren, tot `ruim` fouten 2, anders 1. */
export const starsFor = (fouten, ruim = 4) => (fouten <= 1 ? 3 : fouten <= ruim ? 2 : 1);

export function defineModule({ css, levels }) {
  let ctx; let done = () => {}; let g = null; let paused = false;

  function build() {
    const abort = new AbortController();
    const timers = new Set();
    const run = (t) => { t.since = Date.now(); t.id = setTimeout(() => { timers.delete(t); t.fn(); }, t.left); };
    const { root, audio, feedback } = ctx;
    const game = {
      root, level: ctx.level, audio, feedback, store: ctx.store,
      get paused() { return paused; },
      /** Schoon vlak voor een nieuwe ronde. Luisteraars op het oude vlak verdwijnen vanzelf mee. */
      vlak() { const d = document.createElement('div'); d.className = 'gk-ronde'; root.replaceChildren(d); return d; },
      on(target, type, fn, opts = {}) { target.addEventListener(type, (e) => { if (!paused) fn(e); }, { ...opts, signal: abort.signal }); },
      after(ms, fn) { const t = { left: ms, fn }; timers.add(t); if (!paused) run(t); return () => { clearTimeout(t.id); timers.delete(t); }; },
      freeze() { timers.forEach((t) => { clearTimeout(t.id); t.left = Math.max(0, t.left - (Date.now() - t.since)); }); },
      thaw() { timers.forEach(run); },
      stop() { abort.abort(); timers.forEach((t) => clearTimeout(t.id)); timers.clear(); game.onstop?.(); },
      good(text, at) { audio.play('goed'); if (at) feedback.burst(at); if (text) feedback.coach(text, { type: 'goed', ms: 5500, spel: true }); },
      wrong(text) { audio.play('fout'); if (text) feedback.coach(text, { type: 'fout', ms: 7000, spel: true }); },
      hint(text) { feedback.hint(text, { spel: true }); },
      say(text) { feedback.coach(text, { type: 'info', ms: 6000, spel: true }); },
      finish({ score = 0, stars = 0, titel, tekst, geleerd = '' }) {
        game.stop();
        const key = `best:${ctx.level}`;
        const best = ctx.store.get(key, 0);
        const full = stars ? 15 + stars * 10 : 0;
        const xp = stars > best ? full : Math.min(full, 5); // nog een keer spelen mag, maar levert weinig op
        if (stars > best) ctx.store.set(key, stars);
        root.innerHTML = `<div class="gk-done">
          <div class="gk-done__stars" role="img" aria-label="${stars} van 3 sterren">${[0, 1, 2].map((i) => `<i class="${i < stars ? 'on' : ''}" style="--i:${i}"></i>`).join('')}</div>
          <h3>${esc(titel)}</h3><p>${esc(tekst)}</p>
          ${geleerd ? `<p class="gk-done__learn">${esc(geleerd)}</p>` : ''}
          <button type="button" class="btn" data-act="again">Nog een keer</button></div>`;
        root.querySelector('[data-act="again"]').addEventListener('click', () => mod.start());
        if (stars) feedback.burst(root.querySelector('.gk-done__stars'));
        done({ score: Math.round(score), stars, xp, data: { level: ctx.level } });
      },
    };
    return game;
  }

  const mod = {
    init(c) { ctx = c; paused = false; loadCss('kit'); if (css) { loadCss(css); c.root.classList.add(css); } c.root.classList.add('gk'); },
    start() { g?.stop(); ctx.root.replaceChildren(); g = build(); (levels[ctx.level] || levels.starter)(g); },
    pause() { if (paused) return; paused = true; g?.freeze(); },
    resume() { if (!paused) return; paused = false; g?.thaw(); },
    destroy() { g?.stop(); g = null; if (ctx) { ctx.root.replaceChildren(); ctx.root.classList.remove('gk', css || 'gk'); } },
    onComplete(cb) { done = cb; },
  };
  return mod;
}
