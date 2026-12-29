// Mijn stijl: kies je kleuren, patroon, letters en vorm. Alles verandert meteen,
// zodat je ziet wat je kiest. Wordt per leerling op dit apparaat onthouden.

import { STIJL, getStyle, saveStyle } from '../core/style.js';
import { currentStudent } from '../core/session.js';
import { toggleTheme } from '../core/theme.js';
import { avatarSVG } from '../core/avatar.js';
import { audio } from '../core/audio.js';
import { installeer, kanInstalleren, onInstalleren } from '../core/app-op-scherm.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';

const SECTIES = [
  { id: 'kleur', titel: 'Kleuren', uitleg: 'De kleur van knoppen, licht en achtergrond.' },
  { id: 'patroon', titel: 'Patroon', uitleg: 'Een rustig patroon op de achtergrond.' },
  { id: 'letters', titel: 'Letters', uitleg: 'Hoe de koppen en teksten eruitzien.' },
  { id: 'vorm', titel: 'Vorm', uitleg: 'Strakke hoeken of juist zacht en rond.' },
];
const PRETTIG = [
  { id: 'grootte', titel: 'Lettergrootte', uitleg: 'Maak alle tekst groter.' },
  { id: 'beweging', titel: 'Beweging', uitleg: 'Rustig zet animaties uit. In spellen beweegt alleen wat nodig is.' },
  { id: 'contrast', titel: 'Contrast', uitleg: 'Extra duidelijk maakt teksten en randen feller.' },
  { id: 'voorlezen', titel: 'Voorlezen', uitleg: 'Je krijgt bovenin een knop die de tekst voorleest. Hij werkt als je docent geluid toestaat.' },
];

function swatch(sectie, o, actief) {
  const inner = {
    kleur: () => `<span class="sw-kleur" style="--a:${o.kleuren[0]};--b:${o.kleuren[1]};--c:${o.kleuren[2]}"></span>`,
    patroon: () => `<span class="sw-pat pat-demo" data-p="${o.id}">${o.id === 'lichtjes' ? '<i></i><i></i><i></i><i></i>' : ''}</span>`,
    letters: () => `<span class="sw-letters" style="font-family:${o.font}, system-ui, sans-serif">Aa</span>`,
    vorm: () => `<span class="sw-vorm sw-vorm--${o.id}"><i></i><i></i></span>`,
    grootte: () => `<span class="sw-letters" style="font-size:${{ gewoon: 26, groot: 32, extra: 38 }[o.id]}px">Aa</span>`,
    beweging: () => icon(o.id === 'rustig' ? 'pause' : 'sparkles', { size: 26 }),
    contrast: () => icon(o.id === 'hoog' ? 'contrast' : 'eye', { size: 26 }),
    voorlezen: () => icon(o.id === 'aan' ? 'volume-2' : 'volume-x', { size: 26 }),
  }[sectie]();
  return `<button type="button" class="sw ${actief ? 'is-on' : ''}" role="radio" aria-checked="${actief}" data-s="${sectie}" data-v="${o.id}">
    ${inner}<span class="sw__label">${esc(o.label)}</span>${actief ? `<span class="sw__check">${icon('check', { size: 14 })}</span>` : ''}</button>`;
}

export function renderStijl(root) {
  const st = currentStudent();
  let s = getStyle(st?.id);

  const sectie = (sec) => `
        <section class="stijl-sec">
          <div class="stijl-sec__head"><h2>${sec.titel}</h2><p>${sec.uitleg}</p></div>
          <div class="stijl-grid stijl-grid--${sec.id}" role="radiogroup" aria-label="${sec.titel}">
            ${STIJL[sec.id].map((o) => swatch(sec.id, o, s[sec.id] === o.id)).join('')}
          </div>
        </section>`;

  const paint = () => {
    const light = document.documentElement.dataset.theme === 'light';
    root.innerHTML = `
      <header class="page-head stijl-head">
        <div>
          <h1>Maak het van jou</h1>
          <p>Alles verandert meteen.</p>
        </div>
        <div class="stijl-preview" aria-hidden="true">
          <div class="stijl-preview__fig">${avatarSVG(st?.avatar, { size: 120 })}</div>
          <div class="stijl-preview__card">
            <b>${esc(st?.pseudonym || 'Jij')}</b>
            <span class="stijl-preview__bar"><i></i></span>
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
      ${SECTIES.map(sectie).join('')}
      <h2 class="stijl-kop">Prettig lezen en kijken</h2>
      ${PRETTIG.map(sectie).join('')}
      ${kanInstalleren() ? `
        <section class="stijl-sec">
          <div class="stijl-sec__head"><h2>Als app</h2><p>Zet ICTassen op het startscherm van dit apparaat.</p></div>
          <button type="button" class="btn btn--primary" data-act="app">${icon('download', { size: 18 })} Zet op mijn startscherm</button>
        </section>` : ''}`;
  };

  const weg = new AbortController();
  root.addEventListener('click', (e) => {
    const m = e.target.closest('[data-mode]');
    if (m) {
      const light = document.documentElement.dataset.theme === 'light';
      if ((m.dataset.mode === 'light') !== light) toggleTheme();
      audio.play('click'); paint(); return;
    }
    if (e.target.closest('[data-act=app]')) { installeer(); return; }
    const b = e.target.closest('.sw[data-s]');
    if (!b) return;
    s = saveStyle(st?.id, { [b.dataset.s]: b.dataset.v });
    audio.play('click');
    paint();
    dispatchEvent(new Event('ictassen:stijl'));
  }, { signal: weg.signal });
  paint();
  const stop = onInstalleren(paint);
  return () => { weg.abort(); stop(); };
}
