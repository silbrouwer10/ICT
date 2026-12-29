// Beveiliging: inloggen in twee stappen, geheime plaatjes, iedereen uitloggen, logboek en bewaartermijn.
import { icon } from '../core/icons.js';
import { esc, guard } from '../core/ui.js';
import { fmtDate } from './util.js';

export async function renderBeveiliging(root, sync, toast) {
  const [mfa, st, log, klassen] = await Promise.all([sync.mfaStatus(), sync.securityStatus(), sync.auditLog().catch(() => []), sync.listClasses()]);
  const opnieuw = () => renderBeveiliging(root, sync, toast);
  if (!st) {
    root.innerHTML = `<section class="bev-score">${icon('triangle-alert', { size: 40 })}<div><h2>De database is nog niet bijgewerkt</h2><p>Draai de nieuwste supabase/schema.sql in Supabase, onder SQL Editor. Daarna werkt dit tabblad.</p></div></section>`;
    return;
  }
  const open = [!mfa.aan && !mfa.demo && 'zet de tweede stap aan', !st.plaatjes && 'zet de geheime plaatjes aan', st.gearchiveerd > 0 && 'verwijder oude klassen als je ze niet meer nodig hebt'].filter(Boolean);
  root.innerHTML = `
    <section class="bev-score ${open.length ? '' : 'is-ok'}">${icon(open.length ? 'triangle-alert' : 'shield-check', { size: 40 })}
      <div><h2>${open.length ? 'Dit kan nog beter' : 'Alles staat goed'}</h2><p>${open.length ? `${esc(open.join(', ').replace(/^./, (c) => c.toUpperCase()))}.` : 'Je account en de leerlingen zijn goed afgeschermd.'}</p></div>
    </section>
    <div class="adm-grid2 bev-grid">
      <section class="adm-card" data-vak="mfa">
        <div class="adm-pause__head bev-kop"><h2>Inloggen in twee stappen</h2><span class="adm-pill">${mfa.aan ? 'Aan' : 'Uit'}</span></div>
        <p class="adm-muted">${mfa.aan ? 'Zonder de code uit je app komt niemand bij de gegevens, ook niet met je wachtwoord.' : 'Met alleen je wachtwoord kan iemand nu bij alle klassen. Met een code uit een app op je telefoon niet meer. Werkt met bijvoorbeeld Microsoft Authenticator, Google Authenticator of je wachtwoordmanager.'}</p>
        <div data-stap>${mfa.demo ? '<p class="adm-note">In de oefenmodus is er geen echt account.</p>' : mfa.aan ? '<button type="button" class="btn btn--ghost" data-act="mfa-uit">Uitzetten</button>' : `<button type="button" class="btn btn--primary" data-act="mfa-aan">${icon('shield-check', { size: 18 })} Aanzetten</button>`}</div>
      </section>
      <section class="adm-card">
        <h2>Inloggen van leerlingen</h2>
        <label class="switch"><input type="checkbox" data-f="plaatjes" ${st.plaatjes ? 'checked' : ''}><span></span><div><b>Twee geheime plaatjes na de code</b><small>Een code van 3 cijfers is te raden. Met de plaatjes erbij zijn er 129.600 combinaties. Zet je dit aan of om, print dan nieuwe inlogkaartjes.</small></div></label>
        <p class="adm-muted"><b>${st.foutenUur}</b> foute pogingen in het afgelopen uur. <b>${st.sessies}</b> ${st.sessies === 1 ? 'apparaat is' : 'apparaten zijn'} nu ingelogd.</p>
        <div class="adm-actions"><button type="button" class="btn" data-act="wacht">${icon('timer', { size: 18 })} Stop de wachttijd</button></div>
        <div class="adm-row"><select class="field" data-f="klas" aria-label="Welke klas"><option value="">Alle klassen</option>${klassen.filter((c) => c.status !== 'archived').map((c) => `<option value="${esc(c.id)}">${esc(c.code)}</option>`).join('')}</select>
          <button type="button" class="btn" data-act="uitloggen">${icon('log-out', { size: 18 })} Log deze leerlingen uit</button></div>
      </section>
      <section class="adm-card">
        <h2>Logboek</h2>
        <p class="adm-muted">Wat er in beheer is gedaan. Niemand kan regels wijzigen. Na een jaar verdwijnen ze vanzelf. Zie je iets wat jij niet deed? Verander dan je wachtwoord.</p>
        <ul class="bev-log">${log.map((r) => `<li><time>${esc(fmtDate(r.at))}</time><b>${esc(r.action)}</b><span>${esc(r.detail || '')}</span></li>`).join('') || '<li><span>Nog leeg.</span></li>'}</ul>
      </section>
      <section class="adm-card">
        ${mfa.demo ? '' : `<h2>Wachtwoord wijzigen</h2>
        <form class="bev-form" data-form="ww"><label>Nieuw wachtwoord<input class="field" type="password" name="a" minlength="12" autocomplete="new-password" required></label>
          <label>Nog een keer<input class="field" type="password" name="b" minlength="12" autocomplete="new-password" required></label>
          <p class="form-error" role="alert"></p><button class="btn" type="submit">${icon('key-round', { size: 18 })} Wijzig</button></form>`}
        <h2>Bewaartermijn</h2>
        <p class="adm-muted">${st.gearchiveerd ? `Er ${st.gearchiveerd === 1 ? 'staat 1 gearchiveerde klas' : `staan ${st.gearchiveerd} gearchiveerde klassen`} in de database. Heb je die niet meer nodig, verwijder ze dan onder Klassen.` : 'Er staan geen oude klassen in de database. Archiveer klassen aan het eind van het schooljaar en verwijder ze na de afgesproken termijn.'}</p>
        <a class="btn btn--ghost" href="#klassen">Naar Klassen</a>
      </section>
    </div>`;
  const $ = (s) => root.querySelector(s);

  $('[data-f="plaatjes"]').addEventListener('change', async (e) => {
    try { await sync.setPlaatjes(e.target.checked); toast(e.target.checked ? 'Plaatjes staan aan. Print nieuwe inlogkaartjes onder Klassen.' : 'Plaatjes staan uit. Alleen de code is nu genoeg.'); } catch { toast('Opslaan lukte niet.'); }
    opnieuw();
  });
  guard($('[data-act="wacht"]'), async () => { await sync.clearWaits(); toast('Iedereen kan weer inloggen.'); opnieuw(); });
  guard($('[data-act="uitloggen"]'), async () => { const n = await sync.logoutStudents($('[data-f="klas"]').value || null); toast(`${n} ${n === 1 ? 'apparaat' : 'apparaten'} uitgelogd. Leerlingen merken het binnen 30 seconden.`); opnieuw(); });

  const aan = $('[data-act="mfa-aan"]');
  if (aan) guard(aan, async () => {
    let m; try { m = await sync.mfaStart(); } catch { toast('Dat lukte niet. Log opnieuw in en probeer het nog een keer.'); return; }
    $('[data-stap]').innerHTML = `<div class="bev-qr"><img alt="QR-code voor je authenticator-app"><ol><li>Open je authenticator-app en kies voor een account toevoegen.</li><li>Scan de code. Lukt dat niet, typ dan: <code>${esc(m.geheim)}</code></li><li>Bewaar die lettercode ook in je wachtwoordmanager. Dan kom je er nog in als je telefoon kwijt is.</li></ol></div>
      <form class="bev-form"><label>De 6 cijfers uit je app<input class="field bev-code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="7" required></label><p class="form-error" role="alert"></p><button class="btn btn--primary" type="submit">${icon('check', { size: 18 })} Klaar</button></form>`;
    $('.bev-qr img').src = m.qr;
    const form = $('[data-stap] form'); form.code.focus();
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const r = await sync.mfaConfirm(m.factorId, form.code.value.replace(/\D/g, ''));
      if (r.ok) { toast('Gelukt. Vanaf nu log je in met je wachtwoord en je app.'); opnieuw(); return; }
      form.querySelector('.form-error').textContent = 'Deze code klopt niet. Wacht op de volgende in je app en probeer die.'; form.code.value = ''; form.code.focus();
    });
  });
  const uit = $('[data-act="mfa-uit"]');
  if (uit) guard(uit, async () => {
    if (uit.dataset.zeker !== '1') { uit.dataset.zeker = '1'; uit.textContent = 'Zeker weten? Klik nog een keer'; setTimeout(() => { if (uit.isConnected) { uit.dataset.zeker = ''; uit.textContent = 'Uitzetten'; } }, 4000); return; }
    try { await sync.mfaStop(); toast('De tweede stap staat uit.'); } catch { toast('Uitzetten lukte niet.'); }
    opnieuw();
  });
  $('[data-form="ww"]')?.addEventListener('submit', async (e) => {
    e.preventDefault(); const fm = e.target; const fout = fm.querySelector('.form-error');
    if (fm.a.value !== fm.b.value) { fout.textContent = 'De twee wachtwoorden zijn niet gelijk.'; return; }
    if (fm.a.value.length < 12) { fout.textContent = 'Kies minstens 12 tekens. Vier losse woorden achter elkaar werkt goed.'; return; }
    const r = await sync.changePassword(fm.a.value);
    fout.textContent = r.ok ? '' : r.error; if (r.ok) { fm.reset(); toast('Je wachtwoord is gewijzigd.'); }
  });
}
