// Mijn stijl: kies je kleuren, patroon, letters en vorm. Alles verandert meteen,
// zodat je ziet wat je kiest. Wordt per leerling op dit apparaat onthouden.

import { STIJL, getStyle, saveStyle } from '../core/style.js';
import { currentStudent } from '../core/session.js';
import { toggleTheme } from '../core/theme.js';
import { avatarSVG } from '../core/avatar.js';
import { audio } from '../core/audio.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';

const SECTIES = [
  { id: 'kleur', titel: 'Kleuren', uitleg: 'De kleur van knoppen, licht en achtergrond.' },
  { id: 'patroon', titel: 'Patroon', uitleg: 'Een rustig patroon op de achtergrond.' },
  { id: 'letters', titel: 'Letters', uitleg: 'Hoe de koppen en teksten eruitzien.' },
  { id: 'vorm', titel: 'Vorm', uitleg: 'Strakke hoeken of juist zacht en rond.' },
];

function swatch(sectie, o, actief) {
  const inner = {
    kleur: () => `<span class="sw-kleur" style="--a:${o.kleuren[0]};--b:${o.kleuren[1]};--c:${o.kleuren[2]}"></span>`,
    patroon: () => `<span class="sw-pat pat-demo" data-p="${o.id}">${o.id === 'lichtjes' ? '<i></i><i></i><i></i><i></i>' : ''}</span>`,
    letters: () => `<span class="sw-letters" style="font-family:${o.font}, system-ui, sans-serif">Aa</span>`,
    vorm: () => `<span class="sw-vorm sw-vorm--${o.id}"><i></i><i></i></span>`,
  }[sectie]();
  return `<button type="button" class="sw ${actief ? 'is-on' : ''}" role="radio" aria-checked="${actief}" data-s="${sectie}" data-v="${o.id}">
    ${inner}<span class="sw__label">${esc(o.label)}</span>${actief ? `<span class="sw__check">${icon('check', { size: 14 })}</span>` : ''}</button>`;
}

export function renderStijl(root) {
  const st = currentStudent();
  let s = getStyle(st?.id);

  const paint = () => {
    const light = document.documentElement.dataset.theme === 'light';
    root.innerHTML = `
      <header class="page-head stijl-head">
        <div>
          <span class="eyebrow">Mijn stijl</span>
          <h1>Maak het van jou</h1>
          <p>Kies wat bij je past. Alles verandert meteen. Je kunt het altijd weer aanpassen.</p>
        </div>
        <div class="stijl-preview" aria-hidden="true">
          <div class="stijl-preview__fig">${avatarSVG(st?.avatar, { size: 120 })}</div>
          <div class="stijl-preview__card">
            <b>${esc(st?.pseudonym || 'Jij')}</b>
            <span class="stijl-preview__bar"><i></i></span>
            <span class="btn btn--primary">${icon('sparkles', { size: 16 })} Zo ziet het eruit</span>
          </div>
        </div>
      </header>
      <section class="stijl-sec">
        <div class="stijl-sec__head"><h2>Licht of donker</h2></div>
        <div class="stijl-modes" role="radiogroup" aria-label="Licht of donker">
          <button type="button" class="sw sw--mode ${!light ? 'is-on' : ''}" role="radio" aria-checked="${!light}" data-mode="dark">${icon('moon', { size: 22 })}<span class="sw__label">Donker</span></button>
          <button type="button" class="sw sw--mode ${light ? 'is-on' : ''}" role="radio" aria-checked="${light}" data-mode="light">${icon('sun', { size: 22 })}<span class="sw__label">Licht</span></button>
        </div>
      </section>
      ${SECTIES.map((sec) => `
        <section class="stijl-sec">
          <div class="stijl-sec__head"><h2>${sec.titel}</h2><p>${sec.uitleg}</p></div>
          <div class="stijl-grid stijl-grid--${sec.id}" role="radiogroup" aria-label="${sec.titel}">
            ${STIJL[sec.id].map((o) => swatch(sec.id, o, s[sec.id] === o.id)).join('')}
          </div>
        </section>`).join('')}`;
  };

  root.addEventListener('click', (e) => {
    const m = e.target.closest('[data-mode]');
    if (m) {
      const light = document.documentElement.dataset.theme === 'light';
      if ((m.dataset.mode === 'light') !== light) toggleTheme();
      audio.play('click'); paint(); return;
    }
    const b = e.target.closest('.sw[data-s]');
    if (!b) return;
    s = saveStyle(st?.id, { [b.dataset.s]: b.dataset.v });
    audio.play('click');
    paint();
  });
  paint();
}
