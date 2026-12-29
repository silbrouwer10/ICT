// Hele keten: echte site + echte adapter + PostgREST + Postgres met supabase/schema.sql.
// Alleen Supabase Auth is namaak (hieronder). Er gaat niets naar het echte project.
//
//   PGHOST=... PGPORT=... PGUSER=postgres POSTGREST=/pad/naar/postgrest node tests/e2e/database.test.mjs
//
// Met OUD_SCHEMA=/pad/naar/oude-schema.sql test hij alleen of de nieuwe site nog werkt op een
// database die nog niet is bijgewerkt.
import { createRequire } from 'node:module';
import { createHmac, randomUUID } from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { serve } from './server.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const DB = `ictassen_e2e_${process.pid}`; const POORT = 38000 + (process.pid % 1000);
const SECRET = 'alleen-voor-deze-test-0123456789abcdef'; const DOCENT = '00000000-0000-0000-0000-00000000000a';
const psql = (...a) => execFileSync('psql', ['-X', '-q', '-At', '-v', 'ON_ERROR_STOP=1', '-d', DB, ...a], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
const sql = (q) => psql('-c', q);
const b64 = (x) => Buffer.from(typeof x === 'string' ? x : JSON.stringify(x)).toString('base64url');
const jwt = (claims) => { const k = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ exp: Math.floor(Date.now() / 1000) + 3600, ...claims })}`; return `${k}.${createHmac('sha256', SECRET).update(k).digest('base64url')}`; };
const stap = (t) => console.log(`ok  ${t}`);

execFileSync('createdb', [DB]);
let rest; let browser; let site;
try {
  psql('-f', 'tests/db/stub.sql'); psql('-f', process.env.OUD_SCHEMA || 'supabase/schema.sql'); if (!process.env.OUD_SCHEMA) { psql('-f', 'supabase/links.sql'); psql('-f', 'supabase/feedback.sql'); }
  sql(`do $$ begin create role authenticator login noinherit; exception when duplicate_object then null; end $$; grant anon, authenticated to authenticator;
       insert into auth.users (id, email) values ('${DOCENT}', 'docent@test'); insert into public.teachers (user_id) values ('${DOCENT}');`);
  const conf = `/tmp/${DB}.conf`;
  writeFileSync(conf, `db-uri = "postgres:///${DB}"\ndb-schemas = "public"\ndb-anon-role = "anon"\njwt-secret = "${SECRET}"\nserver-host = "127.0.0.1"\nserver-port = ${POORT}\n`);
  rest = spawn(process.env.POSTGREST || 'postgrest', [conf], { stdio: 'ignore' });
  for (let i = 0; i < 60; i++) { try { await fetch(`http://127.0.0.1:${POORT}/`); break; } catch { await new Promise((r) => setTimeout(r, 200)); } }

  // ---------- namaak van Supabase Auth
  const factoren = new Map();
  const user = () => ({ id: DOCENT, aud: 'authenticated', role: 'authenticated', email: 'docent@test', app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString(), factors: [...factoren.values()] });
  const sessie = (aal) => ({ access_token: jwt({ sub: DOCENT, role: 'authenticated', aud: 'authenticated', aal, amr: [{ method: 'password', timestamp: 1 }], session_id: randomUUID() }), token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: randomUUID(), user: user() });
  const sync = () => sql(`delete from auth.mfa_factors; ${[...factoren.values()].map((f) => `insert into auth.mfa_factors values ('${f.id}', '${DOCENT}', '${f.status}');`).join('')}`);
  function auth(pad, methode, body) {
    if (pad.startsWith('/token')) return body.password === 'goed' || pad.includes('refresh') ? [200, sessie('aal1')] : [400, { code: 'invalid_credentials', error_code: 'invalid_credentials', msg: 'fout' }];
    if (pad.startsWith('/user')) return [200, user()];
    if (pad === '/factors' && methode === 'POST') { const f = { id: randomUUID(), factor_type: 'totp', friendly_name: body.friendly_name, status: 'unverified', created_at: '', updated_at: '' }; factoren.set(f.id, f); sync(); return [200, { ...f, type: 'totp', totp: { qr_code: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10"/></svg>', secret: 'GEHEIM', uri: 'otpauth://' } }]; }
    if (/challenge$/.test(pad)) return [200, { id: randomUUID(), type: 'totp', expires_at: 9999999999 }];
    if (/verify$/.test(pad)) { if (body.code !== '123456') return [422, { code: 'mfa_verification_failed', error_code: 'mfa_verification_failed', msg: 'fout' }]; factoren.get(pad.split('/')[2]).status = 'verified'; sync(); return [200, sessie('aal2')]; }
    if (methode === 'DELETE') { factoren.delete(pad.split('/')[2]); sync(); return [200, {}]; }
    return [204, null]; // logout
  }

  site = await serve(); browser = await chromium.launch();
  const context = async () => {
    const c = await browser.newContext({ viewport: { width: 1280, height: 850 }, serviceWorkers: "block" });
    await c.route('https://jvlwexjqiloaokzdjghm.supabase.co/**', async (route) => {
      const r = route.request(); const u = new URL(r.url()); const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'access-control-expose-headers': '*' };
      if (r.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
      if (u.pathname.startsWith('/auth/v1')) { const [status, body] = auth(u.pathname.slice(8) + u.search, r.method(), r.postData() ? r.postDataJSON() : {}); return route.fulfill({ status, headers: { ...cors, 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : '' }); }
      if (u.pathname.startsWith('/rest/v1')) {
        const h = { ...r.headers(), 'cf-connecting-ip': '203.0.113.7' }; delete h.host; delete h['content-length']; delete h['accept-encoding'];
        if (!/^Bearer ey/.test(h.authorization || '')) delete h.authorization; // de openbare sleutel is geen JWT
        const a = await fetch(`http://127.0.0.1:${POORT}${u.pathname.slice(8)}${u.search}`, { method: r.method(), headers: h, body: r.postData() ?? undefined });
        return route.fulfill({ status: a.status, headers: { ...cors, ...Object.fromEntries(a.headers) }, body: await a.text() });
      }
      return route.abort();
    });
    return c;
  };
  const nieuw = async (c, pad) => { const p = await c.newPage(); p.fouten = []; p.on('pageerror', (e) => p.fouten.push(e.message)); p.on('console', (m) => { if (/Content.Security/i.test(m.text())) p.fouten.push(m.text()); }); await p.goto(site.url + pad); return p; };

  // ---------- docent
  const dc = await context(); const d = await nieuw(dc, 'beheer.html?live');
  const inlog = async (p, ww) => { await p.fill('[name=email]', 'docent@test'); await p.fill('[name=password]', ww); await p.click('[type=submit]'); };
  await inlog(d, 'fout'); await d.waitForFunction(() => /klopt niet/.test(document.querySelector('.form-error').textContent)); stap('fout wachtwoord wordt geweigerd');
  await inlog(d, 'goed'); await d.waitForSelector('.adm-tabs'); stap('docent logt in');
  await d.click('a[href="#klassen"]'); await d.click('.adm-class:has-text("H1A")'); await d.waitForSelector('.adm-students h2:has-text("H1A")');
  const dl = d.waitForEvent('download'); await d.fill('[data-field=bulk]', 'NeonVos\nPixelUil'); await d.click('[data-act=add]'); await dl;
  if (process.env.OUD_SCHEMA) {
    await d.waitForSelector('.adm-code');
    const lc = await context(); const l = await nieuw(lc, 'index.html?live'); await l.waitForSelector('.pin-key');
    for (const n of sql("select login_code from public.students where pseudonym = 'NeonVos'")) await l.click(`[data-n="${n}"]`);
    await l.click('[data-act=ja]'); await l.waitForSelector('.home-hero'); stap('oude database: leerling logt in met alleen de code');
    const r = await l.evaluate(async () => { const { getSync } = await import('./js/core/sync-adapter.js'); return (await getSync()).saveProgress({ moduleId: 'pakketpost', level: 'starter', score: 5, stars: 3, xp: 45 }); });
    assert.equal(r.xp, 45); stap('oude database: voortgang komt aan');
    await d.click('a[href="#beveiliging"]'); await d.waitForSelector('.adm-main h1, .adm-main h2'); stap('oude database: tab Beveiliging opent');
    await d.click('a[href="#les"]'); await d.waitForSelector('[data-l=oud]:visible'); assert.ok(await d.locator('.dl-form').isHidden()); stap('oude database: beheer legt uit dat links delen nog niet kan');
    await l.click('.fb-knop'); await l.click('.fb__soort:has([value=idee])'); await l.fill('.fb textarea', 'Mijn idee'); await l.click('.fb [type=submit]'); await l.waitForSelector('.fb .form-error:has-text("nog niet aan")'); assert.equal(await l.inputValue('.fb textarea'), 'Mijn idee');
    await d.click('a[href="#feedback"]'); await d.waitForSelector('.adm-main:has-text("supabase/feedback.sql")'); stap('oude database: feedback legt uit wat er nog moet');
    assert.deepEqual([...d.fouten, ...l.fouten], []);
    process.exitCode = 0; throw Object.assign(new Error('klaar'), { klaar: true });
  }
  await d.waitForSelector('.adm-code'); assert.equal(await d.locator('.adm-plaatjes .plaatje').count(), 4); stap('leerlingen toevoegen geeft code en plaatjes');
  const [code, plaatjes] = sql("select login_code, login_symbols from public.students where pseudonym = 'NeonVos'").split('|');

  // ---------- leerling
  const lc = await context(); const l = await nieuw(lc, 'index.html?live');
  const tik = async (c, paar) => { await l.waitForSelector('.pin-key'); for (const n of c) await l.click(`[data-n="${n}"]`); await l.waitForSelector('.plaat-grid'); for (const x of paar.split('-')) await l.click(`[data-p="${x}"]`); };
  await tik(code, plaatjes === 'vis-vis' ? 'kat-kat' : 'vis-vis'); await l.waitForFunction(() => /horen niet bij elkaar/.test(document.querySelector('.form-error')?.textContent || '')); stap('goede code met foute plaatjes werkt niet');
  await tik(code, plaatjes); await l.click('[data-act=ja]'); await l.waitForSelector('.home-hero'); assert.match(await l.textContent('.home-hero h1'), /NeonVos/); stap('leerling logt in');
  const res = await l.evaluate(async () => { const { getSync } = await import('./js/core/sync-adapter.js'); const s = await getSync(); return [await s.saveProgress({ moduleId: 'pakketpost', level: 'starter', score: 5, stars: 3, xp: 45 }), await s.saveLessonStep({ lessonId: 'les-01', step: 1, done: [0] }), await s.submitExitTicket({ lessonId: 'les-01', mood: 4, learned: '<img src=x onerror=alert(1)>', needs: '=1+1' })]; });
  assert.equal(res[0].xp, 45); assert.equal(res[1].xp, 55); stap('voortgang, lesstap en exit-ticket komen aan');
  await l.goto(`${site.url}index.html?live#/privacy`); await l.click('[data-act=toon]'); await l.waitForSelector('.mijn-data dl'); assert.match(await l.textContent('.mijn-data'), /onerror/); stap('leerling ziet eigen gegevens, HTML wordt tekst');

  // ---------- live lesoverzicht, hulp vragen en een echt duel
  const foto = (p, n) => (process.env.SHOTS ? p.screenshot({ path: `${process.env.SHOTS}/${n}.png` }) : null);
  const uc = await context(); const u = await nieuw(uc, 'index.html?live'); await u.waitForSelector('.pin-key');
  const [code2, pl2] = sql("select login_code, login_symbols from public.students where pseudonym = 'PixelUil'").split('|');
  for (const n of code2) await u.click(`[data-n="${n}"]`); for (const x of pl2.split('-')) await u.click(`[data-p="${x}"]`); await u.click('[data-act=ja]'); await u.waitForSelector('.home-hero');
  await u.waitForFunction(() => document.querySelectorAll('.dag__m').length === 3); stap('dagmissies staan op de startpagina');
  assert.equal(sql('select count(*) from public.student_now'), '0'); stap('zonder volgen staat er geen plek in de database');
  sql("insert into public.classroom_state (class_id, active_lesson, lesson_phase, sound_locked) select id, 'les-01', 'start', true from public.classes where code = 'H1A'");
  await d.click('a[href="#les"]'); await d.click('[data-klas]:has-text("H1A")'); await d.waitForSelector('.lo-stappen'); await d.click('[data-act=volg]'); await d.waitForSelector('.lo-kpis');
  await u.waitForSelector('[data-act=hand]', { timeout: 30000 }); await u.click('[data-act=hand]'); await d.waitForSelector('.lo-kaart.lo-hulp:has-text("PixelUil")', { timeout: 12000 }); await foto(d, 'les'); stap('hulp vragen komt binnen bij de docent');
  await d.click('[data-hand]'); await d.waitForFunction(() => !document.querySelector('.lo-kaart.lo-hulp')); stap('hand weer omlaag');
  for (const x of [l, u]) { await x.goto(`${site.url}index.html?live#/duel`); await x.clock.install(); await x.reload(); }
  await l.click('.du-kies [data-spel=bits]'); await l.waitForSelector('.du-zoek'); await u.click('[data-spel=alles]'); await u.waitForSelector('.du-veld .pz--bits', { timeout: 15000 }); await l.waitForSelector('.du-veld .pz--bits', { timeout: 15000 });
  assert.equal(await u.textContent('.pz-vraag'), await l.textContent('.pz-vraag')); assert.match(await l.textContent('.du-kop'), /PixelUil/); stap('twee leerlingen krijgen dezelfde puzzel');
  const los = async (p) => { const v = await p.textContent('.pz-vraag'); const doel = Number(v.match(/\d+/)[0]); const b = await p.locator('.pz-bits button').count(); for (let i = 0; i < b; i += 1) if ((doel >> (b - 1 - i)) & 1) await p.click(`.pz-bits [data-i="${i}"]`); };
  await los(l); await u.waitForFunction(() => document.querySelector('[data-ander]').textContent === '10', null, { timeout: 8000 }); await foto(u, 'duel'); stap('de score van de ander komt live binnen');
  // Spoel 45 van de 60 seconden vooruit, in de database en bij allebei de spelers.
  sql("update public.duels set start_om = start_om - interval '45 seconds'"); await Promise.all([l, u].map((x) => x.clock.fastForward(45000)));
  await l.waitForSelector('.du-vs--eind.is-win', { timeout: 30000 }); await u.waitForSelector('.du-vs--eind.is-verlies', { timeout: 15000 }); assert.equal(sql('select status, score_a, score_b from public.duels'), 'klaar|10|0'); stap('allebei zien dezelfde uitslag');
  await d.click('[data-act=volg]'); await d.waitForFunction(() => /Volg deze les/.test(document.querySelector('[data-act=volg]').textContent)); assert.equal(sql('select count(*) from public.student_now'), '0'); stap('stoppen met volgen wist alles');
  sql("update public.classroom_state set active_lesson = null, lesson_phase = null");

  // ---------- link delen met één klas
  await d.click('a[href="#les"]'); await d.click('.adm-scope .chip:has-text("H1B")'); await d.fill('.dl-form [name=url]', 'kahoot.it/geheim'); await d.click('.dl-form button:has-text("Deel met H1B")'); await d.waitForSelector('.dl-lijst li:has-text("kahoot.it")');
  await d.click('.adm-scope .chip:has-text("H1A")'); await d.click('.dl-eerder summary'); await d.click('.dl-lijst button:has-text("Deel met H1A")'); await d.waitForFunction(() => document.querySelectorAll('[data-weg]').length === 2); stap('eerder gedeelde link met één klik naar een volgende klas');
  await d.locator('.dl-lijst li:has-text("H1A") [data-weg]').click(); await d.waitForFunction(() => document.querySelectorAll('[data-weg]').length === 1);
  await d.fill('.dl-form [name=url]', 'https://example.org/a?b=1'); await d.fill('.dl-form [name=titel]', '<b>Bron</b>'); await d.press('.dl-form [name=url]', 'Enter');
  await l.goto(`${site.url}index.html?live#/`); await l.reload(); await l.waitForSelector('.lk__item', { timeout: 30000 }); assert.equal(await l.locator('.lk__item').count(), 1); assert.match(await l.textContent('.lk__item'), /<b>Bron<\/b>example\.org/); assert.equal(await l.getAttribute('.lk__item', 'href'), 'https://example.org/a?b=1'); stap('leerling ziet alleen de link van de eigen klas');

  // ---------- feedback
  await l.goto(`${site.url}index.html?live#/spellen`); await l.click('.fb-knop'); await l.click('.fb__soort:has([value=lastig])'); await l.fill('.fb textarea', 'Ik snap de munten niet'); await l.click('.fb [type=submit]'); await l.waitForSelector('.fb', { state: 'detached' });
  assert.equal(sql('select bron, soort, pagina, tekst from public.feedback'), 'leerling|lastig|spellen|Ik snap de munten niet');
  await d.click('a[href="#feedback"]'); await d.waitForSelector('.fb-item:has-text("Ik snap de munten niet"):has-text("NeonVos (H1A)")'); await d.click('.fb-item [data-act=klaar]'); await d.waitForSelector('.fb-lijst .empty'); assert.equal(sql('select klaar from public.feedback'), 't');
  await d.click('[data-klaar="1"]'); await d.click('[data-act=weg]'); await d.click('[data-act=weg]'); await d.waitForSelector('.fb-lijst .empty'); assert.equal(sql('select count(*) from public.feedback'), '0'); stap('feedback van leerling naar docent, afvinken en verwijderen');

  // ---------- docent ziet het, en kan uitloggen
  await d.click('a[href="#inbox"]'); await d.selectOption('[data-f=cls]', { label: 'H1A' }); await d.waitForSelector('.adm-needs li b'); assert.equal(await d.locator('.adm-main img[src="x"]').count(), 0); stap('exit-ticket met HTML erin is onschadelijk bij de docent');
  await d.click('a[href="#beveiliging"]'); await d.waitForSelector('.bev-score'); await d.click('[data-act=uitloggen]'); await d.waitForFunction(() => /Leerlingen uitgelogd/.test(document.querySelector('.bev-log')?.textContent || '')); stap('leerlingen uitloggen staat in het logboek');
  await l.evaluate(() => { location.hash = '#/'; }); await l.reload(); await l.waitForSelector('.pin-key'); stap('de leerling is echt uitgelogd');

  // ---------- tweede stap
  await d.click('[data-act=mfa-aan]'); await d.waitForSelector('.bev-qr img'); assert.ok(await d.evaluate(() => document.querySelector('.bev-qr img').decode().then(() => true, () => false))); stap('QR-code is zichtbaar');
  await d.fill('[name=code]', '000000'); await d.click('.bev-form [type=submit]'); await d.waitForFunction(() => /klopt niet/.test(document.querySelector('[data-stap] .form-error').textContent));
  await d.fill('[name=code]', '123 456'); await d.click('.bev-form [type=submit]'); await d.waitForSelector('[data-act=mfa-uit]'); stap('tweede stap aanzetten');
  await d.click('[data-act=logout]'); await d.waitForSelector('[name=email]'); await inlog(d, 'goed'); await d.waitForSelector('[name=code]'); stap('na het wachtwoord vraagt beheer om de code');
  await d.reload(); await d.waitForSelector('[name=email]'); stap('herladen slaat de tweede stap niet over');
  assert.equal(await d.evaluate(async () => { const { getSync } = await import('./js/core/sync-adapter.js'); return (await (await getSync()).listClasses()).length; }), 0); stap('zonder de code geeft de database niets terug');
  await inlog(d, 'goed'); await d.fill('[name=code]', '123456'); await d.click('[type=submit]'); await d.waitForSelector('.adm-tabs'); stap('met de code wel naar binnen');
  await d.click('a[href="#beveiliging"]'); await d.waitForSelector('[data-act=mfa-uit]'); await d.click('[data-act=mfa-uit]'); await d.click('[data-act=mfa-uit]'); await d.waitForSelector('[data-act=mfa-aan]'); stap('tweede stap weer uitzetten');
  await d.click('label.switch:has([data-f=plaatjes])'); await d.waitForFunction(() => document.querySelector('[data-f=plaatjes]')?.checked === false && /Geheime plaatjes uitgezet/.test(document.querySelector('.bev-log')?.textContent || ''));
  await l.reload(); await l.waitForSelector('.pin-key'); for (const n of code) await l.click(`[data-n="${n}"]`); await l.waitForSelector('[data-act=ja]'); stap('plaatjes uit: code alleen is genoeg');
  assert.ok(!(await dc.storageState()).origins.some((o) => o.localStorage.some((x) => /docent-auth/.test(x.name)))); stap('docentsessie blijft niet achter op de computer');
  // ---------- schooljaar afsluiten
  await d.click('a[href="#klassen"]'); await d.click('.adm-class:has-text("H1A")'); await d.waitForSelector('.adm-students h2:has-text("H1A")'); await d.click('.adm-menu summary'); await d.click('[data-act=jaar]');
  await d.fill('[data-f=nieuw]', 'H2A'); await d.click('[data-act=maak]'); await d.waitForSelector('[data-f=alles] option:has-text("H2A")', { state: 'attached' }); await d.selectOption('[data-f=alles]', { label: 'Naar H2A' });
  await d.locator('tr:has-text("PixelUil") select').selectOption('weg'); assert.match(await d.textContent('[data-som]'), /1 naar H2A, 1 voorgoed verwijderen/); await foto(d, 'jaar');
  await d.click('[data-act=doe]'); const csv = d.waitForEvent('download'); await d.click('[data-act=doe]'); assert.match((await csv).suggestedFilename(), /H2A/); await d.waitForSelector('.adm-students h2:has-text("H2A")');
  assert.equal(sql("select s.pseudonym, c.code, s.xp > 0, (select school_year from public.classes where code = 'H1A') from public.students s join public.classes c on c.id = s.class_id"), 'NeonVos|H2A|t|2027-2028'); stap('schooljaar afsluiten: doorzetten met XP, nieuwe code, en verwijderen');
  assert.deepEqual([...d.fouten, ...l.fouten, ...u.fouten], []); stap('geen fouten en geen geblokkeerde onderdelen');
} catch (e) {
  if (!e.klaar) throw e;
} finally {
  await browser?.close(); site?.stop(); rest?.kill(); await new Promise((r) => setTimeout(r, 300)); execFileSync('dropdb', ['--if-exists', '--force', DB]);
}
