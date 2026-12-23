// Inloggen: tik je eigen code van 3 cijfers en daarna je twee geheime plaatjes (als de docent die aan
// heeft staan). Daarna check je even of het klopt ("Ben jij NeonVos?"), zodat je niet per ongeluk als
// een ander verder speelt. Of de code bestaat, hoor je pas na de plaatjes. Zo valt er niets te raden.

import { getSync } from '../core/sync-adapter.js';
import { login, logout } from '../core/session.js';
import { icon } from '../core/icons.js';
import { avatarSVG } from '../core/avatar.js';
import { PLAATJES, plaatjeSVG, plaatjeNaam } from '../core/plaatjes.js';
import { levelInfo } from '../core/xp.js';
import { esc } from '../core/ui.js';
import { go } from '../core/router.js';

const ERRORS = {
  onjuiste_code: 'Deze code kennen we niet. Kijk nog eens goed op je kaartje.',
  plaatjes: 'Die code en plaatjes horen niet bij elkaar. Kijk op je kaartje: welk plaatje komt eerst?',
  even_wachten: 'Er zijn net te veel foute codes geprobeerd. Vraag je docent, die kan de wachttijd stoppen.',
  geblokkeerd: 'Je account staat even op pauze. Vraag je docent om hulp.',
  klas_niet_actief: 'Je klas is nu niet actief. Vraag je docent om hulp.',
  netwerk: 'Geen verbinding. Check je wifi en probeer het opnieuw.',
};

export async function renderLogin(root) {
  const sync = await getSync();
  let code = '';
  let busy = false;
  const { plaatjes: metPlaatjes } = await sync.loginConfig();

  root.innerHTML = `
    <section class="login">
      <div class="login__intro">
        <span class="eyebrow">Inloggen</span>
        <h1>Tik je <em>code</em> en go.</h1>
        <p>${metPlaatjes ? 'Je code en je twee plaatjes staan' : 'Je code heeft 3 cijfers en staat'} op je kaartje. Niemand op deze site weet wie je echt bent. <a href="#/privacy">Hoe zit dat?</a></p>
        ${sync.mode === 'local' ? `<p class="demo-note">Demo-modus: probeer code 101 tot en met 106${metPlaatjes ? ', daarna kat en raket' : ''}.</p>` : ''}
      </div>
      <div class="login__panel" aria-live="polite"></div>
    </section>`;
  const panel = root.querySelector('.login__panel');

  function showPad(fout = '') {
    code = '';
    panel.innerHTML = `
      <h2 class="step-title">${metPlaatjes ? '<span>1</span> ' : ''}Jouw code</h2>
      <div class="code-boxes" aria-hidden="true"><i></i><i></i><i></i></div>
      <label class="visually-hidden" for="code-input">Code van 3 cijfers</label>
      <input id="code-input" class="visually-hidden" inputmode="numeric" autocomplete="off" maxlength="3">
      <div class="pinpad">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" class="pin-key" data-n="${n}">${n}</button>`).join('')}
        <button type="button" class="pin-key pin-key--alt" data-act="back" aria-label="Wis laatste cijfer">${icon('x', { size: 20 })}</button>
        <button type="button" class="pin-key" data-n="0">0</button>
        <span></span>
      </div>
      <p class="form-error" role="alert">${esc(fout)}</p>`;
    const boxes = [...panel.querySelectorAll('.code-boxes i')];
    const err = panel.querySelector('.form-error');
    const input = panel.querySelector('#code-input');

    const paint = () => boxes.forEach((b, i) => { b.textContent = code[i] || ''; b.classList.toggle('on', i < code.length); });
    const press = async (n) => {
      if (busy || code.length >= 3) return;
      code += n; paint(); err.textContent = '';
      if (code.length < 3) return;
      if (metPlaatjes) { busy = true; setTimeout(() => { busy = false; showPlaatjes(); }, 220); return; }
      busy = true;
      panel.classList.add('is-busy');
      const res = await login({ code });
      panel.classList.remove('is-busy');
      busy = false;
      if (res.ok) { showConfirm(res.student); return; }
      err.textContent = ERRORS[res.error] || ERRORS.netwerk;
      const row = panel.querySelector('.code-boxes');
      row.classList.add('shake');
      setTimeout(() => { row?.classList.remove('shake'); code = ''; paint(); }, 450);
    };
    const back = () => { if (!busy) { code = code.slice(0, -1); paint(); } };
    panel.querySelectorAll('.pin-key[data-n]').forEach((b) => b.addEventListener('click', () => press(b.dataset.n)));
    panel.querySelector('[data-act="back"]').addEventListener('click', back);
    // Toetsenbord werkt ook (laptops en Chromebooks).
    panel.onkeydown = (e) => {
      if (/^\d$/.test(e.key)) { e.preventDefault(); press(e.key); }
      if (e.key === 'Backspace') { e.preventDefault(); back(); }
    };
    input.addEventListener('input', () => { const v = input.value.replace(/\D/g, ''); input.value = ''; [...v].forEach(press); });
    panel.querySelector('.pin-key').focus();
  }

  function showPlaatjes() {
    const gekozen = [];
    panel.onkeydown = null;
    panel.innerHTML = `
      <h2 class="step-title"><span>2</span> Jouw twee plaatjes</h2>
      <div class="code-boxes code-boxes--plaatjes" role="status" aria-label="Nog niets gekozen"><i></i><i></i></div>
      <div class="plaat-grid" role="group" aria-label="Kies twee plaatjes, in de goede volgorde">
        ${PLAATJES.map((p) => `<button type="button" data-p="${p.id}" aria-label="${p.naam}">${plaatjeSVG(p.id, { size: 64 })}</button>`).join('')}
      </div>
      <button type="button" class="btn btn--ghost" data-act="terug">${icon('arrow-left', { size: 18 })} Andere code</button>`;
    const rij = panel.querySelector('.code-boxes'); const vakjes = [...rij.children];
    const verf = () => {
      vakjes.forEach((v, i) => { v.innerHTML = gekozen[i] ? plaatjeSVG(gekozen[i], { size: 56 }) : ''; v.classList.toggle('on', i < gekozen.length); });
      rij.setAttribute('aria-label', gekozen.length ? `Gekozen: ${gekozen.map(plaatjeNaam).join(', dan ')}` : 'Nog niets gekozen');
    };
    panel.querySelector('.plaat-grid').addEventListener('click', async (e) => {
      const b = e.target.closest('[data-p]');
      if (!b || busy || gekozen.length >= 2) return;
      gekozen.push(b.dataset.p); verf();
      if (gekozen.length < 2) return;
      busy = true; panel.classList.add('is-busy');
      const res = await login({ code, plaatjes: gekozen.join('-') });
      panel.classList.remove('is-busy');
      if (res.ok) { busy = false; showConfirm(res.student); return; }
      rij.classList.add('shake');
      setTimeout(() => { busy = false; showPad(ERRORS[res.error === 'onjuiste_code' ? 'plaatjes' : res.error] || ERRORS.netwerk); }, 450);
    });
    panel.querySelector('[data-act="terug"]').addEventListener('click', () => { if (!busy) showPad(); });
    panel.querySelector('[data-p]').focus();
  }

  function showConfirm(student) {
    const lv = levelInfo(student.xp || 0).level;
    panel.onkeydown = null;
    panel.innerHTML = `
      <div class="confirm">
        <div class="confirm__avatar">${avatarSVG(student.avatar, { size: 168, label: `Avatar van ${esc(student.pseudonym)}` })}</div>
        <p class="eyebrow">Ben jij dit?</p>
        <h2 class="confirm__name">${esc(student.pseudonym)}</h2>
        <p class="confirm__meta">Klas ${esc(student.classCode || '')} · level ${lv}</p>
        <div class="confirm__actions">
          <button type="button" class="btn btn--primary btn--lg" data-act="ja">${icon('check', { size: 20 })} Ja, dat ben ik</button>
          <button type="button" class="btn btn--ghost" data-act="nee">Nee, andere code</button>
        </div>
      </div>`;
    panel.querySelector('[data-act="ja"]').addEventListener('click', () => go('/'), { once: true });
    panel.querySelector('[data-act="nee"]').addEventListener('click', async () => { await logout(); showPad(); }, { once: true });
    panel.querySelector('[data-act="ja"]').focus();
  }

  showPad();
}
