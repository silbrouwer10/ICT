// App Studio: ontwerp een app met schermen, knoppen en lijstjes. De telefoon ernaast doet het echt.
import { icon } from '../core/icons.js';
import { esc, download } from '../core/ui.js';
import { WERELDEN, wereldById, dingSVG, voorkeur } from '../core/voorkeur.js';

const SOORT = { kop: ['Kop', 'type'], tekst: ['Tekst', 'pilcrow'], knop: ['Knop', 'zap'], lijst: ['Afvinklijst', 'list'], teller: ['Teller', 'plus'], plaat: ['Plaatje', 'image'] };
const KLEUR = [['Paars', '#6a48f2', '#f3f0ff', '#1b1530'], ['Blauw', '#1769c7', '#edf5ff', '#0f2036'], ['Groen', '#1f7a4d', '#eefaf2', '#10281c'], ['Roze', '#c22c78', '#fff0f7', '#331022'], ['Oranje', '#b34e00', '#fff5ea', '#33200d'], ['Nacht', '#8f7bff', '#14162b', '#f1f2ff']];
const MAXS = 6; const MAXI = 8;
let nr = 0; const nieuw = (s, t, naar) => { nr += 1; return { id: `i${Date.now().toString(36)}${nr}`, s, t, ...(naar == null ? {} : { naar }) }; };
const sjabloon = (id) => { const w = wereldById.get(id) || WERELDEN[0]; return { hobby: w.id, naam: w.app[0], kleur: 0, schermen: [{ naam: 'Start', items: [nieuw('plaat', w.label), nieuw('kop', w.app[0]), nieuw('tekst', `Voor ${w.app[1]}.`), nieuw('knop', 'Begin', 1)] }, { naam: 'Scherm 2', items: [nieuw('kop', 'Hier komt jouw idee')] }] }; };

/** Alle schermen waar je vanaf scherm 1 met knoppen kunt komen. */
export function bereik(app, van = 0) { const al = new Set([van]); const rij = [van]; while (rij.length) for (const i of app.schermen[rij.pop()].items) if (i.s === 'knop' && app.schermen[i.naar] && !al.has(i.naar)) { al.add(i.naar); rij.push(i.naar); } return al; }
const regels = (t) => t.split('\n').map((x) => x.trim()).filter(Boolean);
export const uitdagingen = [
  { id: 'route', titel: 'Drie schermen', tekst: 'Maak 3 schermen en zorg dat je er vanaf Start met knoppen kunt komen.', gelukt: 'Zo begint elke app: eerst de route, dan pas de mooie kleuren.', check: ({ app }) => app.schermen.length >= 3 && bereik(app).size >= 3 && app.schermen.every((s) => s.items.length >= 2) },
  { id: 'doet', titel: 'Hij doet iets', tekst: 'Zet een teller en een lijst met 3 eigen regels in je app. Probeer ze uit op de telefoon.', gelukt: 'Je app onthoudt nu iets. Zo’n geheugenplekje heet een variabele.', check: ({ app, test }) => app.schermen.some((s) => s.items.some((i) => i.s === 'lijst' && regels(i.t).length >= 3 && regels(i.t).every((r) => !/^(eerste|tweede|derde)$/i.test(r)))) && test.teller && test.vink },
  { id: 'terug', titel: 'Nooit vast', tekst: 'Zorg dat je vanaf elk scherm terug kunt naar Start. Bezoek daarna elk scherm.', gelukt: 'Niemand raakt de weg kwijt. Testers noemen dit een doodlopend scherm voorkomen.', check: ({ app, test }) => app.schermen.length >= 3 && bereik(app).size === app.schermen.length && app.schermen.every((_, i) => bereik(app, i).has(0)) && app.schermen.every((_, i) => test.bezocht.has(i)) },
];

const schermHTML = (app, i, staat) => app.schermen[i].items.map((x) => ({
  kop: () => `<h2>${esc(x.t)}</h2>`, tekst: () => `<p>${esc(x.t)}</p>`, plaat: () => `<div class="plaat">${dingSVG(app.hobby, 96)}</div>`,
  knop: () => `<button type="button" class="knop" data-naar="${x.naar}">${esc(x.t)}</button>`,
  teller: () => `<div class="teller"><span>${esc(x.t)}</span><button type="button" data-min="${x.id}" aria-label="Eén eraf">-</button><b>${staat[x.id] || 0}</b><button type="button" data-plus="${x.id}" aria-label="Eén erbij">+</button></div>`,
  lijst: () => `<ul>${regels(x.t).map((r, k) => `<li><label><input type="checkbox" data-vink="${x.id}-${k}" ${staat[`${x.id}-${k}`] ? 'checked' : ''}><span>${esc(r)}</span></label></li>`).join('')}</ul>`,
})[x.s]?.() || '').join('');
const CSS = '.app{font-family:sans-serif;display:grid;gap:14px;align-content:start;padding:20px;background:var(--ab);color:var(--at);min-height:100%;box-sizing:border-box}.app h2{margin:0;font-size:26px;color:var(--at)}.app p{margin:0;line-height:1.5;color:var(--at)}.app .plaat{display:grid;place-items:center;padding:18px;border-radius:18px;background:#2b2f5e}.app .knop{min-height:52px;border:0;border-radius:14px;background:var(--ak);color:#fff;font:700 17px sans-serif;cursor:pointer}.app ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}.app li label{display:flex;gap:12px;align-items:center;min-height:46px;padding:0 14px;border-radius:12px;background:rgba(128,128,160,.18)}.app li input{width:22px;height:22px;accent-color:var(--ak)}.app .teller{display:grid;grid-template-columns:1fr 48px 48px 48px;gap:6px;align-items:center;text-align:center}.app .teller span{text-align:left;font-weight:700}.app .teller b{font-size:24px}.app .teller button{height:48px;border:0;border-radius:12px;background:var(--ak);color:#fff;font:700 24px sans-serif;cursor:pointer}.app :focus-visible{outline:3px solid var(--at);outline-offset:2px}';

export function start(root, { store, meet, feedback }) {
  const oud = store.get('werk', null); let app = oud?.schermen?.length ? oud : sjabloon(voorkeur().hobbys[0]); let nu = 0; let toon = 0; const staat = {}; const test = { teller: false, vink: false, bezocht: new Set([0]) };
  root.innerHTML = `<style>${CSS}</style><div class="as-bouw"><div class="gs-twee"><label class="gs-rij">Naam van je app<input class="field" data-app="naam" maxlength="24"></label><label class="gs-rij">Hobby<select class="field" data-app="hobby">${WERELDEN.map((w) => `<option value="${w.id}">${esc(w.label)}</option>`).join('')}</select></label></div>
      <div class="as-kleur" role="group" aria-label="Kleur van je app">${KLEUR.map(([n, k], i) => `<button type="button" data-kleur="${i}" style="--k:${k}" aria-label="${n}" title="${n}"></button>`).join('')}</div>
      <div class="as-tabs" role="group" aria-label="Schermen"></div><div class="as-scherm"></div></div>
    <div class="as-rechts"><div class="as-tel" aria-label="Voorbeeld van je app"><div class="as-balk"><b></b></div><div class="app"></div></div><div class="px-acties"><button type="button" class="btn" data-act="begin">${icon('rotate-ccw', { size: 18 })} Naar Start</button><button type="button" class="btn" data-act="save">${icon('download', { size: 18 })} Download</button><button type="button" class="btn btn--ghost" data-act="wis">${icon('trash', { size: 18 })} Opnieuw</button></div></div>`;
  const $ = (s) => root.querySelector(s); let straks = null;
  const klaar = () => { clearTimeout(straks); straks = setTimeout(() => { store.set('werk', app); meet({ app, test }); }, 250); };
  const tel = () => { const [, k, b, t] = KLEUR[app.kleur] || KLEUR[0]; toon = Math.min(toon, app.schermen.length - 1); const v = $('.as-tel'); v.style.setProperty('--ak', k); v.style.setProperty('--ab', b); v.style.setProperty('--at', t); $('.as-balk b').textContent = app.naam; $('.app').innerHTML = schermHTML(app, toon, staat); root.querySelectorAll('.as-tabs [data-s]').forEach((x) => x.classList.toggle('is-toon', Number(x.dataset.s) === toon)); };
  const bouw = () => {
    const s = app.schermen[nu]; root.querySelectorAll('[data-app]').forEach((x) => { x.value = app[x.dataset.app]; }); root.querySelectorAll('[data-kleur]').forEach((x) => x.setAttribute('aria-pressed', String(Number(x.dataset.kleur) === app.kleur)));
    $('.as-tabs').innerHTML = app.schermen.map((x, i) => `<button type="button" class="chip" data-s="${i}" aria-pressed="${i === nu}">${esc(x.naam || `Scherm ${i + 1}`)}</button>`).join('') + (app.schermen.length < MAXS ? `<button type="button" class="chip" data-act="scherm">${icon('plus', { size: 16 })} Scherm</button>` : '');
    $('.as-scherm').innerHTML = `<div class="as-kop"><label class="gs-rij">Naam van dit scherm<input class="field" data-naam maxlength="18" value="${esc(s.naam)}"></label>${nu ? `<button type="button" class="btn btn--ghost" data-act="weg">${icon('trash', { size: 18 })} Scherm weg</button>` : ''}</div>
      <ol class="as-items">${s.items.map((x, i) => `<li data-i="${i}"><span class="as-soort">${icon(SOORT[x.s][1], { size: 18 })} ${SOORT[x.s][0]}</span>${x.s === 'plaat' ? '<em>Het plaatje van je hobby</em>' : x.s === 'lijst' ? `<textarea class="field" data-t rows="3" maxlength="200" aria-label="Regels van je lijst, elke regel is een vakje">${esc(x.t)}</textarea>` : `<input class="field" data-t maxlength="${x.s === 'tekst' ? 160 : 40}" value="${esc(x.t)}" aria-label="Tekst">`}
        ${x.s === 'knop' ? `<label class="as-naar">gaat naar<select class="field" data-doel>${app.schermen.map((y, k) => `<option value="${k}" ${k === x.naar ? 'selected' : ''}>${esc(y.naam || `Scherm ${k + 1}`)}</option>`).join('')}</select></label>` : ''}
        <span class="as-k"><button type="button" class="btn btn--icon" data-act="op" ${i ? '' : 'disabled'} title="Omhoog">${icon('arrow-left', { label: 'Omhoog' })}</button><button type="button" class="btn btn--icon" data-act="x" title="Weg">${icon('x', { label: 'Weg' })}</button></span></li>`).join('')}</ol>
      ${s.items.length < MAXI ? `<div class="as-plus" role="group" aria-label="Voeg iets toe">${Object.entries(SOORT).map(([k, [l, ic]]) => `<button type="button" class="chip" data-nieuw="${k}">${icon(ic, { size: 16 })} ${l}</button>`).join('')}</div>` : '<p class="px-info">Dit scherm is vol. Te veel op één scherm maakt een app onduidelijk.</p>'}`;
  };
  const naar = (i) => { if (!app.schermen[i]) return; toon = i; test.bezocht.add(i); tel(); klaar(); };
  root.addEventListener('input', (e) => {
    const t = e.target; const li = t.closest('[data-i]'); const s = app.schermen[nu];
    if (t.dataset.vink) { staat[t.dataset.vink] = t.checked; test.vink = true; klaar(); return; }
    if (t.dataset.app) app[t.dataset.app] = t.value; else if ('naam' in t.dataset) { s.naam = t.value; const c = root.querySelector(`.as-tabs [data-s="${nu}"]`); if (c) c.textContent = t.value || `Scherm ${nu + 1}`; } else if (li && 't' in t.dataset) s.items[li.dataset.i].t = t.value; else if (li && 'doel' in t.dataset) s.items[li.dataset.i].naar = Number(t.value); else return; tel(); klaar();
  });
  let wis = 0;
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset; const s = app.schermen[nu]; const li = b.closest('[data-i]'); let her = true;
    if (d.naar != null) { naar(Number(d.naar)); return; } if (d.plus || d.min) { const id = d.plus || d.min; staat[id] = Math.max(0, (staat[id] || 0) + (d.plus ? 1 : -1)); test.teller = true; tel(); $(`[data-${d.plus ? 'plus' : 'min'}="${id}"]`)?.focus(); klaar(); return; }
    if (d.s) { nu = Number(d.s); toon = nu; } else if (d.kleur) app.kleur = Number(d.kleur); else if (d.nieuw) { const w = wereldById.get(app.hobby); s.items.push(nieuw(d.nieuw, { kop: 'Nieuwe kop', tekst: 'Schrijf hier je tekst.', knop: 'Terug naar Start', lijst: 'Eerste\nTweede\nDerde', teller: w?.meet.wat || 'Aantal', plaat: '' }[d.nieuw], d.nieuw === 'knop' ? 0 : undefined)); toon = nu; } else if (d.act === 'scherm') { app.schermen.push({ naam: `Scherm ${app.schermen.length + 1}`, items: [nieuw('kop', `Scherm ${app.schermen.length + 1}`)] }); nu = app.schermen.length - 1; toon = nu; }
    else if (d.act === 'weg') { app.schermen.splice(nu, 1); app.schermen.forEach((x) => x.items.forEach((i) => { if (i.s === 'knop') { if (i.naar === nu) i.naar = 0; else if (i.naar > nu) i.naar -= 1; } })); test.bezocht = new Set([0]); nu = 0; toon = 0; } else if (d.act === 'x') s.items.splice(Number(li.dataset.i), 1); else if (d.act === 'op') { const i = Number(li.dataset.i); [s.items[i - 1], s.items[i]] = [s.items[i], s.items[i - 1]]; } else if (d.act === 'begin') { naar(0); return; }
    else if (d.act === 'save') { download('mijn-app.html', bestand(app), 'text/html'); feedback.coach('Gedownload. Open het bestand en je app werkt, ook zonder internet.', { type: 'goed', ms: 6000 }); return; } else if (d.act === 'wis') { if (Date.now() - wis > 3000) { wis = Date.now(); feedback.coach('Weet je het zeker? Klik nog een keer om opnieuw te beginnen.', { type: 'info', ms: 3000 }); return; } wis = 0; app = sjabloon(app.hobby); nu = 0; toon = 0; test.bezocht = new Set([0]); } else her = false;
    if (her) { bouw(); tel(); klaar(); }
  });
  bouw(); tel();
  return () => { clearTimeout(straks); store.set('werk', app); };
}

/** De app als één los HTML-bestand. Alle schermen staan erin, een klein script wisselt ze. */
export function bestand(app) {
  const [, k, b, t] = KLEUR[app.kleur] || KLEUR[0];
  return `<!DOCTYPE html>\n<html lang="nl">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${esc(app.naam)}</title>\n<style>\nbody{margin:0;--ak:${k};--ab:${b};--at:${t};background:${b}}main{max-width:430px;margin:auto;min-height:100vh}[hidden]{display:none!important}\n${CSS}\n</style>\n</head>\n<body>\n<main>\n${app.schermen.map((_, i) => `<section class="app" ${i ? 'hidden' : ''}>${schermHTML(app, i, {})}</section>`).join('\n')}\n</main>\n<script>\nconst schermen = document.querySelectorAll('.app');\ndocument.addEventListener('click', (e) => {\n  const b = e.target.closest('button'); if (!b) return;\n  if (b.dataset.naar) schermen.forEach((s, i) => { s.hidden = i !== Number(b.dataset.naar); });\n  const erbij = b.dataset.plus ? 1 : b.dataset.min ? -1 : 0;\n  if (erbij) { const n = b.parentElement.querySelector('b'); n.textContent = Math.max(0, Number(n.textContent) + erbij); }\n});\n</script>\n</body>\n</html>`;
}
