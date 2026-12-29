// Deel een link met de klas: plakken, op Enter, klaar. Eerder gedeelde links deel je met één klik opnieuw,
// handig als je dezelfde les aan een volgende klas geeft.
import { icon } from '../core/icons.js';
import { esc, guard } from '../core/ui.js';
import { linkHost } from '../core/links.js';
import { LESSEN } from '../data/lessen/index.js';
import { MODULES } from '../data/module-register.js';
import { MISSIES } from '../data/missies.js';
import { MAKERS } from '../data/makers.js';
import { VIDEOS } from '../data/videos.js';

const PLATFORM = [
  ['Lessen', LESSEN.map((l) => [`#/les/${l.id}`, `Les ${Number(l.id.replace(/\D/g, ''))}: ${l.titel}`])],
  ['Spellen', MODULES.filter((m) => m.status !== 'gepland').map((m) => [`#/module/${m.id}`, m.titel])],
  ['Web-missies', MISSIES.map((m) => [`#/missie/${m.id}`, m.titel])],
  ['Maken', MAKERS.map((m) => [`#/maken/${m.id}`, m.titel])],
  ['Films', VIDEOS.map((v) => [`#/film/${v.id}`, v.titel])],
];
const TITELS = new Map(PLATFORM.flatMap(([, l]) => l));

/** Maakt van geplakte tekst een nette link, of null. 'kahoot.it' mag, en een adres midden in een zin ook. */
export function leesLink(tekst, hier = location.href) {
  const t = String(tekst).trim();
  if (/^#\/[A-Za-z0-9/?=&_-]*$/.test(t)) return t;
  const kaal = t.match(/https?:\/\/[^\s<>"]+/i)?.[0] || (/^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}([/?#:]\S*)?$/i.test(t) ? `https://${t}` : '');
  let u; try { u = new URL(kaal); } catch { return null; }
  if (!u.hostname.includes('.') && u.hostname !== 'localhost') return null;
  // Een adres van dit platform zelf opent bij de leerling in hetzelfde scherm.
  const map = new URL('.', hier);
  if (u.origin === map.origin && u.pathname.replace(/(index|beheer)\.html$/, '') === map.pathname) return /^#\/[A-Za-z0-9/?=&_-]*$/.test(u.hash) ? u.hash : '#/';
  return u.href.length <= 2000 ? u.href : null;
}
const titelVan = (url) => TITELS.get(url.split('?')[0]) || linkHost(url);
const eindVanVandaag = () => { const d = new Date(); d.setHours(24, 0, 0, 0); return d.toISOString(); };

/** ctx: { scope(), state(), classes } uit live-control.js */
export function maakDeelLink(root, sync, toast, ctx) {
  root.innerHTML = `
    <h2>Deel een link</h2>
    <p class="adm-muted">Leerlingen krijgen hem meteen op hun scherm en openen hem met één klik.</p>
    <p class="adm-note" data-l="oud" hidden>Dit werkt zodra de database is bijgewerkt met supabase/links.sql.</p>
    <form class="dl-form" novalidate>
      <input class="field" name="url" inputmode="url" autocomplete="off" spellcheck="false" placeholder="Plak hier je link" aria-label="Link">
      <button type="submit" class="btn btn--primary">${icon('link', { size: 18 })} <span data-l="knop"></span></button>
      <select class="field" name="plek" aria-label="Of kies iets van het platform"><option value="">Of kies iets van het platform</option>${PLATFORM.map(([g, l]) => `<optgroup label="${g}">${l.map(([url, t]) => `<option value="${esc(url)}">${esc(t)}</option>`).join('')}</optgroup>`).join('')}</select>
      <input class="field" data-l="extra" name="titel" maxlength="80" autocomplete="off" placeholder="Naam voor leerlingen (mag leeg)" aria-label="Naam voor leerlingen, mag leeg blijven">
      <p class="form-error" role="alert"></p>
      <label class="switch" data-l="extra"><input type="checkbox" name="blijft"><span></span><div><b>Laat ook na vandaag staan</b><small>Anders verdwijnt de link vanavond vanzelf.</small></div></label>
    </form>
    <div data-l="lijsten"></div>`;
  const $ = (s) => root.querySelector(s); const form = $('form');
  let rijen = []; let stand; let html = ''; let open = false;
  // Naam en 'laat staan' verschijnen pas als er iets te delen is. Zo blijft het vak klein.
  const verfExtra = () => root.querySelectorAll('[data-l="extra"]').forEach((e) => { e.hidden = !form.url.value.trim(); });

  const voorWie = (id) => (id ? ctx.classes.find((c) => c.id === id)?.code || 'een klas' : 'alle klassen');
  const staat = (r) => !r.tot || new Date(r.tot) > Date.now();
  const haal = async () => { rijen = await sync.listLinks(); verfLijst(); };

  async function deel({ url, titel, blijft }) {
    const klas = ctx.scope(); // vastleggen: de docent kan intussen een andere klas aanklikken
    try {
      await sync.shareLink({ classId: klas, url, titel, tot: blijft ? null : eindVanVandaag() });
    } catch { toast('Delen lukte niet. Check je internet en probeer het opnieuw.'); return false; }
    toast(`Gedeeld met ${voorWie(klas)}.`);
    await haal().catch(() => {});
    return true;
  }

  form.plek.addEventListener('change', () => { if (form.plek.value) { form.url.value = form.plek.value; form.titel.value = ''; $('.form-error').textContent = ''; verfExtra(); } });
  form.url.addEventListener('input', () => { form.plek.value = ''; $('.form-error').textContent = ''; verfExtra(); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const knop = form.querySelector('[type=submit]'); if (knop.getAttribute('aria-busy') === 'true') return;
    const url = leesLink(form.url.value);
    if (!url) { $('.form-error').textContent = form.url.value.trim() ? 'Dit is geen link. Kopieer het hele adres uit de adresbalk.' : 'Plak eerst een link.'; form.url.focus(); return; }
    knop.setAttribute('aria-busy', 'true');
    if (await deel({ url, titel: form.titel.value.trim() || titelVan(url), blijft: form.blijft.checked })) { form.reset(); verfExtra(); }
    knop.removeAttribute('aria-busy');
  });

  const rij = (r, knoppen, extra = '') => `<li><div><b>${esc(r.titel)}</b><small>${esc(linkHost(r.url))}${extra}</small></div>${knoppen}</li>`;
  function verfLijst() {
    const klas = ctx.scope();
    const nu = rijen.filter(staat);
    const hier = new Set(nu.filter((r) => !r.classId || r.classId === klas).map((r) => r.url));
    const eerder = [...new Map([...rijen].reverse().map((r) => [r.url, r])).values()].reverse().filter((r) => !hier.has(r.url)).slice(0, 8);
    const nieuw = `${nu.length ? `<h3>Staat nu klaar</h3><ul class="dl-lijst">${nu.map((r) => rij(r, `<button type="button" class="btn" data-weg="${esc(r.id)}">Haal weg</button>`, ` · ${esc(voorWie(r.classId))}${r.tot ? '' : ' · blijft staan'}`)).join('')}</ul>` : ''}
      ${eerder.length ? `<details class="dl-eerder"><summary>${icon('chevron-right', { size: 18 })} Eerder gedeeld (${eerder.length})</summary><ul class="dl-lijst">${eerder.map((r) => rij(r, `<button type="button" class="btn" data-weer="${esc(r.id)}">Deel met ${esc(voorWie(klas))}</button><button type="button" class="btn btn--icon btn--ghost" data-wis="${esc(r.id)}">${icon('trash-2', { size: 18, label: 'Wis uit deze lijst' })}</button>`)).join('')}</ul></details>` : ''}`;
    if (nieuw === html) return;
    html = nieuw; $('[data-l="lijsten"]').innerHTML = nieuw;
    const d = $('.dl-eerder'); if (d) { d.open = open; d.addEventListener('toggle', () => { open = d.open; }); }
    const bij = (naam, fn) => root.querySelectorAll(`[data-${naam}]`).forEach((b) => guard(b, async () => {
      const r = rijen.find((x) => x.id === b.dataset[naam]); if (!r) return;
      try { await fn(r); } catch { toast('Dat lukte niet. Check je internet en probeer het opnieuw.'); }
    }));
    bij('weg', async (r) => { await sync.endLink(r.id); toast('De link is weg bij de leerlingen.'); await haal(); });
    bij('weer', (r) => deel({ url: r.url, titel: r.titel, blijft: !r.tot }));
    bij('wis', async (r) => { await sync.deleteLinks(rijen.filter((x) => x.url === r.url && !staat(x)).map((x) => x.id)); await haal(); });
  }

  verfExtra();
  return {
    verf() {
      const { linksKan, linksAt } = ctx.state();
      form.hidden = !linksKan; $('[data-l="oud"]').hidden = linksKan;
      $('[data-l="knop"]').textContent = `Deel met ${voorWie(ctx.scope())}`;
      if (!linksKan) return;
      if (stand !== linksAt) { stand = linksAt; haal().catch(() => { stand = undefined; }); } else verfLijst();
    },
  };
}
