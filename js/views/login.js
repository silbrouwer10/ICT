// Pseudoniem-login in drie stappen: klas -> schuilnaam -> 3-cijferige code.
// Grote knoppen, geen typen behalve de code, en duidelijke coachende foutmeldingen.

import { getSync } from '../core/sync-adapter.js';
import { login } from '../core/session.js';
import { store } from '../core/store.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';
import { go } from '../core/router.js';

const ERRORS = {
  onjuiste_code: 'Die code klopt niet. Kijk goed of je de goede schuilnaam hebt gekozen.',
  even_wachten: 'Vijf keer een verkeerde code. Wacht twee minuten en probeer het dan opnieuw, of vraag je docent.',
  geblokkeerd: 'Deze schuilnaam staat op pauze. Vraag je docent om hulp.',
  klas_niet_actief: 'Deze klas is nu niet actief. Vraag je docent om hulp.',
  onbekend: 'Deze schuilnaam bestaat niet in deze klas.',
  netwerk: 'Geen verbinding. Check je wifi en probeer het opnieuw.',
};

export async function renderLogin(root) {
  const sync = await getSync();
  const state = { classCode: store.get('last-class'), pseudonym: null, pin: '' };

  root.innerHTML = `
    <section class="login">
      <div class="login__intro">
        <span class="eyebrow">Inloggen</span>
        <h1>Hoi. Wie ben jij <em>vandaag?</em></h1>
        <p>Je logt in met je schuilnaam. Niemand op deze site weet wie je echt bent. <a href="#/privacy">Hoe zit dat?</a></p>
        ${sync.mode === 'local' ? '<p class="demo-note">Demo-modus: kies klas H1A en gebruik code 123.</p>' : ''}
      </div>
      <div class="login__panel" aria-live="polite"></div>
    </section>`;
  const panel = root.querySelector('.login__panel');

  const steps = { klas: stepClass, naam: stepName, code: stepPin };
  let current = state.classCode ? 'naam' : 'klas';

  function show(step) { current = step; steps[step](); panel.querySelector('button, input')?.focus(); }

  async function stepClass() {
    panel.innerHTML = `<h2 class="step-title"><span>1</span> Kies je klas</h2><div class="pick-grid pick-grid--wide"><div class="skeleton"></div></div>`;
    let classes = [];
    try { classes = await sync.publicClasses(); } catch { panel.querySelector('.pick-grid').innerHTML = `<p class="form-error">${ERRORS.netwerk}</p>`; return; }
    if (current !== 'klas') return;
    panel.querySelector('.pick-grid').innerHTML = classes.map((c) =>
      `<button type="button" class="pick" data-v="${esc(c)}">${esc(c)}</button>`).join('') || '<p>Er zijn nog geen klassen.</p>';
    panel.querySelectorAll('.pick').forEach((b) => b.addEventListener('click', () => {
      state.classCode = b.dataset.v; show('naam');
    }));
  }

  async function stepName() {
    panel.innerHTML = `
      <h2 class="step-title"><span>2</span> Kies je schuilnaam <small>klas ${esc(state.classCode)}</small></h2>
      <div class="pick-grid"><div class="skeleton"></div></div>
      <button type="button" class="btn btn--ghost back">${icon('arrow-right', { size: 16 })} Andere klas</button>`;
    panel.querySelector('.back').addEventListener('click', () => { state.classCode = null; store.remove('last-class'); show('klas'); });
    let names = [];
    try { names = await sync.roster(state.classCode); } catch { /* lege lijst */ }
    if (current !== 'naam') return;
    const grid = panel.querySelector('.pick-grid');
    if (!names.length) { grid.innerHTML = `<p class="form-error">${ERRORS.klas_niet_actief}</p>`; return; }
    grid.innerHTML = names.map((n) => `<button type="button" class="pick" data-v="${esc(n)}">${esc(n)}</button>`).join('');
    grid.querySelectorAll('.pick').forEach((b) => b.addEventListener('click', () => { state.pseudonym = b.dataset.v; state.pin = ''; show('code'); }));
  }

  function stepPin() {
    panel.innerHTML = `
      <h2 class="step-title"><span>3</span> Jouw code <small>${esc(state.pseudonym)}</small></h2>
      <div class="pin-dots" aria-hidden="true"><i></i><i></i><i></i></div>
      <label class="visually-hidden" for="pin-input">Code van 3 cijfers</label>
      <input id="pin-input" class="visually-hidden" inputmode="numeric" autocomplete="off" maxlength="3">
      <div class="pinpad">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" class="pin-key" data-n="${n}">${n}</button>`).join('')}
        <button type="button" class="pin-key pin-key--alt" data-act="back" aria-label="Wis laatste cijfer">${icon('x', { size: 20 })}</button>
        <button type="button" class="pin-key" data-n="0">0</button>
        <span></span>
      </div>
      <p class="form-error" role="alert"></p>
      <button type="button" class="btn btn--ghost back">Andere schuilnaam</button>`;
    const dots = [...panel.querySelectorAll('.pin-dots i')];
    const err = panel.querySelector('.form-error');
    const input = panel.querySelector('#pin-input');
    let busy = false;

    const paint = () => dots.forEach((d, i) => d.classList.toggle('on', i < state.pin.length));
    const press = async (n) => {
      if (busy || state.pin.length >= 3) return;
      state.pin += n; paint(); err.textContent = '';
      if (state.pin.length === 3) {
        busy = true;
        panel.classList.add('is-busy');
        const res = await login({ classCode: state.classCode, pseudonym: state.pseudonym, pin: state.pin });
        panel.classList.remove('is-busy');
        busy = false;
        if (res.ok) { go('/hub'); return; }
        err.textContent = ERRORS[res.error] || ERRORS.netwerk;
        panel.querySelector('.pin-dots').classList.add('shake');
        setTimeout(() => panel.querySelector('.pin-dots')?.classList.remove('shake'), 500);
        state.pin = ''; paint();
      }
    };
    panel.querySelectorAll('.pin-key[data-n]').forEach((b) => b.addEventListener('click', () => press(b.dataset.n)));
    panel.querySelector('[data-act="back"]').addEventListener('click', () => { state.pin = state.pin.slice(0, -1); paint(); });
    panel.querySelector('.back').addEventListener('click', () => show('naam'));
    // Toetsenbord werkt ook (laptops).
    panel.addEventListener('keydown', (e) => {
      if (/^\d$/.test(e.key)) { e.preventDefault(); press(e.key); }
      if (e.key === 'Backspace') { state.pin = state.pin.slice(0, -1); paint(); }
    });
    input.addEventListener('input', () => { const v = input.value.replace(/\D/g, ''); input.value = ''; [...v].forEach(press); });
  }

  show(current);
}
