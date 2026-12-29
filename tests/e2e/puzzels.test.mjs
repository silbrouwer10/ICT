// Lost elke puzzelsoort op elke moeilijkheid op met het eigen antwoord, zoals een leerling zou klikken.
//   node tests/e2e/puzzels.test.mjs
import { createRequire } from 'node:module';
import { serve } from './server.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const site = await serve(); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1000, height: 800 } });
let mis = 0; p.on('pageerror', (e) => { mis += 1; console.log('FOUT', e.message); });
try {
  await p.goto(site.url); await p.waitForSelector('.pin-key');
  const uit = await p.evaluate(async () => {
    const { PUZZELSOORTEN, maakPuzzel, toonPuzzel, dobbel } = await import('./js/core/puzzels.js'); const fout = []; let n = 0; const el = document.createElement('div'); document.body.append(el);
    const los = (q) => {
      const $ = (s) => el.querySelector(s); const klik = (s) => $(s).click(); const typ = (v) => { const i = $('input'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); }; const a = q.antwoord;
      ({ bits: () => a.forEach((x, i) => x && klik(`[data-i="${i}"]`)), pixels: () => a.forEach((x, i) => x && klik(`[data-i="${i}"]`)), toetsen: () => a.forEach((t) => klik(`[data-t="${t}"]`)), nepadres: () => klik(`[data-i="${a}"]`), robot: () => klik(`[data-i="${a}"]`), debug: () => klik(`[data-i="${a}"]`), volgorde: () => a.forEach((i) => klik(`[data-i="${i}"]`)),
        poorten: () => { a.forEach((s) => { if (!$('.is-klaar')) klik(`[data-s="${s}"]`); }); if ($('[data-ok]')) klik('[data-ok]'); }, filter: () => { a.forEach((i) => klik(`[data-i="${i}"]`)); klik('[data-ok]'); }, typen: () => typ(a), geheim: () => { typ(a); if ($('[data-ok]')) klik('[data-ok]'); else $('form').requestSubmit(); } })[q.soort]();
    };
    for (const soort of PUZZELSOORTEN) for (let m = 1; m <= 10; m += 1) for (let s = 0; s < 25; s += 1) {
      const q = maakPuzzel(soort, m, dobbel(s * 977 + m)); if (JSON.stringify(q) !== JSON.stringify(maakPuzzel(soort, m, dobbel(s * 977 + m)))) fout.push(`${soort} ${m}: niet twee keer hetzelfde`);
      let goed = 0; let f = 0; toonPuzzel(el, q, { on: (d, t, fn) => d.addEventListener(t, fn), goed: () => { goed += 1; }, fout: () => { f += 1; } }); los(q); n += 1; if (goed !== 1 || f) fout.push(`${soort} ${m} seed ${s}: goed=${goed} fout=${f}`);
      if (el.scrollWidth > el.clientWidth + 1) fout.push(`${soort} ${m}: te breed`);
    }
    return { fout, n };
  });
  console.log(`${uit.n} puzzels opgelost`, uit.fout.slice(0, 15)); mis += uit.fout.length;
} finally { await b.close(); site.stop(); }
process.exit(mis ? 1 : 0);
