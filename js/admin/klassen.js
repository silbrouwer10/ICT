// Klassen en schuilnamen beheren: toevoegen (ook in bulk), blokkeren, heractiveren, archiveren.
import { icon } from '../core/icons.js';
import { esc, guard, download } from '../core/ui.js';
import { genereerSchuilnamen, parseSchuilnamen } from './schuilnamen.js';
import { f, toCSV } from './util.js';
import { startKlas, onthoudKlas } from './klaskeuze.js';
import { avatarSVG } from '../core/avatar.js';
import { renderJaarovergang } from './jaarovergang.js';
import { plaatjeSVG, splits, paarNaam } from '../core/plaatjes.js';

const STATUS = { active: 'Actief', blocked: 'Geblokkeerd', archived: 'Gearchiveerd' };

export async function renderKlassen(root, sync, toast) {
  let classes = await sync.listClasses();
  let selected = await startKlas(classes.filter((c) => c.status !== 'archived'), (id) => sync.listStudents(id)) || classes[0]?.id || null;
  let showArchived = false;

  const { plaatjes: metPlaatjes } = await sync.loginConfig();

  const draw = async () => {
    classes = await sync.listClasses();
    const visible = classes.filter((c) => showArchived || c.status !== 'archived');
    if (!classes.some((c) => c.id === selected)) selected = visible[0]?.id || null;
    const cls = classes.find((c) => c.id === selected);
    const students = cls ? await sync.listStudents(cls.id) : [];
    root.innerHTML = `
      <div class="adm-split">
        <aside class="adm-card adm-classlist">
          <h2>Klassen</h2>
          <ul>${visible.map((c) => `
            <li><button type="button" class="adm-class ${c.id === selected ? 'is-on' : ''}" data-id="${esc(c.id)}">
              <b>${esc(c.code)}</b>${c.status === 'active' ? '' : `<span class="adm-status adm-status--${esc(c.status)}">${STATUS[c.status]}</span>`}</button></li>`).join('')}
          </ul>
          <label class="adm-check"><input type="checkbox" data-act="archived" ${showArchived ? 'checked' : ''}> Toon gearchiveerd</label>
          <form class="adm-newclass">
            <input class="field" name="code" placeholder="Nieuwe klas, bijv. H1C" maxlength="12" pattern="[A-Za-z0-9+]{2,12}" required>
            <button class="btn" type="submit">${icon('check', { size: 16 })} Toevoegen</button>
          </form>
        </aside>
        <section class="adm-card adm-students">
          ${cls ? `
            <div class="adm-row">
              <h2>${esc(cls.code)} <small>${students.length} schuilnamen</small></h2>
              <div class="adm-actions">
                ${students.some((s) => s.status === 'active') ? `<button class="btn" data-act="print">${icon('printer', { size: 16 })} Inlogkaartjes</button>` : ''}
                ${cls.status !== 'active' ? `<button class="btn" data-class-status="active">${icon('check', { size: 16 })} Activeren</button>` : ''}
                <details class="adm-menu"><summary class="btn">Meer</summary><div>
                ${students.some((s) => s.status === 'active') ? '<button class="btn" data-act="csv">Codes als CSV</button>' : ''}
                ${students.length ? `<button class="btn" data-act="jaar">${icon('arrow-right', { size: 16 })} Schooljaar afsluiten</button>` : ''}
                ${cls.status === 'active' ? `<button class="btn" data-class-status="blocked">${icon('lock', { size: 16 })} Hele klas blokkeren</button>` : ''}
                ${cls.status !== 'archived' ? `<button class="btn btn--ghost" data-class-status="archived">Archiveren</button>` : `<button class="btn btn--ghost" data-act="del-class">${icon('trash-2', { size: 16 })} Klas verwijderen</button>`}
                </div></details>
              </div>
            </div>
            <details class="adm-bulk" ${students.length ? '' : 'open'}>
              <summary>${icon('user-round', { size: 16 })} Schuilnamen toevoegen</summary>
              <p class="adm-muted">Plak één schuilnaam per regel, of laat ze genereren. Elke leerling krijgt automatisch een eigen code van 3 cijfers${metPlaatjes ? ' en twee geheime plaatjes' : ''}. Die staan op het inlogkaartje.</p>
              <div class="adm-row">
                <input class="field field--sm" type="number" min="1" max="40" value="26" data-field="count" aria-label="Aantal">
                <button class="btn" data-act="generate">${icon('sparkles', { size: 16 })} Genereer schuilnamen</button>
              </div>
              <textarea class="field adm-textarea" data-field="bulk" rows="8" placeholder="NeonVos&#10;PixelUil&#10;TurboLynx"></textarea>
              <p class="form-error" data-field="err"></p>
              <button class="btn btn--primary" data-act="add">${icon('check', { size: 16 })} Toevoegen aan ${esc(cls.code)}</button>
              <p class="adm-note">${icon('lock', { size: 14 })} Na toevoegen download je meteen een lijst met schuilnamen en codes. Koppel die <b>alleen lokaal</b> aan echte namen, nooit hier.</p>
            </details>
            <table class="adm-table">
              <thead><tr><th>Code</th><th>Schuilnaam</th><th>XP</th><th>Munten</th><th>Laatst actief</th><th>Status</th><th></th></tr></thead>
              <tbody>${students.map((s) => `
                <tr class="${s.status !== 'active' ? 'is-dim' : ''}">
                  <td><code class="adm-code">${esc(f(s, 'loginCode') || '—')}</code>${metPlaatjes ? `<span class="adm-plaatjes" role="img" aria-label="${esc(paarNaam(f(s, 'loginSymbols')))}" title="${esc(paarNaam(f(s, 'loginSymbols')))}">${splits(f(s, 'loginSymbols')).map((p) => plaatjeSVG(p, { size: 26 })).join('')}</span>` : ''}</td>
                  <td><span class="adm-who">${avatarSVG(s.avatar, { size: 28 })}<b>${esc(s.pseudonym)}</b></span></td>
                  <td>${f(s, 'xp') || 0}</td>
                  <td>${f(s, 'coins') || 0}</td>
                  <td>${esc(f(s, 'lastActive') || '—')}</td>
                  <td><span class="adm-status adm-status--${esc(s.status)}">${STATUS[s.status]}</span></td>
                  <td class="adm-td-actions">
                    ${s.status === 'active'
                      ? `<button class="btn btn--small" data-student="${esc(s.id)}" data-status="blocked">Blokkeren</button>`
                      : `<button class="btn btn--small" data-student="${esc(s.id)}" data-status="active">Heractiveren</button>`}
                    ${s.status === 'archived'
                      ? `<button class="btn btn--small btn--ghost" data-del="${esc(s.id)}" data-name="${esc(s.pseudonym)}">${icon('trash-2', { size: 14 })} Verwijderen</button>`
                      : `<button class="btn btn--small btn--ghost" data-newcode="${esc(s.id)}" data-name="${esc(s.pseudonym)}">${icon('rotate-ccw', { size: 14 })} Nieuwe code</button>
                    ${s.status === 'blocked' ? `<button class="btn btn--small btn--ghost" data-student="${esc(s.id)}" data-status="archived">Archiveren</button>` : ''}`}
                  </td>
                </tr>`).join('') || '<tr><td colspan="7" class="adm-muted">Nog geen schuilnamen in deze klas.</td></tr>'}
              </tbody>
            </table>` : '<p class="adm-muted">Maak eerst een klas aan.</p>'}
        </section>
      </div>`;
    wire(cls, students);
  };

  const wire = (cls, students) => {
    root.querySelectorAll('.adm-class').forEach((b) => b.addEventListener('click', () => { selected = b.dataset.id; onthoudKlas(selected); draw(); }));
    root.querySelector('[data-act="archived"]').addEventListener('change', (e) => { showArchived = e.target.checked; draw(); });
    root.querySelector('.adm-newclass').addEventListener('submit', async (e) => {
      e.preventDefault();
      const code = e.target.code.value.trim().toUpperCase();
      try {
        const c = await sync.createClass({ code, name: code, schoolYear: schoolYear() });
        selected = c.id; toast(`Klas ${code} toegevoegd.`); draw();
      } catch (err) { toast(`Kon klas niet toevoegen: ${err.message}`); }
    });
    if (!cls) return;
    root.querySelectorAll('[data-class-status]').forEach((b) => guard(b, async () => {
      const st = b.dataset.classStatus;
      if (st !== 'active' && !confirmInline(b, st === 'blocked' ? 'Zeker? Klik nog een keer om de hele klas te blokkeren.' : 'Klik nog een keer om te archiveren.')) return;
      await sync.setClassStatus(cls.id, st); toast(`${cls.code}: ${STATUS[st].toLowerCase()}.`); draw();
    }));
    root.querySelectorAll('[data-student]').forEach((b) => guard(b, async () => {
      await sync.setStudentStatus(b.dataset.student, b.dataset.status); draw();
    }));
    root.querySelectorAll('[data-del]').forEach((b) => guard(b, async () => {
      if (!confirmInline(b, 'Klik nog een keer: alles van deze schuilnaam gaat voorgoed weg.')) return;
      await sync.deleteStudent(b.dataset.del); toast(`${b.dataset.name} is verwijderd.`); draw();
    }));
    const delClass = root.querySelector('[data-act="del-class"]');
    if (delClass) guard(delClass, async () => {
      if (!confirmInline(delClass, `Klik nog een keer: ${cls.code} en alle voortgang gaan voorgoed weg.`)) return;
      await sync.deleteClass(cls.id); toast(`${cls.code} is verwijderd.`); selected = null; draw();
    });
    root.querySelectorAll('[data-newcode]').forEach((b) => guard(b, async () => {
      if (!confirmInline(b, 'Klik nog een keer: de oude code werkt dan niet meer.')) return;
      const code = await sync.resetCode(b.dataset.newcode);
      toast(`Nieuwe code voor ${b.dataset.name}: ${code}.${metPlaatjes ? ' De plaatjes zijn ook nieuw. Print het kaartje opnieuw.' : ''}`, 15000);
      draw();
    }));
    root.querySelector('[data-act="jaar"]')?.addEventListener('click', () => renderJaarovergang(root, sync, toast, { cls, classes, codesCSV, terug: (id) => { if (id) selected = id; draw(); } }));
    const active = students.filter((s) => s.status === 'active');
    root.querySelector('[data-act="print"]')?.addEventListener('click', () => { sync.log('codes'); printCards(cls, active, metPlaatjes); });
    root.querySelector('[data-act="csv"]')?.addEventListener('click', () => { sync.log('codes'); download(`codes-${cls.code}.csv`, codesCSV(cls, active), 'text/csv'); });
    const bulk = root.querySelector('[data-field="bulk"]');
    root.querySelector('[data-act="generate"]')?.addEventListener('click', () => {
      const n = Math.max(1, Math.min(40, Number(root.querySelector('[data-field="count"]').value) || 1));
      bulk.value = genereerSchuilnamen(n, students.map((s) => s.pseudonym)).map((r) => r.pseudonym).join('\n');
    });
    const addBtn = root.querySelector('[data-act="add"]');
    if (addBtn) guard(addBtn, async () => {
      const err = root.querySelector('[data-field="err"]');
      const { rows, fouten } = parseSchuilnamen(bulk.value);
      if (fouten.length) { err.textContent = fouten.slice(0, 3).join(' '); return; }
      if (!rows.length) { err.textContent = 'Er staat nog niets in het tekstvak.'; return; }
      let added;
      try { added = await sync.addStudents(cls.id, rows); } catch (e) { err.textContent = `Toevoegen lukte niet: ${e.message}`; return; }
      const n = added.length;
      if (n) download(`codes-${cls.code}-nieuw.csv`, codesCSV(cls, added), 'text/csv');
      toast(`${n} schuilnamen toegevoegd${n < rows.length ? ` (${rows.length - n} bestonden al)` : ''}.${n ? ' De lijst met codes is gedownload.' : ''}`);
      draw();
    });
  };

  await draw();
}

function codesCSV(cls, rows) {
  return toCSV(rows, [
    { label: 'klas', get: () => cls.code }, { label: 'schuilnaam', get: (r) => r.pseudonym },
    { label: 'code', get: (r) => f(r, 'loginCode') }, { label: 'plaatjes', get: (r) => paarNaam(f(r, 'loginSymbols')) }, { label: 'echte naam (alleen lokaal invullen)', get: () => '' },
  ]);
}

/** Kaartjes om uit te knippen: code groot, schuilnaam en figuur erbij. Geen echte namen. */
function printCards(cls, students, metPlaatjes) {
  document.querySelector('.print-cards')?.remove();
  const url = location.href.replace(/beheer\.html.*$/, '');
  const wrap = document.createElement('div');
  wrap.className = 'print-cards';
  wrap.innerHTML = `
    <div class="print-cards__bar">
      <p>${students.length} kaartjes voor ${esc(cls.code)}. Knip ze uit en geef elke leerling het eigen kaartje.</p>
      <button type="button" class="btn btn--primary" data-act="doprint">${icon('printer', { size: 16 })} Printen</button>
      <button type="button" class="btn btn--ghost" data-act="close">Sluiten</button>
    </div>
    <div class="print-cards__grid">${students.map((s) => `
      <article class="login-card">
        <div class="login-card__fig">${avatarSVG(s.avatar, { size: 56 })}</div>
        <div class="login-card__main">
          <span class="login-card__label">Jouw code</span>
          <b class="login-card__code">${esc(f(s, 'loginCode'))}</b>
          ${metPlaatjes ? `<span class="login-card__plaatjes">${splits(f(s, 'loginSymbols')).map((p) => plaatjeSVG(p, { size: 44 })).join('<i>dan</i>')}</span>` : ''}
          <span class="login-card__name">${esc(s.pseudonym)} · ${esc(cls.code)}</span>
        </div>
        <p class="login-card__url">Ga naar ${esc(url)} en tik je code in${metPlaatjes ? ', daarna je twee plaatjes' : ''}. Laat dit kaartje aan niemand zien.</p>
      </article>`).join('')}
    </div>`;
  document.body.append(wrap);
  document.body.classList.add('is-printing');
  const close = () => { wrap.remove(); document.body.classList.remove('is-printing'); };
  wrap.querySelector('[data-act="close"]').addEventListener('click', close);
  wrap.querySelector('[data-act="doprint"]').addEventListener('click', () => window.print());
}

function schoolYear(d = new Date()) {
  const y = d.getMonth() >= 7 ? d.getFullYear() : d.getFullYear() - 1;
  return `${y}-${y + 1}`;
}

/** Twee-klik-bevestiging zonder browserdialoog. */
function confirmInline(btn, text) {
  if (btn.dataset.armed === '1') return true;
  btn.dataset.armed = '1';
  const old = btn.innerHTML;
  btn.textContent = text;
  btn.classList.add('is-armed');
  setTimeout(() => { if (btn.isConnected) { btn.dataset.armed = ''; btn.innerHTML = old; btn.classList.remove('is-armed'); } }, 4000);
  return false;
}
