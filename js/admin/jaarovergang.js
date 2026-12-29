// Nieuw schooljaar: per leerling kiezen of die doorgaat naar een andere klas, blijft staan of van het platform gaat.
import { icon } from '../core/icons.js';
import { esc, guard, download } from '../core/ui.js';
import { avatarSVG } from '../core/avatar.js';
import { levelInfo } from '../core/xp.js';

/** opties: { cls, classes, codesCSV, terug(klasId?) } */
export async function renderJaarovergang(root, sync, toast, { cls, classes, codesCSV, terug }) {
  const leerlingen = (await sync.listStudents(cls.id)).sort((a, b) => a.pseudonym.localeCompare(b.pseudonym));
  const jaar = cls.school_year || cls.schoolYear || ''; const [a, b] = jaar.split('-').map(Number); const nieuwJaar = a ? `${a + 1}-${b + 1}` : '';
  const doelen = classes.filter((c) => c.status === 'active' && c.id !== cls.id); const keuze = new Map(leerlingen.map((s) => [s.id, 'blijf'])); let zeker = false; let klok = null;
  root.innerHTML = `<section class="adm-card jo"><div class="adm-row"><h2>Schooljaar afsluiten: ${esc(cls.code)} <small>${leerlingen.length} schuilnamen</small></h2><button type="button" class="btn" data-act="terug">Terug</button></div>
    <p class="adm-muted">Kies voor de hele klas en pas daarna losse leerlingen aan. Wie doorgaat, houdt schuilnaam, XP, badges, spullen en gespeelde spellen. Er verandert pas iets als je onderaan op Uitvoeren klikt.</p>
    <div class="adm-row"><label class="jo-label">Nieuwe klas maken<span class="adm-row"><input class="field" data-f="nieuw" placeholder="Bijv. H2A" maxlength="12"><button type="button" class="btn" data-act="maak">Toevoegen</button></span></label></div>
    <div class="adm-row jo-alles"><b>Hele klas:</b><select class="field" data-f="alles" aria-label="Keuze voor de hele klas"></select></div>
    <table class="adm-table"><thead><tr><th>Schuilnaam</th><th>Level</th><th>Laatst actief</th><th>Wat gebeurt er?</th></tr></thead><tbody>${leerlingen.map((s) => `<tr><td><span class="adm-who">${avatarSVG(s.avatar, { size: 28 })}<b>${esc(s.pseudonym)}</b></span></td><td>${levelInfo(s.xp || 0).level}</td><td>${esc(s.last_active || s.lastActive || 'nooit')}</td><td><select class="field" data-s="${esc(s.id)}" aria-label="Keuze voor ${esc(s.pseudonym)}"></select></td></tr>`).join('')}</tbody></table>
    <h3>Voor wie doorgaat</h3>
    ${[['codes', 'Nieuwe code en plaatjes geven', 'Aanrader. Oude kaartjes werken dan niet meer. Je downloadt meteen de nieuwe lijst.', true], ['tickets', 'Exit-tickets van dit jaar wissen', 'Aanrader. Die teksten heb je volgend jaar niet meer nodig.', true], ['lessen', 'Lessen opnieuw laten beginnen', 'Alleen als je volgend jaar dezelfde lessen gebruikt.', false]].map(([k, t, u, aan]) => `<label class="switch"><input type="checkbox" data-o="${k}" ${aan ? 'checked' : ''}><span></span><div><b>${t}</b><small>${u}</small></div></label>`).join('')}
    ${nieuwJaar ? `<label class="switch"><input type="checkbox" data-o="jaar" checked><span></span><div><b>${esc(cls.code)} klaarzetten voor ${nieuwJaar}</b><small>De klas blijft bestaan voor je nieuwe leerlingen. Alleen als er niemand achterblijft.</small></div></label>` : ''}
    <div class="jo-slot"><p data-som role="status"></p><button type="button" class="btn btn--primary btn--lg" data-act="doe">Uitvoeren</button></div></section>`;
  const $ = (s) => root.querySelector(s); const opties = () => `<option value="blijf">Blijft in ${esc(cls.code)}</option>${doelen.map((c) => `<option value="${esc(c.id)}">Naar ${esc(c.code)}</option>`).join('')}<option value="weg">Van het platform verwijderen</option>`;
  const verf = () => {
    root.querySelectorAll('[data-s]').forEach((x) => { x.innerHTML = opties(); x.value = keuze.get(x.dataset.s); x.classList.toggle('is-weg', x.value === 'weg'); }); const al = $('[data-f=alles]'); al.innerHTML = `<option value="">Kies voor iedereen</option>${opties()}`; som();
  };
  const groepen = () => { const m = new Map(); keuze.forEach((k, id) => { if (k !== 'blijf') m.set(k, [...(m.get(k) || []), id]); }); return m; };
  const som = () => {
    clearTimeout(klok); zeker = false; const g = groepen(); const delen = [...g].filter(([k]) => k !== 'weg').map(([k, ids]) => `${ids.length} naar ${doelen.find((c) => c.id === k).code}`); if (g.get('weg')) delen.push(`${g.get('weg').length} voorgoed verwijderen`); const blijft = [...keuze.values()].filter((k) => k === 'blijf').length;
    $('[data-som]').textContent = delen.length ? `${delen.join(', ')}${blijft ? `, ${blijft} ${blijft === 1 ? 'blijft' : 'blijven'} staan` : ''}.` : 'Er verandert nog niets.'; $('[data-act=doe]').disabled = !delen.length; $('[data-act=doe]').textContent = 'Uitvoeren'; $('[data-act=doe]').classList.remove('is-armed');
  };
  $('[data-act=terug]').addEventListener('click', () => terug());
  $('tbody').addEventListener('change', (e) => { if (!e.target.dataset.s) return; keuze.set(e.target.dataset.s, e.target.value); e.target.classList.toggle('is-weg', e.target.value === 'weg'); som(); });
  $('[data-f=alles]').addEventListener('change', (e) => { if (!e.target.value) return; keuze.forEach((_, id) => keuze.set(id, e.target.value)); verf(); });
  guard($('[data-act=maak]'), async () => {
    const code = $('[data-f=nieuw]').value.trim().toUpperCase(); if (!/^[A-Z0-9+]{2,12}$/.test(code)) { toast('Gebruik 2 tot 12 letters of cijfers, bijvoorbeeld H2A.'); return; }
    try { const c = await sync.createClass({ code, name: code, schoolYear: nieuwJaar || undefined }); doelen.push(c); $('[data-f=nieuw]').value = ''; verf(); toast(`Klas ${code} is klaar. Kies hem hieronder.`); } catch { toast(`Klas ${code} bestaat al of kon niet worden gemaakt.`); }
  });
  guard($('[data-act=doe]'), async () => {
    const g = groepen(); const wis = g.get('weg') || []; const knop = $('[data-act=doe]');
    if (!zeker) { zeker = true; knop.textContent = wis.length ? `Zeker weten? ${wis.length} verwijderen kan niet ongedaan worden gemaakt` : 'Klik nog een keer om te bevestigen'; knop.classList.add('is-armed'); klok = setTimeout(som, 8000); return; }
    clearTimeout(klok); zeker = false; const o = (k) => Boolean($(`[data-o=${k}]`)?.checked); let naar = null;
    try {
      for (const [k, ids] of g) {
        if (k === 'weg') continue; const c = doelen.find((x) => x.id === k); const uit = await sync.moveStudents({ ids, classId: k, nieuweCodes: o('codes'), wisTickets: o('tickets'), wisLessen: o('lessen') }); naar = k; ids.forEach((id) => keuze.delete(id));
        if (o('codes') && uit.length) { sync.log('codes'); download(`codes-${c.code}-nieuw.csv`, codesCSV(c, uit), 'text/csv'); }
      }
      if (wis.length) { await sync.deleteStudents(wis); wis.forEach((id) => keuze.delete(id)); }
      if (o('jaar') && !keuze.size) await sync.updateClass(cls.id, { schoolYear: nieuwJaar });
      toast(`Klaar. ${naar && o('codes') ? 'De nieuwe codes staan bij je downloads.' : ''}`, 8000); terug(naar || cls.id);
    } catch (e) { toast(e.oud ? 'Dit werkt zodra de database is bijgewerkt met de nieuwste supabase/schema.sql.' : `Niet alles is gelukt: ${e.message}. Kijk bij Klassen wat er al is gebeurd.`, 12000); if (!e.oud) terug(); }
  });
  verf();
}
