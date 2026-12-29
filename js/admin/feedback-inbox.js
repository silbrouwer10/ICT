// Feedback over het platform: wat werkt niet, wat is onduidelijk, welke ideeën zijn er, en over welke pagina gaat het.
import { icon } from '../core/icons.js';
import { esc, guard, download } from '../core/ui.js';
import { SOORTEN } from '../core/feedbackknop.js';
import { paginaNaam } from '../core/paginanaam.js';
import { toCSV, fmtDate } from './util.js';

const soortVan = new Map(SOORTEN.map((s) => [s.id, s]));
const wie = (r) => (r.bron === 'docent' ? 'Docent' : r.bron === 'bezoeker' ? 'Niet ingelogd' : `${r.pseudonym || '?'}${r.classCode ? ` (${r.classCode})` : ''}`);

export async function renderFeedback(root, sync, toast) {
  let alles = []; let klaar = false; let soort = ''; let pagina = '';
  const veranderd = () => dispatchEvent(new Event('ictassen:feedback:tel'));

  async function haal() {
    alles = await sync.listFeedback();
    if (alles) { draw(); return; }
    root.innerHTML = `<section class="adm-card"><h2>Nog één stap</h2><p>De feedbackknop staat op de site, maar de database kent hem nog niet. Open Supabase, ga naar <b>SQL Editor</b>, plak de inhoud van <code>supabase/feedback.sql</code> en klik op <b>Run</b>. Daarna komt feedback hier binnen.</p></section>`;
  }

  function draw() {
    const groep = alles.filter((r) => r.klaar === klaar);
    const lijst = groep.filter((r) => (!soort || r.soort === soort) && (!pagina || r.pagina === pagina));
    const perPagina = new Map(); groep.filter((r) => !soort || r.soort === soort).forEach((r) => perPagina.set(r.pagina, (perPagina.get(r.pagina) || 0) + 1));
    const top = [...perPagina].sort((a, b) => b[1] - a[1]).slice(0, 12);
    root.innerHTML = `
      <div class="adm-row adm-filters">
        <button class="btn ${klaar ? 'btn--ghost' : ''}" data-klaar="0" aria-pressed="${!klaar}">Open (${alles.filter((r) => !r.klaar).length})</button>
        <button class="btn ${klaar ? '' : 'btn--ghost'}" data-klaar="1" aria-pressed="${klaar}">Klaar (${alles.filter((r) => r.klaar).length})</button>
        <button class="btn btn--ghost" data-act="ververs">${icon('rotate-ccw', { size: 16 })} Vernieuwen</button>
        <button class="btn btn--ghost" data-act="csv">${icon('download', { size: 16 })} CSV</button>
      </div>
      <div class="adm-kpis">${SOORTEN.map((s) => `
        <button type="button" class="adm-kpi fb-soort" style="--k:var(${s.kleur})" data-soort="${s.id}" aria-pressed="${soort === s.id}"><b>${groep.filter((r) => r.soort === s.id).length}</b><span>${s.kort}</span></button>`).join('')}</div>
      <div class="fb-raster">
        <ul class="fb-lijst">${lijst.map((r) => { const s = soortVan.get(r.soort); return `
          <li class="fb-item" style="--k:var(${s.kleur})" data-id="${esc(r.id)}">
            <div class="fb-item__kop">${icon(s.ic, { size: 18 })}<b>${s.kort}</b><span>${esc(paginaNaam(r.pagina))}</span></div>
            <p>${esc(r.tekst)}</p>
            <div class="fb-item__voet"><small>${esc(wie(r))} · ${fmtDate(r.createdAt)}${r.apparaat ? ` · ${esc(r.apparaat)}` : ''}</small>
              <button class="btn btn--small" data-act="klaar">${icon(r.klaar ? 'undo-2' : 'check', { size: 16 })} ${r.klaar ? 'Weer open' : 'Klaar'}</button>
              <button class="btn btn--small btn--ghost" data-act="weg">${icon('trash-2', { size: 16 })} Verwijderen</button></div>
          </li>`; }).join('') || `<li class="empty">${soort || pagina ? 'Niets gevonden met dit filter.' : klaar ? 'Je hebt nog niets afgevinkt.' : 'Geen open feedback. Leerlingen vinden de knop rechtsonder op iedere pagina.'}</li>`}</ul>
        <section class="adm-card"><h2>Waar gaat het over?</h2>
          ${top.map(([p, n]) => `<button type="button" class="fb-pag" data-pagina="${esc(p)}" aria-pressed="${pagina === p}"><span>${esc(paginaNaam(p))}</span><b>${n}</b></button>`).join('') || '<p class="adm-muted">Nog niets.</p>'}</section>
      </div>
      <p class="adm-note">${icon('shield-check', { size: 14 })} Staat er een naam of iets persoonlijks in? Verwijder die feedback. Na een jaar wordt alles vanzelf gewist.</p>`;
    root.querySelectorAll('[data-klaar]').forEach((b) => b.addEventListener('click', () => { klaar = b.dataset.klaar === '1'; pagina = ''; draw(); }));
    root.querySelectorAll('[data-soort]').forEach((b) => b.addEventListener('click', () => { soort = soort === b.dataset.soort ? '' : b.dataset.soort; pagina = ''; draw(); }));
    root.querySelectorAll('[data-pagina]').forEach((b) => b.addEventListener('click', () => { pagina = pagina === b.dataset.pagina ? '' : b.dataset.pagina; draw(); }));
    guard(root.querySelector('[data-act="ververs"]'), async () => { await haal(); veranderd(); });
    guard(root.querySelector('[data-act="csv"]'), async () => {
      sync.log('export');
      download(`feedback-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(lijst, [
        { label: 'soort', get: (r) => soortVan.get(r.soort).kort }, { label: 'pagina', get: (r) => paginaNaam(r.pagina) }, { label: 'feedback', get: (r) => r.tekst },
        { label: 'van', get: wie }, { label: 'apparaat', get: (r) => r.apparaat }, { label: 'klaar', get: (r) => (r.klaar ? 'ja' : 'nee') }, { label: 'tijd', get: (r) => r.createdAt },
      ]), 'text/csv');
    });
    root.querySelectorAll('.fb-item').forEach((li) => {
      const r = alles.find((x) => x.id === li.dataset.id); const weg = li.querySelector('[data-act="weg"]');
      guard(li.querySelector('[data-act="klaar"]'), async () => {
        try { await sync.setFeedbackDone(r.id, !r.klaar); } catch { toast('Opslaan lukte niet. Probeer het opnieuw.'); return; }
        r.klaar = !r.klaar; draw(); veranderd();
      });
      guard(weg, async () => {
        if (!weg.classList.contains('is-armed')) { weg.classList.add('is-armed'); weg.textContent = 'Zeker weten?'; return; }
        try { await sync.deleteFeedback(r.id); } catch { toast('Verwijderen lukte niet. Probeer het opnieuw.'); return; }
        alles = alles.filter((x) => x !== r); draw(); veranderd(); toast('Feedback verwijderd.');
      });
    });
  }

  await haal();
  addEventListener('ictassen:feedback', haal); // zelf net iets gestuurd met de knop
  return () => removeEventListener('ictassen:feedback', haal);
}
