// Opent in demo-modus elk scherm en elk spel op elk niveau, en speelt "Volgende, Volgende, Klaar?" uit.
// Faalt bij een JavaScript-fout, een geblokkeerd onderdeel (Content-Security-Policy), een ontbrekend bestand of een emoji.
//
//   node tests/e2e/site.test.mjs [laptop|telefoon|spellen|uitspelen|beheer|feedback|lessen|prettig|voorlezen]   (zonder deel: alles)
//   SHOTS=/map/ bewaart schermafbeeldingen.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { serve } from './server.mjs';
import { MODULES } from '../../js/data/module-register.js';
import { LESSEN } from '../../js/data/lessen/index.js';
import { MISSIES } from '../../js/data/missies.js';
import { MAKERS } from '../../js/data/makers.js';
import { VIDEOS } from '../../js/data/videos.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const site = await serve(); const browser = await chromium.launch();
const deel = process.argv[2]; const doe = (d) => !deel || deel === d;
const stap = (t) => console.log(`ok  ${t}`); const fouten = []; let waar = '';
const kijk = (p) => {
  p.on('pageerror', (e) => fouten.push(`${waar}: ${e.message}`));
  p.on('console', (m) => { if (m.type() === 'error' && !/ERR_(FAILED|BLOCKED_BY_CLIENT|TUNNEL|NAME_NOT|INTERNET|PROXY)/.test(m.text())) fouten.push(`${waar}: ${m.text()}`); });
};
const emoji = async (p) => { const t = await p.evaluate(() => document.body.innerText.match(/\p{Extended_Pictographic}/u)?.[0]); if (t && !/[©®™▲▼↔]/.test(t)) fouten.push(`${waar}: emoji ${t}`); };
const breed = async (p) => { if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) fouten.push(`${waar}: scherm schuift opzij`); };
const foto = (p, n) => (process.env.SHOTS ? p.screenshot({ path: `${process.env.SHOTS}/${n}.png`, fullPage: true }) : null);

try {
  const c = await browser.newContext({ viewport: { width: 1280, height: 850 } });
  await c.route((u) => u.hostname !== 'localhost', (r) => r.abort()); // geen internet nodig
  const p = await c.newPage(); kijk(p);
  waar = 'inloggen'; await p.goto(site.url); await p.waitForSelector('.pin-key');
  for (const n of '101') await p.click(`[data-n="${n}"]`);
  await p.click('[data-p=kat]'); await p.click('[data-p=raket]'); await p.click('[data-act=ja]'); await p.waitForSelector('.home-hero'); stap('inloggen');

  const routes = ['', 'voor-jou', 'spellen', 'ik', 'duel', 'kluis', 'lootbox', 'ontdek', 'maken', 'arcade', 'stijl', 'privacy', ...LESSEN.map((l) => `les/${l.id}`), 'exit/les-01', ...MISSIES.map((m) => `missie/${m.id}`), ...MAKERS.map((m) => `maken/${m.id}`), ...VIDEOS.map((v) => `film/${v.id}`)];
  for (const [w, h] of [doe('laptop') && [1280, 850], doe('telefoon') && [390, 780]].filter(Boolean)) {
    await p.setViewportSize({ width: w, height: h });
    for (const r of routes) { waar = `#/${r} (${w})`; await p.goto(`${site.url}#/${r}`); await p.waitForTimeout(90); await p.waitForFunction(() => document.querySelector('main').textContent.trim().length > 20, null, { timeout: 5000 }).catch(() => assert.fail(`${waar} is leeg`)); await emoji(p); await breed(p); if (['', 'ik', 'duel'].includes(r)) { await p.waitForTimeout(500); await foto(p, `scherm-${r || 'start'}-${w}`); } }
  }
  await p.setViewportSize({ width: 1280, height: 850 }); if (doe('laptop') || doe('telefoon')) stap(`${routes.length} schermen`);

  // ---------- elke stap van elke les, en het einde met extra uitdagingen
  if (doe('lessen')) {
    let stappen = 0;
    for (const l of LESSEN) {
      waar = l.id; await p.evaluate(async ([id, n]) => { const { getSync } = await import('./js/core/sync-adapter.js'); const { refresh } = await import('./js/core/session.js'); await (await getSync()).saveLessonStep({ lessonId: id, step: n - 1, done: [...Array(n).keys()] }); await refresh(); }, [l.id, l.stappen]);
      await p.goto(`${site.url}#/${l.id.replace('-', '/les-')}`); await p.waitForSelector('.les-node');
      for (let i = 0; i <= l.stappen; i += 1) { waar = `${l.id} stap ${i + 1}`; await p.click(`.les-node [data-i="${i}"]`); await p.waitForFunction((x) => document.querySelector(x ? '.les-extra__item' : '.les-step__body')?.childElementCount > 0, i === l.stappen); await emoji(p); await breed(p); stappen += 1; if (l.id === 'les-26') await foto(p, `les26-${i}`); }
    }
    stap(`${LESSEN.length} lessen, ${stappen} stappen`);
  }

  // ---------- prettig lezen: alles groter, meer contrast, rustig, voorlezen, en openen zonder wifi
  if (doe('prettig')) {
    waar = 'mijn stijl'; await p.goto(`${site.url}#/stijl`);
    for (const [s, v] of [['grootte', 'extra'], ['contrast', 'hoog'], ['beweging', 'rustig'], ['letters', 'duidelijk'], ['voorlezen', 'aan']]) { await p.click(`.sw[data-s=${s}][data-v=${v}]`); assert.equal(await p.locator(`.sw[data-s=${s}][data-v=${v}]`).getAttribute('aria-checked'), 'true'); }
    assert.equal(await p.evaluate(() => getComputedStyle(document.documentElement).fontSize), '20px'); await foto(p, 'prettig-stijl');
    for (const [w, h] of [[1280, 850], [390, 780]]) { await p.setViewportSize({ width: w, height: h }); for (const r of routes) { waar = `#/${r} extra groot (${w})`; await p.goto(`${site.url}#/${r}`); await p.waitForTimeout(90); await breed(p); if (['', 'les/les-01'].includes(r)) await foto(p, `prettig-${r.replace('/', '-') || 'start'}-${w}`); } }
    await p.setViewportSize({ width: 1280, height: 850 }); stap(`${routes.length} schermen met extra grote letters`);

    }
  if (doe('voorlezen')) {
    waar = 'voorlezen'; await p.goto(`${site.url}#/stijl`); await p.click('.sw[data-s=voorlezen][data-v=aan]'); await p.goto(`${site.url}#/privacy`);
    assert.equal(await p.locator('[data-act=lees]').count(), 0, 'geluidsslot dicht: geen voorleesknop');
    const klas = await p.evaluate(async () => { const { getSync } = await import('./js/core/sync-adapter.js'); return (await (await getSync()).me()).classId; });
    const doc = await c.newPage(); await doc.goto(`${site.url}beheer.html`); const slot = (dicht) => doc.evaluate(async ([d, k]) => { const { getSync } = await import('./js/core/sync-adapter.js'); const y = await getSync(); await y.teacherLogin({ email: 'demo', password: 'demo' }); await y.setClassroomState(k, { soundLocked: d, homeModeAllowed: !d }); }, [dicht, klas]);
    await p.evaluate(() => { window.gelezen = []; const stem = { lang: 'nl-NL', localService: true, name: 'Test' }; Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: class { constructor(t) { this.text = t; } } }); Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ lang: 'nl-NL', localService: false }, stem], addEventListener() {}, cancel() {}, speak(u) { if (u.voice !== stem) throw new Error('geen lokale stem'); window.gelezen.push(u.text); setTimeout(() => u.onend?.(), 60); } } }); });
    await slot(false); await p.click('[data-act=lees]'); await p.waitForFunction(() => window.gelezen.length >= 4); assert.equal(await p.locator('.leest-nu').count(), 1);
    assert.equal(await p.evaluate(() => window.gelezen.includes('Wat weet deze site over jou?')), true); await slot(true); await p.waitForFunction(() => !document.querySelector('.leest-nu, [data-act=lees]'));
    const na = await p.evaluate(() => window.gelezen.length); await p.waitForTimeout(400); assert.equal(await p.evaluate(() => window.gelezen.length), na); stap('voorlezen met een lokale stem, stopt bij het geluidsslot');

    waar = 'zonder wifi'; await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await p.waitForSelector('.privacy');
    const vak = await p.evaluate(async () => (await (await caches.open('ictassen-v1')).keys()).map((r) => r.url)); assert.ok(vak.length > 20 && vak.every((u) => u.startsWith(site.url)), `bewaarplaats: ${vak.length}`);
    site.stop(true); await p.reload(); await p.waitForSelector('.privacy', { timeout: 8000 }); stap('opent ook zonder netwerk');
  }

  let n = 0;
  if (doe('spellen')) for (const m of MODULES.filter((x) => x.status !== 'gepland')) for (const lvl of m.niveaus) {
    waar = `${m.id}/${lvl}`; await p.goto(`${site.url}#/module/${m.id}?niveau=${lvl}`); await p.click(`[data-level="${lvl}"]`);
    await p.waitForFunction(() => document.querySelector('.stage__root')?.childElementCount > 0, null, { timeout: 8000 }); await p.waitForTimeout(120); await emoji(p); n += 1;
    await p.click('[data-act="leave"]'); await p.waitForSelector('.levelpick');
  }
  if (n) stap(`${n} spelniveaus starten en stoppen`);

  // ---------- Volgende, Volgende, Klaar? helemaal uitspelen
  if (doe('uitspelen')) {
  const start = async (lvl) => { waar = `volgende-klaar/${lvl} uitspelen`; await p.goto(`${site.url}#/`); await p.goto(`${site.url}#/module/volgende-klaar`); await p.click(`[data-level="${lvl}"]`); await p.waitForSelector('.gk-head'); };
  const klaar = async (sterren) => { await p.waitForSelector('.gk-done', { timeout: 15000 }); assert.equal(await p.locator('.gk-done__stars .on').count(), sterren, waar); await p.waitForTimeout(2600); while (await p.locator('.lvlup').count()) { await p.locator('.lvlup button').last().click(); await p.waitForTimeout(400); } };
  // Zet elk scherm van een installatie goed, zoals een oplettende leerling.
  const slim = async () => {
    await p.waitForSelector('.vk-win footer');
    if (await p.locator('[data-act=nee]').count()) return p.click('[data-act=nee]');
    if (await p.locator('.vk-opt input[type=radio]').count()) await p.locator('.vk-opt').nth(1).click();
    else for (const o of await p.locator('.vk-opt:not(:has(:disabled))').all()) {
      const t = await o.innerText(); const wil = /liever geen|geen reclame|niet$|niet vanzelf|Blokkeer|zoals hij is/.test(t); const slecht = /SnelZoek|Koopjes|Casino|PC-Turbo|Emoticon|altijd mee|Ja, stuur|Deel/.test(t);
      if (wil || slecht) await o.locator('input').setChecked(wil);
    }
    return p.click('[data-act=verder]');
  };
  const wizard = async () => { const kop = await p.locator('.vk-win header').innerText(); const h4 = await p.locator('.vk-win h4').innerText(); await slim(); await p.waitForFunction(([a, b]) => document.querySelector('.gk-done') || document.querySelector('.vk-win header')?.innerText !== a || document.querySelector('.vk-win h4')?.innerText !== b || !document.querySelector('.vk-win footer'), [kop, h4]); };
  await start('starter'); await foto(p, 'vk-starter');
  await p.click('[data-act=verder]'); await p.waitForSelector('.vk-balk'); await p.waitForTimeout(1000); await foto(p, 'vk-rommel'); await wizard(); // één fout maken en opruimen
  await p.click('button.vk-balk'); 
  while (!(await p.locator('.gk-done').count())) { await Promise.race([p.waitForSelector('.vk-win footer'), p.waitForSelector('.gk-done')]); if (await p.locator('.gk-done').count()) break; await wizard(); }
  await klaar(3); await foto(p, 'vk-einde');
  await start('pro');
  for (const maker of ['PixelVerf 4.2 voor Windows', 'Download (Windows)']) { const b = p.locator('.vk-dl', { hasText: maker }); await b.click(); await foto(p, 'vk-pagina'); await p.click('[data-act=dl]'); await b.waitFor({ state: 'detached' }); }
  await p.locator('.vk-ext').click(); await foto(p, 'vk-map');
  for (const [naam, doe] of [['pixelverf-setup', 'open'], ['skins.txt', 'weg'], ['biologie_bonen', 'open'], ['klassenfoto.jpg', 'weg'], ['factuur_2291', 'weg'], ['oefenbeat', 'open']]) await p.click(`[data-n="${naam}"] [data-doe=${doe}]`);
  for (const mag of [[], ['camera', 'fotos'], ['locatie'], ['microfoon']]) {
    await p.waitForSelector('.vk-recht'); await p.waitForFunction(() => document.querySelectorAll('.vk-schuif input:checked').length === 5);
    for (const s of ['camera', 'microfoon', 'locatie', 'contacten', 'fotos']) if (!mag.includes(s)) await p.locator(`.vk-schuif:has([value=${s}]) i`).click();
    await foto(p, 'vk-rechten'); const naam = await p.locator('.vk-recht__app b').innerText(); await p.click('[data-act=ok]'); await p.waitForFunction((x) => document.querySelector('.vk-recht__app b')?.innerText !== x, naam);
  }
  await klaar(3);
  await start('master'); await p.waitForSelector('.vk-pop'); await foto(p, 'vk-master'); await p.click('.vk-pop [data-p=x]');
  const os = async (tab, sel) => { if (await p.locator('.vk-pop').count()) await p.click('.vk-pop [data-p=x]'); await p.click(`.vk-dock [data-t=${tab}]`); await p.click(`.vk-os__win ${sel}`); };
  await os('wifi', '[data-act=wifi]'); await os('scan', '[data-act=scan]'); await p.waitForSelector('.vk-ok');
  for (const a of ['FlitsKoerier', 'PC-Turbo gratis scan']) await os('apps', `[data-weg="apps:${a}"]`); await foto(p, 'vk-apps');
  for (const a of ['KoopjesHulp', 'SnelZoek']) await os('ext', `[data-weg="ext:${a}"]`);
  await os('wifi', '[data-act=wifi]'); await os('update', '[data-act=update]'); await os('ww', '[data-act=ww]'); await p.click('[data-act=klaar]'); await klaar(3);
  await start('eindeloos'); for (let i = 0; i < 14; i += 1) { await p.waitForSelector('.vk-win footer'); await wizard(); } assert.match(await p.textContent('.vk-levens'), /Nog 3 levens/); await foto(p, 'vk-eindeloos');
  stap('Volgende, Volgende, Klaar? is op elk niveau te halen');
  }

  // ---------- feedbackknop
  if (doe('feedback')) {
  const los = async (q) => q.evaluate(() => { const k = document.querySelector('.fb-knop').getBoundingClientRect(); const e = document.elementFromPoint(k.x + k.width / 2, k.y + k.height / 2); return k.right <= innerWidth && Boolean(e?.closest('.fb-knop')); });
  for (const [w, h] of [[1280, 850], [820, 1180], [390, 780]]) {
    const q = await c.newPage(); kijk(q); await q.setViewportSize({ width: w, height: h });
    for (const r of ['', 'spellen', 'les/les-01', 'module/datatoren', 'arcade', 'maken', 'privacy']) {
      waar = `feedbackknop ${w} ${r}`; await q.goto(`${site.url}#/${r}`); await q.waitForSelector('.fb-knop'); await q.waitForTimeout(250); assert.ok(await los(q), waar); await breed(q);
      // Helemaal naar beneden: de knop bedekt geen andere knop of link.
      const over = () => { scrollTo({ top: 1e6, behavior: 'instant' }); const k = document.querySelector('.fb-knop').getBoundingClientRect(); return [...document.querySelectorAll('#view a, #view button, #view input')].filter((x) => { const b = x.getBoundingClientRect(); return b.width && b.right > k.left && b.left < k.right && b.bottom > k.top && b.top < k.bottom; }).map((x) => x.textContent.trim().slice(0, 30)); };
      // De pagina kan nog groeien (kaarten laden na), dus even geduld voordat het fout is.
      await q.waitForFunction(`(${over})().length === 0`, null, { timeout: 5000 }).catch(() => {}); assert.deepEqual(await q.evaluate(over), [], waar);
    }
    await q.goto(`${site.url}#/spellen`); await q.click('.fb-knop'); await q.waitForSelector('.fb'); if (process.env.SHOTS) await q.screenshot({ path: `${process.env.SHOTS}/feedback-${w}.png` }); await breed(q); await q.keyboard.press('Escape'); assert.equal(await q.locator('.fb').count(), 0); await q.close();
  }
  stap('feedbackknop is overal te raken en bedekt niets');
  const q = await c.newPage(); kijk(q); waar = 'feedback in een spel'; await q.goto(`${site.url}#/module/strafschop-script?niveau=starter`); await q.click('[data-level="starter"]'); await q.waitForSelector('body.is-playing');
  await q.click('.fb-knop'); await q.click('.fb [type=submit]'); assert.match(await q.textContent('.fb .form-error'), /Kies eerst/);
  await q.click('.fb__soort:has([value=kapot])'); await q.fill('.fb textarea', 'De bal <img src=x onerror=alert(1)> blijft hangen, mail a@b.nl'); await q.keyboard.press('Tab'); await q.keyboard.press('Enter'); await q.waitForSelector('.fb', { state: 'detached' }); assert.ok(await q.locator('body.is-playing').count()); stap('feedback sturen vanuit een spel, het spel loopt door');
  await q.goto(`${site.url}#/privacy`); await q.click('[data-act=toon]'); await q.waitForSelector('.mijn-data li:has-text("blijft hangen")'); stap('leerling ziet eigen feedback terug');
  const gast = await browser.newContext(); const g = await gast.newPage(); kijk(g); waar = 'feedback zonder inlog'; await g.goto(site.url); await g.waitForSelector('.pin-key'); await g.click('.fb-knop'); assert.match(await g.textContent('.fb__let'), /niet ingelogd/); await g.click('.fb__soort:has([value=leuk])'); await g.fill('.fb textarea', 'Mooi'); await g.click('.fb [type=submit]'); await g.waitForSelector('.coach:has-text("Dank je wel")'); await gast.close(); stap('feedback zonder inlog');
  waar = 'feedback in beheer'; await q.goto(`${site.url}beheer.html#feedback`); await q.fill('[name=password]', 'demo'); await q.click('[type=submit]'); await q.waitForSelector('.fb-item'); assert.equal(await q.textContent('.fb-aantal'), '1');
  const kaart = await q.textContent('.fb-item'); assert.match(kaart, /Werkt niet/); assert.match(kaart, /Strafschop/); assert.match(kaart, /NeonVos \(H1A\)/); assert.match(kaart, /\[e-mail weggehaald\]/); assert.equal(await q.locator('.fb-item img').count(), 0); await foto(q, 'feedback-beheer');
  await q.click('.fb-knop'); await q.click('.fb__soort:has([value=idee])'); await q.fill('.fb textarea', 'Notitie voor later'); await q.click('.fb [type=submit]'); await q.waitForSelector('.fb-item:has-text("Notitie voor later"):has-text("Docent")'); await q.waitForFunction(() => document.querySelector('.fb-aantal')?.textContent === '2');
  await q.click('.fb-item:has-text("Notitie") [data-act=klaar]'); await q.waitForFunction(() => document.querySelector('.fb-aantal')?.textContent === '1'); await q.click('[data-klaar="1"]'); await q.click('.fb-item [data-act=weg]'); await q.click('.fb-item [data-act=weg]'); await q.waitForSelector('.fb-lijst .empty'); await q.click('[data-klaar="0"]'); await q.click('[data-soort=idee]'); await q.waitForSelector('.fb-lijst .empty'); await q.click('[data-soort=kapot]'); await q.waitForSelector('.fb-item'); await q.close(); stap('beheer: lezen, filteren, afvinken en verwijderen');
  }

  // ---------- beheer
  if (doe('beheer')) {
  const d = await c.newPage(); kijk(d); waar = 'beheer'; await d.goto(`${site.url}beheer.html`); await d.fill('[name=password]', 'demo'); await d.click('[type=submit]'); await d.waitForSelector('.adm-tabs');
  for (const t of [...await d.locator('.adm-tabs a').evaluateAll((l) => l.map((a) => a.getAttribute('href'))), '#inbox', '#voortgang', '#export']) { waar = `beheer ${t}`; await d.evaluate((h) => { location.hash = h; }, t); await d.waitForSelector(`.adm-main a[href="${t}"][aria-current=page], .adm-tabs a[href="${t}"][aria-current=page]`); await d.waitForTimeout(250); await d.waitForFunction(() => document.querySelector('.adm-main').textContent.trim().length > 20); await emoji(d); if (t === '#voortgang') { for (const v of await d.locator('.adm-main select').first().locator('option').evaluateAll((l) => l.map((o) => o.value))) { await d.locator('.adm-main select').first().selectOption(v); await d.waitForTimeout(150); if (await d.locator('.vg, .adm-main table').count()) break; } await d.click('[data-wat=doelen]'); await d.waitForSelector('.vg--doel'); } await foto(d, `beheer-${t.slice(1)}`); }
  stap('alle tabs van beheer');

  // ---------- link delen: van plakken tot klikken
  waar = 'link delen'; await p.goto(`${site.url}#/module/pakketpost`); await p.waitForSelector('.levelpick'); await d.click('.adm-tabs a[href="#les"]'); await d.waitForSelector('.dl-form');
  assert.deepEqual(await d.evaluate(async () => { const { leesLink } = await import('./js/admin/deel-link.js'); const h = 'https://x.nl/ICT/beheer.html'; return ['kahoot.it', 'Kijk op https://a.nl/b?c=1 voor de les', 'javascript:alert(1)', 'hallo klas', 'https://x.nl/ICT/#/les/les-03', 'https://x.nl/ICT/beheer.html#live', '#/duel', 'https://x.nl/anders'].map((t) => leesLink(t, h)); }),
    ['https://kahoot.it/', 'https://a.nl/b?c=1', null, null, '#/les/les-03', '#/', '#/duel', 'https://x.nl/anders']);
  await d.click('.dl-form [type=submit]'); assert.match(await d.textContent('.dl-form .form-error'), /Plak eerst/);
  await d.fill('.dl-form [name=url]', 'kahoot.it'); await d.press('.dl-form [name=url]', 'Enter'); await p.waitForSelector('.lk__item.is-nieuw'); assert.equal(await p.getAttribute('.lk__item', 'target'), '_blank'); await foto(p, 'link-leerling'); assert.equal(await p.locator('.levelpick').count(), 1);
  await p.click('.lk [data-act=dicht]'); await p.waitForFunction(() => !document.querySelector('.lk')); await p.reload(); await p.waitForSelector('.lk-knop'); await p.waitForTimeout(300); assert.equal(await p.locator('.lk').count(), 0, 'gesloten link springt niet opnieuw open');
  await d.selectOption('.dl-form [name=plek]', '#/les/les-03'); await d.click('.dl-form [type=submit]'); await p.waitForSelector('.lk__item >> nth=1'); await d.waitForTimeout(300); await foto(d, 'link-beheer');
  for (const w of [390, 1280]) { await p.setViewportSize({ width: w, height: 780 }); await breed(p); await foto(p, `link-${w}`); await d.setViewportSize({ width: w, height: 850 }); await breed(d); await foto(d, `link-beheer-${w}`); }
  await p.click('.lk__item.is-nieuw'); await p.waitForSelector('.les'); assert.match(p.url(), /les-03/); await p.click('[data-act=links]'); await p.waitForSelector('.lk'); await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.querySelector('.lk'));
  for (let i = 0; i < 2; i += 1) { await d.locator('[data-weg]').first().click(); await d.waitForFunction((n) => document.querySelectorAll('[data-weg]').length === n, 1 - i); } await p.waitForFunction(() => !document.querySelector('.lk-knop')); stap('link delen, openen, terugvinden en weghalen');
  }
  assert.deepEqual([...new Set(fouten)], []); stap('geen fouten, geen geblokkeerde onderdelen, geen emoji');
} finally { if (fouten.length) console.log([...new Set(fouten)].slice(0, 25).join('\n')); await browser.close(); site.stop(); }
