// Inloggen in één stap: tik je eigen code van 3 cijfers. Daarna check je even of het klopt
// ("Ben jij NeonVos?"), zodat je niet per ongeluk als een ander verder speelt.

import { getSync } from '../core/sync-adapter.js';
import { login, logout } from '../core/session.js';
import { icon } from '../core/icons.js';
import { avatarSVG } from '../core/avatar.js';
import { levelInfo } from '../core/xp.js';
import { esc } from '../core/ui.js';
import { go } from '../core/router.js';

const ERRORS = {
  onjuiste_code: 'Deze code kennen we niet. Kijk nog eens goed op je kaartje.',
  even_wachten: 'Er zijn net heel veel foute codes geprobeerd. Wacht een paar minuten, of vraag je docent.',
  geblokkeerd: 'Je account staat even op pauze. Vraag je docent om hulp.',
  klas_niet_actief: 'Je klas is nu niet actief. Vraag je docent om hulp.',
  netwerk: 'Geen verbinding. Check je wifi en probeer het opnieuw.',
};

export async function renderLogin(root) {
  const sync = await getSync();
  let code = '';
  let busy = false;

  root.innerHTML = `
    <section class="login">
      <div class="login__intro">
        <span class="eyebrow">Inloggen</span>
        <h1>Tik je <em>code</em> en go.</h1>
        <p>Je code heeft 3 cijfers en staat op je kaartje. Niemand op deze site weet wie je echt bent. <a href="#/privacy">Hoe zit dat?</a></p>
        ${sync.mode === 'local' ? '<p class="demo-note">Demo-modus: probeer code 101 tot en met 106.</p>' : ''}
      </div>
      <div class="login__panel" aria-live="polite"></div>
    </section>`;
  const panel = root.querySelector('.login__panel');

  function showPad() {
    code = '';
    panel.innerHTML = `
      <h2 class="step-title">Jouw code</h2>
      <div class="code-boxes" aria-hidden="true"><i></i><i></i><i></i></div>
      <label class="visually-hidden" for="code-input">Code van 3 cijfers</label>
      <input id="code-input" class="visually-hidden" inputmode="numeric" autocomplete="off" maxlength="3">
      <div class="pinpad">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" class="pin-key" data-n="${n}">${n}</button>`).join('')}
        <button type="button" class="pin-key pin-key--alt" data-act="back" aria-label="Wis laatste cijfer">${icon('x', { size: 20 })}</button>
        <button type="button" class="pin-key" data-n="0">0</button>
        <span></span>
      </div>
      <p class="form-error" role="alert"></p>`;
    const boxes = [...panel.querySelectorAll('.code-boxes i')];
    const err = panel.querySelector('.form-error');
    const input = panel.querySelector('#code-input');

    const paint = () => boxes.forEach((b, i) => { b.textContent = code[i] || ''; b.classList.toggle('on', i < code.length); });
    const press = async (n) => {
      if (busy || code.length >= 3) return;
      code += n; paint(); err.textContent = '';
      if (code.length < 3) return;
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
    panel.querySelector('[data-act="ja"]').addEventListener('click', () => go('/hub'), { once: true });
    panel.querySelector('[data-act="nee"]').addEventListener('click', async () => { await logout(); showPad(); }, { once: true });
    panel.querySelector('[data-act="ja"]').focus();
  }

  showPad();
}
