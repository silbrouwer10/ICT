// Eén web-missie of film: links de opdracht, rechts het bewijs. Alles wordt op het apparaat nagekeken.
import { missieById, missieKey } from '../data/missies.js';
import { videoById, filmKey, embedUrl } from '../data/videos.js';
import { coverSVG } from '../core/covers.js';
import { moduleStore } from '../core/module-store.js';
import { recordResult } from '../core/rewards.js';
import { feedback } from '../core/feedback.js';
import { audio } from '../core/audio.js';
import { onClassroomState } from '../core/classroom-live.js';
import { filmSlot } from './ontdek.js';
import { keurSb3 } from '../core/sb3.js';
import { contrast, isHex } from '../core/kleur.js';
import { icon } from '../core/icons.js';
import { esc, guard } from '../core/ui.js';

// ---------------------------------------------------------------- velden
function veldHTML(v, w) {
  const id = `v-${v.id}`; const hulp = v.uitleg ? `<small class="mis-uitleg">${esc(v.uitleg)}</small>` : '';
  if (v.type === 'schuif') return `<label for="${id}">${esc(v.label)}</label>${hulp}<div class="mis-schuif"><input id="${id}" type="range" min="${v.min}" max="${v.max}" value="${w ?? Math.round((v.min + v.max) / 2)}"><output for="${id}">${w ?? Math.round((v.min + v.max) / 2)}</output></div>`;
  if (v.type === 'zin') return `<label for="${id}">${esc(v.label)}</label>${hulp}<textarea id="${id}" class="field" rows="3" maxlength="400" placeholder="In je eigen woorden">${esc(w || '')}</textarea>`;
  if (v.type === 'kleuren') return `<span class="mis-label">${esc(v.label)}</span>${hulp}<div class="mis-kleuren">
      <label>Tekst<input class="field" data-k="0" maxlength="7" value="${esc(w?.[0] || '')}" placeholder="#1A2B6D" autocapitalize="off" spellcheck="false"></label>
      <label>Achtergrond<input class="field" data-k="1" maxlength="7" value="${esc(w?.[1] || '')}" placeholder="#FFE9A8" autocapitalize="off" spellcheck="false"></label>
      <div class="mis-proef" aria-hidden="true">Kun je dit lezen?</div></div>`;
  if (v.type === 'lampen') return `<span class="mis-label">${esc(v.label)}</span>${hulp}<table class="mis-lampen"><thead><tr>${v.kop.map((k) => `<th>${k}</th>`).join('')}<th>Uitgang</th></tr></thead><tbody>${v.rijen.map((r, i) => `<tr>${r.map((x) => `<td>${x}</td>`).join('')}<td><button type="button" class="lamp" data-r="${i}" aria-pressed="${Boolean(w?.[i])}"><i></i><span>${w?.[i] ? 'aan' : 'uit'}</span></button></td></tr>`).join('')}</tbody></table>`;
  if (v.type === 'bestand') return `<span class="mis-label">${esc(v.label)}</span>${hulp}<label class="mis-drop">${icon('folder-open', { size: 30 })}<b>Kies je bestand</b><small>of sleep het hierheen</small><input type="file" accept=".sb3"></label><div class="mis-keur" aria-live="polite"></div>`;
  return `<label for="${id}">${esc(v.label)}</label>${hulp}<input id="${id}" class="field" ${v.type === 'getal' ? 'inputmode="decimal"' : ''} maxlength="400" value="${esc(w || '')}" placeholder="${esc(v.plaats || '')}" autocomplete="off" autocapitalize="off" spellcheck="false">`;
}

function keurHTML(r) {
  if (!r) return '';
  if (r.fout) return `<p class="mis-antwoord is-fout">${esc(r.fout)}</p>`;
  return `<p class="mis-keur__kop"><b>${esc(r.naam)}</b> ${r.figuren} ${r.figuren === 1 ? 'figuur' : 'figuren'}, ${r.scripts} ${r.scripts === 1 ? 'script' : 'scripts'}, ${r.blokken} blokken</p>
    <ul>${r.eisen.map((e) => `<li class="${e.ok ? 'is-ok' : ''}">${icon(e.ok ? 'check' : 'x', { size: 18 })}<span>${esc(e.naam)}${e.ok ? '' : `<small>${esc(e.tip)}</small>`}</span></li>`).join('')}</ul>`;
}

/** Bouwt het antwoordpaneel. `klaar` wordt één keer aangeroepen als alles klopt. */
function bewijs(vak, velden, key, klaar) {
  const bewaar = moduleStore(key);
  const waarden = bewaar.get('antwoorden', {}) || {};
  const twijfels = new Map(); // antwoord dat we niet kennen: tweede keer hetzelfde is goed
  vak.innerHTML = `<form class="mis-form" novalidate>${velden.map((v, i) => `<fieldset class="mis-veld" data-v="${v.id}"><span class="mis-nr">${i + 1}</span><div>${veldHTML(v, waarden[v.id])}<p class="mis-antwoord" role="status" hidden></p></div></fieldset>`).join('')}
    <button type="submit" class="btn btn--primary btn--lg">${icon('clipboard-check', { size: 20 })} Controleer mijn bewijs</button></form>`;
  const form = vak.querySelector('form');
  const zet = (id, w) => { waarden[id] = w; if (velden.find((v) => v.id === id).type !== 'bestand') bewaar.set('antwoorden', Object.fromEntries(Object.entries(waarden).filter(([k]) => velden.find((v) => v.id === k)?.type !== 'bestand'))); };

  velden.forEach((v) => {
    const el = form.querySelector(`[data-v="${v.id}"]`);
    if (v.type === 'schuif') { const r = el.querySelector('input'); waarden[v.id] ??= r.value; r.addEventListener('input', () => { el.querySelector('output').textContent = r.value; zet(v.id, r.value); }); }
    else if (v.type === 'kleuren') {
      const ins = [...el.querySelectorAll('input')]; const proef = el.querySelector('.mis-proef');
      const verf = () => { const w = ins.map((x) => x.value.trim().replace(/^(?=[0-9a-f]{6}$)/i, '#')); if (w.every(isHex)) { proef.style.color = w[0]; proef.style.background = w[1]; proef.textContent = `Contrast ${contrast(...w).toFixed(1).replace('.', ',')}`; } zet(v.id, w); };
      ins.forEach((x) => x.addEventListener('input', verf)); if (waarden[v.id]) verf();
    } else if (v.type === 'lampen') {
      waarden[v.id] ||= v.rijen.map(() => 0);
      el.addEventListener('click', (e) => { const b = e.target.closest('.lamp'); if (!b) return; const w = [...waarden[v.id]]; const i = Number(b.dataset.r); w[i] = w[i] ? 0 : 1; b.setAttribute('aria-pressed', String(Boolean(w[i]))); b.querySelector('span').textContent = w[i] ? 'aan' : 'uit'; zet(v.id, w); });
    } else if (v.type === 'bestand') {
      delete waarden[v.id];
      const drop = el.querySelector('.mis-drop'); const inp = el.querySelector('input');
      const lees = async (f) => { waarden[v.id] = await keurSb3(f); el.querySelector('.mis-keur').innerHTML = keurHTML(waarden[v.id]); };
      inp.addEventListener('change', () => lees(inp.files[0]));
      ['dragover', 'dragleave', 'drop'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.toggle('is-over', t === 'dragover'); if (t === 'drop') lees(e.dataTransfer.files[0]); }));
    } else el.querySelector('input,textarea').addEventListener('input', (e) => zet(v.id, e.target.value));
  });

  form.addEventListener('submit', (e) => e.preventDefault());
  guard(form.querySelector('[type="submit"]'), async () => {
    let alles = true; let eersteFout = null;
    velden.forEach((v) => {
      let r = v.check(waarden[v.id], waarden);
      const kern = JSON.stringify(waarden[v.id] ?? '');
      if (r.zacht) { if (twijfels.get(v.id) === kern) r = { ok: true, tekst: 'Je bent er zeker van. Dan geloven we je. Laat het straks ook aan je docent zien.' }; else twijfels.set(v.id, kern); }
      const el = form.querySelector(`[data-v="${v.id}"]`); const p = el.querySelector(':scope > div > .mis-antwoord');
      p.hidden = false; p.textContent = r.tekst; p.className = `mis-antwoord ${r.ok ? 'is-ok' : r.zacht ? 'is-zacht' : 'is-fout'}`;
      el.classList.toggle('is-ok', r.ok);
      if (!r.ok) { alles = false; eersteFout ||= el; }
    });
    if (alles) { await klaar(form); return; }
    audio.play('fout');
    eersteFout.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
}

const eind = (student, key, xp, door) => async (form) => {
  const al = (student()?.progress || []).some((p) => p.moduleId === key && p.stars > 0);
  audio.play('goed'); feedback.burst(form.querySelector('[type="submit"]'));
  form.querySelector('[type="submit"]').outerHTML = `<div class="mis-klaar"><b>${al ? 'Weer gelukt' : door ? 'Goed gekeken' : 'Missie gehaald'}</b><a class="btn btn--primary btn--lg" href="${door ? door[1] : '#/ontdek'}">${icon(door ? 'arrow-right' : 'compass', { size: 20 })} ${esc(door ? door[0] : 'Kies een volgende')}</a></div>`;
  form.querySelector('.mis-klaar a').focus({ preventScroll: true });
  if (!al) await recordResult(key, 'starter', { score: 3, stars: 3, xp });
};

// ---------------------------------------------------------------- schermen
export function renderMissie(root, id, student) {
  const m = missieById.get(id);
  if (!m) { location.hash = '#/ontdek'; return; }
  const key = missieKey(id);
  root.innerHTML = `
    <a class="back-link" href="#/ontdek">${icon('arrow-left', { size: 16 })} Alle missies</a>
    <section class="mis">
      <div class="mis-brief">
        <div class="mod-hero__cover">${coverSVG(key)}</div>
        <h1>${esc(m.titel)}</h1><p class="lead">${esc(m.pitch)}</p>
        <a class="btn btn--primary btn--lg mis-open" href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">${icon('external-link', { size: 20 })} Open ${esc(m.site)}</a>
        <small class="mis-taal">Opent in een nieuw tabblad. Taal: ${esc(m.taal)}. Geen account nodig.</small>
        <ol class="mis-stappen">${m.stappen.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
        ${m.let ? `<p class="mis-let">${icon('shield-check', { size: 20 })}<span>${esc(m.let)}</span></p>` : ''}
        <p class="mis-weetje">${icon('sparkles', { size: 20 })}<span>${esc(m.weetje)}</span></p>
      </div>
      <div class="mis-bewijs"><h2>Jouw bewijs</h2><div class="mis-vak"></div><small class="mis-taal">Wat je hier typt, blijft op dit apparaat.</small></div>
    </section>`;
  bewijs(root.querySelector('.mis-vak'), m.velden, key, eind(student, key, 60));
}

export function renderFilm(root, id, student) {
  const v = videoById.get(id);
  if (!v) { location.hash = '#/ontdek'; return undefined; }
  const key = filmKey(id);
  root.innerHTML = `
    <a class="back-link" href="#/ontdek">${icon('arrow-left', { size: 16 })} Terug naar Ontdek</a>
    <section class="mis mis--film">
      <div class="mis-brief"><div class="film-scherm" style="--h:${v.tint}"></div><h1>${esc(v.titel)}</h1><p class="mis-taal">Van ${esc(v.kanaal)}</p>
        <p class="mis-weetje">${icon('eye', { size: 20 })}<span><b>Let tijdens het kijken op:</b> ${esc(v.kijk)}</span></p></div>
      <div class="mis-bewijs"><h2>Na het kijken</h2><div class="mis-vak"></div><small class="mis-taal">Wat je hier typt, blijft op dit apparaat.</small></div>
    </section>`;
  const scherm = root.querySelector('.film-scherm');
  // Pas na een klik laden we iets van YouTube. Gaat het slot dicht, dan verdwijnt de speler meteen.
  const verf = () => {
    const slot = filmSlot();
    if (!slot && scherm.querySelector('iframe')) return;
    scherm.innerHTML = slot ? `<p>${icon('lock', { size: 28 })}<span>${esc(slot)}</span></p>` : `<button type="button" class="film-play">${icon('play', { size: 34 })}<b>Speel af</b><small>De film komt van YouTube. Er wordt pas iets geladen als je klikt.</small></button>`;
    scherm.querySelector('.film-play')?.addEventListener('click', () => { scherm.innerHTML = `<iframe src="${embedUrl(v.youtubeId)}" title="${esc(v.titel)}" allow="autoplay; encrypted-media; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`; });
  };
  const stop = onClassroomState(verf); addEventListener('ictassen:geluid', verf);
  bewijs(root.querySelector('.mis-vak'), v.velden, key, eind(student, key, 30, v.door));
  return () => { stop(); removeEventListener('ictassen:geluid', verf); scherm.innerHTML = ''; };
}
