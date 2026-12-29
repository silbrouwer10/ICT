// Speelt de spellen en makers met eigen inhoud per hobby echt uit, zoals een leerling dat zou doen.
//   node tests/e2e/hobby.test.mjs [spellen|makers]   (zonder deel: alles)      SHOTS=/map/ bewaart schermafbeeldingen.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { serve } from './server.mjs';
import { WERELDEN } from '../../js/data/werelden.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const site = await serve(); const browser = await chromium.launch(); const fouten = []; const deel = process.argv[2];
const context = async (extra) => { const x = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true, ...extra }); await x.route((u) => u.hostname !== 'localhost', (r) => r.abort()); return x; };
const c = await context();
const nieuw = async (x = c) => { const p = await x.newPage(); p.setDefaultTimeout(45000); await p.addLocatorHandler(p.locator('.lvlup'), async (l) => { await l.locator('button').last().click(); }); p.on('pageerror', (e) => fouten.push(`${p.url()}: ${e.message}`)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) fouten.push(`${p.url()}: ${m.text()}`); }); return p; };
const foto = (p, n) => (process.env.SHOTS ? p.screenshot({ path: `${process.env.SHOTS}/${n}.png`, fullPage: true }) : null);
const speel = async (p, id, lvl) => { await p.goto(`${site.url}#/module/${id}?niveau=${lvl}`); await p.click(`[data-level="${lvl}"]`); };
const klaar = async (p, sterren) => { await p.waitForSelector('.gk-done'); assert.equal(await p.locator('.gk-done__stars .on').count(), sterren, `${p.url()}: ${await p.textContent('.gk-done')}`); };
const zet = (l, v) => l.evaluate((el, x) => { el.value = x; el.dispatchEvent(new Event('input', { bubbles: true })); }, String(v));

try {
  const p = await nieuw(); await p.goto(site.url); await p.waitForSelector('.pin-key');
  for (const n of '101') await p.click(`[data-n="${n}"]`);
  await p.click('[data-p=kat]'); await p.click('[data-p=raket]'); await p.click('[data-act=ja]'); await p.waitForSelector('.home-hero');

  // Zonder hobby vraagt een spel er eerst om. Daarna weet elk spel het.
  await speel(p, 'plan-de-move', 'starter'); await p.click('.hk__b[data-hobby=judo]'); await p.waitForSelector('.pm-schema');
  assert.match(await p.textContent('.gk-label'), /Judo/); console.log('ok  hobby kiezen in een spel');
  await p.goto(`${site.url}#/voor-jou`); await p.waitForSelector('.vj-rij'); await p.click('[data-act=open]'); await p.click('[data-hobby=zwemmen]'); await p.click('[data-hobby=piano]'); await p.click('[data-hobby=vissen]');
  assert.equal(await p.locator('.hk__b[aria-pressed=true]').count(), 3, 'hooguit drie hobby\'s'); await p.click('[data-wens=leren]'); await p.click('[data-act=open]');
  assert.match(await p.textContent('main'), /Helemaal over judo, zwemmen en piano/); await foto(p, 'voor-jou'); await p.reload(); await p.waitForSelector('.vj-rij'); assert.equal(await p.locator('.vj-mijn span').count(), 4, 'keuze blijft bewaard'); console.log('ok  voor jou');

  const plan = async (lvl) => {
    const q = await nieuw(); await speel(q, 'plan-de-move', lvl);
    for (let r = 0; r < 3; r += 1) {
      await q.waitForFunction((n) => document.querySelector('.gk-label')?.textContent.includes(`plan ${n} van 3`), r + 1); const h = await q.textContent('.gk-head h3'); const w = WERELDEN.find((x) => x.plan.t === h).plan;
      const vak = { v0: w.voor[0], v1: w.voor[1], v2: w.voor[2], na: w.na, ...(lvl !== 'starter' && { ja: w.ja, nee: w.nee }), ...(lvl === 'master' && { vraag: w.vraag, tot: `Herhaal tot ${w.tot}` }) };
      for (const [v, t] of Object.entries(vak)) { await q.locator('[data-blok]').filter({ hasText: new RegExp(`^${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }).first().click(); await q.click(`[data-vak="${v}"]`); }
      if (!r) await foto(q, `plan-${lvl}`); await q.click('[data-act=test]');
    }
    await klaar(q, 3); await q.close(); console.log(`ok  plan-de-move ${lvl}`);
  };
  const meet = async (lvl, n) => {
    const q = await nieuw(); await speel(q, 'meetcoach', lvl);
    for (let r = 0; r < n; r += 1) {
      await q.waitForFunction(([a, b]) => document.querySelector('.gk-label')?.textContent.includes(`opdracht ${a} van ${b}`), [r + 1, n]);
      if (await q.locator('.mc-groepen').count()) {
        const rij = await q.locator('.mc-groep').evaluateAll((l) => l.map((x) => x.querySelectorAll('.mc-stippen i').length));
        for (const [i, x] of rij.entries()) await zet(q.locator(`[data-g="${i}"]`), Math.round(x / 5)); await q.click('[data-act=vraag]');
      } else {
        const wat = await q.textContent('.gk-head h3'); const m = WERELDEN.find((x) => x.meet.wat === wat).meet;
        const punt = await q.locator('.mc-punt').evaluateAll((l) => l.map((x) => Number(x.getAttribute('aria-label').match(/: ([\d,.-]+)/)[1].replace(',', '.'))));
        const mis = punt.map((v, i) => [Math.abs(v - (m.begin + m.stap * i)), i]).sort((a, b) => b[0] - a[0]).slice(0, lvl === 'master' ? 2 : 1);
        for (const [, i] of mis) await q.locator(`.mc-punt[data-i="${i}"]`).dispatchEvent('click');
        await q.waitForSelector('[data-act=gok]'); await zet(q.locator('.mc-schuif input'), m.begin + m.stap * 8); if (!r) await foto(q, `meet-${lvl}`); await q.click('[data-act=gok]');
      }
    }
    await klaar(q, 3); await q.close(); console.log(`ok  meetcoach ${lvl}`);
  };
  const shop = async (lvl, dagen) => {
    const q = await nieuw(); await speel(q, 'webshop-baas', lvl); await q.waitForSelector('.wb-prijs'); const min = Number(await q.getAttribute('.wb-prijs input', 'min'));
    if (lvl !== 'starter') for (const v of ['geboorte', 'school', 'telefoon', 'foto']) await q.uncheck(`[data-veld=${v}]`);
    if (lvl === 'master') await q.check('[data-truc=retour]');
    for (let d = 0; d < dagen; d += 1) { await zet(q.locator('.wb-prijs input'), min * (lvl === 'master' ? 2.25 : [2.1, 2.25, 2.4, 2.55, 2.2, 2.3][d])); if (await q.locator('[data-lek=meld]').count()) await q.click('[data-lek=meld]'); await q.click('[data-act=open]'); if (lvl === 'master' && d === 3) { await q.waitForSelector('[data-lek=meld]'); await foto(q, 'shop-lek'); await q.click('[data-lek=meld]'); } }
    await foto(q, `shop-${lvl}`); await klaar(q, 3); await q.close(); console.log(`ok  webshop-baas ${lvl}`);
  };
  // Een avond duurt 80 tellen. We zetten de klok van de browser sneller. Die klok geldt voor een hele context,
  // dus elke avond krijgt een eigen context. Anders zitten twee tests elkaar in de weg.
  const focus = async (lvl) => {
    const eigen = await context({ storageState: await c.storageState() }); const q = await nieuw(eigen); await q.clock.install(); await speel(q, 'focus-modus', lvl); await q.waitForSelector('.fm-apps');
    for (const a of await q.locator('[data-app]').all()) { await a.click(); await q.clock.runFor(2000); }
    for (let i = 0; i < 400 && !(await q.locator('.gk-done').count()); i += 1) {
      const bel = q.locator('.fm-m', { hasText: 'Bel' }).locator('[data-doe=open]'); const bezig = await q.locator('.fm.is-weg').count();
      if (!bezig) { if (await bel.count()) await bel.first().click(); else if (Number(await q.textContent('[data-en]')) < 40) await q.click('[data-act=pauze]'); else { const uit = q.locator('[data-app][aria-pressed=false]'); if (await uit.count()) await uit.first().click(); else { const onzin = q.locator('.fm-m', { hasText: 'Kijk' }).locator('[data-doe=weg]'); if (await onzin.count()) await onzin.first().click(); } } }
      if (i === 40) await foto(q, `focus-${lvl}`); await q.clock.runFor(400);
    }
    await klaar(q, 3); await eigen.close(); console.log(`ok  focus-modus ${lvl}`);
  };
  const bewaar = async (q, knop, naam) => { const [d] = await Promise.all([q.waitForEvent('download'), q.click(knop)]); assert.equal(d.suggestedFilename(), naam); return readFile(await d.path(), 'utf8').catch(() => ''); };
  const uitd = (q, n) => q.waitForFunction((x) => document.querySelectorAll('.uitd__k.is-ok').length >= x, n);
  /** Opent een gedownload bestand los van de site, dus zonder onze code. */
  const los = async (html, doe) => { const x = await browser.newContext(); const q = await x.newPage(); q.on('pageerror', (e) => fouten.push(`download: ${e.message}`)); await q.setContent(html); await doe(q); await x.close(); };

  const game = async () => {
    const q = await nieuw(); await q.goto(`${site.url}#/maken/game`); await q.waitForSelector('.gs-doek');
    const doek = q.locator('.gs-doek'); const teken = async (t, x, y) => { await q.click(`[data-tegel="${t}"]`); await doek.click({ position: await doek.evaluate((el, [a, b]) => { const r = el.getBoundingClientRect(); return { x: ((a + 0.5) / 20) * r.width, y: ((b + 0.5) / 11) * r.height }; }, [x, y]) }); };
    const win = async () => { await q.click('[data-act=speel]'); await doek.focus(); await q.keyboard.down('ArrowRight'); await q.waitForFunction(() => /Speel je game/.test(document.querySelector('[data-act=speel]').textContent)); await q.keyboard.up('ArrowRight'); };
    await teken('1', 11, 9); await teken('0', 11, 9); for (const x of [3, 5, 7]) await teken('3', x, 9); await teken('5', 7, 5); await win(); await uitd(q, 1);
    await q.selectOption('[data-regel=ding]', 'snel'); await q.selectOption('[data-regel=vlag]', 'alles'); for (const [x, y] of [[7, 6], [14, 4]]) await teken('0', x, y); // die twee liggen te hoog
    for (const x of [9, 13]) await teken('3', x, 9); await win(); await uitd(q, 2);
    await teken('4', 1, 1); await win(); await teken('4', 3, 1); await win(); await uitd(q, 3); await foto(q, 'maak-game');
    const html = await bewaar(q, '[data-act=save]', 'mijn-game.html'); await los(html, async (x) => { const beeld = () => x.locator('canvas').first().evaluate((el) => el.toDataURL()); await x.waitForTimeout(300); const a = await beeld(); await x.keyboard.down('ArrowRight'); await x.waitForTimeout(500); assert.notEqual(await beeld(), a, 'gedownloade game beweegt niet'); });
    await q.close(); console.log('ok  Gamestudio: drie uitdagingen en de download werkt los');
  };
  const app = async () => {
    const q = await nieuw(); await q.goto(`${site.url}#/maken/app`); await q.waitForSelector('.as-tel');
    await q.click('[data-act=scherm]'); for (const s of ['tekst', 'knop']) await q.click(`[data-nieuw=${s}]`); // scherm 3, met knop terug naar Start
    await q.click('.as-tabs [data-s="1"]'); await q.click('[data-nieuw=knop]'); await q.locator('.as-items [data-doel]').last().selectOption('2'); await uitd(q, 1);
    await q.click('[data-nieuw=teller]'); await q.click('[data-nieuw=lijst]'); await q.locator('.as-items textarea').fill('Handdoek\nBril\nPas'); await q.click('.app [data-plus]'); await q.locator('.app input[type=checkbox]').first().check(); await uitd(q, 2);
    await q.click('[data-act=begin]'); await q.locator('.app .knop').first().click(); await q.locator('.app .knop').first().click(); await uitd(q, 3); await foto(q, 'maak-app');
    const html = await bewaar(q, '[data-act=save]', 'mijn-app.html'); await los(html, async (x) => { await x.click('.app:not([hidden]) .knop'); await x.click('.app:not([hidden]) [data-plus]'); assert.equal(await x.textContent('.app:not([hidden]) .teller b'), '1'); await x.click('.app:not([hidden]) .knop'); assert.equal(await x.locator('.app:visible').count(), 1); });
    await q.close(); console.log('ok  App Studio: drie uitdagingen en de download werkt los');
  };
  const render = async () => {
    const q = await nieuw(); await q.goto(`${site.url}#/maken/render`); await q.waitForSelector('.rs-doek'); await q.click('[data-act=wis]'); await q.click('[data-act=wis]'); const doek = q.locator('.rs-doek'); await zet(q.locator('[data-st=kantel]'), 75); // van boven, dan stapel je omhoog
    const m = await doek.evaluate((el) => [el.clientWidth / 2, el.clientHeight * 0.55]); for (const verf of [4, 9, 11]) { await q.click(`[data-verf="${verf}"]`); if (verf === 11) await q.click('[data-act=glans]'); for (let i = 0; i < 7; i += 1) await doek.click({ position: { x: m[0] - 120 + i * 40, y: m[1] } }); } await uitd(q, 1);
    await zet(q.locator('[data-st=hoogte]'), 18); await q.click('[data-act=render]'); await uitd(q, 2); await foto(q, 'maak-render'); await q.click('[data-act=film]'); await uitd(q, 3); await q.close(); console.log('ok  3D-studio: drie uitdagingen');
  };
  const alles = (l) => Promise.all(l.map((x) => x.catch((e) => fouten.push(e.message.slice(0, 600)))));
  if (deel !== 'makers') { await alles([plan('starter'), plan('pro'), plan('master'), meet('starter', 3), meet('pro', 3), meet('master', 4), shop('starter', 6), shop('pro', 5), shop('master', 8)]); await alles([focus('starter'), focus('pro')]); }
  if (deel !== 'spellen') await alles([app(), game(), render()]);
} catch (e) { fouten.push(e.stack); } finally { await browser.close(); site.stop(); }
if (fouten.length) { console.error(`${fouten.length} fout(en)\n - ${[...new Set(fouten)].join('\n - ')}`); process.exit(1); }
console.log('Alles met eigen inhoud per hobby is uit te spelen.');
