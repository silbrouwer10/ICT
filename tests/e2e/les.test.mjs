// Speelt een les na met docent en leerling: les starten, pauze, geluid, exit-ticket, volgende les. En de korte wegen
// die het platform eenvoudig houden: vier menuknoppen, meteen spelen vanaf Start, zoeken bij Spellen.
//
//   node tests/e2e/les.test.mjs     SHOTS=/map/ bewaart schermafbeeldingen.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { serve } from './server.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const site = await serve(); const b = await chromium.launch(); const O = process.env.SHOTS; const fouten = [];
const c = await b.newContext({ viewport: { width: 1280, height: 720 } }); await c.route((u) => u.hostname !== 'localhost', (r) => r.abort());
const p = await c.newPage(); const d = await c.newPage(); for (const [n, x] of [['L', p], ['D', d]]) { x.on('pageerror', (e) => fouten.push(`${n}: ${e.message}`)); x.on('console', (m) => m.type() === 'error' && !/ERR_/.test(m.text()) && fouten.push(`${n}: ${m.text()}`)); }
const f = async (x, n, full = true) => { if (!O) return; await x.waitForTimeout(700); await x.screenshot({ path: `${O}/${n}.png`, fullPage: full }); };
try {
await p.goto(site.url); await p.waitForSelector('.pin-key'); for (const n of '101') await p.click(`[data-n="${n}"]`); await p.click('[data-p=kat]'); await p.click('[data-p=raket]'); await p.waitForSelector('[data-act=ja]');
assert.equal(await p.locator('.dock:visible').count(), 0); assert.equal(await p.locator('.avatar-chip').count(), 0);
await p.click('[data-act=ja]'); await p.waitForSelector('.home-hero'); assert.equal(await p.locator('.dock a').count(), 4);
await p.click('.now'); await p.waitForFunction(() => document.querySelector('.stage__root')?.childElementCount > 0); await p.click('[data-act=leave]'); await p.waitForSelector('.levelpick'); console.log('ok start->spel direct');
await p.goto(`${site.url}#/spellen`); await p.fill('[data-f=zoek]', 'pakket'); const n1 = await p.locator('.game').count(); assert.ok(n1 >= 1 && n1 < 5); await p.fill('[data-f=zoek]', 'xqxq'); await p.click('[data-act=alles]'); assert.equal(await p.locator('.game').count(), 24); console.log('ok zoeken');
await d.goto(`${site.url}beheer.html`); await d.fill('[name=password]', 'demo'); await d.click('[type=submit]'); await d.waitForSelector('.adm-wie h2'); await f(d, 'les-dicht'); assert.equal(await d.locator('[data-klas][aria-pressed=true]').innerText(), 'H1A', 'begint bij een klas met leerlingen');
await p.goto(`${site.url}#/`); await p.waitForSelector('.home-hero');
await d.selectOption('[data-field=lesson]', 'les-03'); await d.click('[data-act=start]'); await d.click('[data-act=volg]'); await d.waitForSelector('.lo-kpis'); await f(d, 'les-open');
await p.waitForSelector('.now--lesson'); assert.equal(await p.locator('.quick, .dag').count(), 0); await f(p, 'st-in-les');
await d.click('[data-act=pause]'); await p.waitForSelector('.overlay-pause[data-open=true]'); await f(d, 'les-pauze'); await d.click('[data-act=pause]'); await p.waitForSelector('.overlay-pause[data-open=false]', { state: 'attached' }); console.log('ok pauze');
await d.click('.adm-les__geluid'); await p.waitForSelector('[data-act=home]'); await d.click('.adm-les__geluid'); await p.waitForFunction(() => !document.querySelector('[data-act=home]')); console.log('ok geluid');
await p.click('.now'); await p.waitForSelector('.les-step__body');
await d.click('[data-phase]'); await p.waitForSelector('.moods'); await f(p, 'st-exit'); await p.click('.back-link'); await p.waitForSelector('.now--lesson'); await p.click('.now'); await p.click('.mood[data-v="4"]'); await p.click('[data-act=send]'); await p.waitForSelector('.arc-grid'); await p.goto(`${site.url}#/`); await p.waitForSelector('.quick'); console.log('ok exit, daarna vrij');
await d.click('[data-act=stop]'); await d.waitForSelector('[data-act=start]:visible'); assert.equal(await d.inputValue('[data-field=lesson]'), 'les-04'); console.log('ok volgende les staat klaar');
await d.click('.adm-meer summary'); await f(d, 'les-meer'); await d.click('[data-arcade="5"]'); await p.waitForSelector('.dock__ping'); await d.click('.adm-tabs a[href="#klassen"]'); await d.waitForSelector('.adm-menu'); await d.click('.adm-menu summary'); await f(d, 'klassen'); await d.click('h2 >> nth=0'); assert.equal(await d.locator('.adm-menu[open]').count(), 0);
await d.click('.adm-tabs a[href="#inbox"]'); await f(d, 'inbox'); await d.click('.adm-sub a[href="#voortgang"]'); await d.waitForSelector('[data-wat=lessen]'); await f(d, 'voortgang'); assert.equal(await d.locator('.adm-main [data-f=cls] option:checked').innerText(), 'H1A');
await d.goto(`${site.url}beheer.html#live`); await d.waitForSelector('.adm-les'); await d.click('[data-klas=""]'); await d.waitForTimeout(300); assert.match(await d.locator('.adm-wie').innerText(), /Kies bovenaan/); console.log('ok oud adres #live werkt nog');
for (const [w, h] of [[1366, 768], [1024, 768], [768, 1024], [390, 780]]) { for (const x of [d, p]) { await x.setViewportSize({ width: w, height: h }); } for (const t of ['les', 'klassen', 'inbox', 'voortgang', 'export', 'lesstof', 'beveiliging']) { await d.evaluate((q) => { location.hash = q; }, t); await d.waitForTimeout(200); const over = await d.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 1) fouten.push(`beheer ${t} schuift opzij op ${w}`); if (t === 'les' && (w === 768 || w === 1366)) await f(d, `les-${w}`, false); } for (const r of ['', 'spellen', 'ontdek', 'arcade', 'duel', 'ik']) { await p.goto(`${site.url}#/${r}`); await p.waitForTimeout(200); const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 1) fouten.push(`${r || 'start'} schuift opzij op ${w}`); if (w === 768 && r === 'spellen') await f(p, 'tab-spellen', false); if (w === 390 && ['', 'spellen', 'arcade'].includes(r)) await f(p, `tel-${r || 'start'}`, false); } }
assert.deepEqual(fouten, []); console.log('ok past op laptop, tablet en telefoon, geen fouten');
} finally { await b.close(); site.stop(); }
