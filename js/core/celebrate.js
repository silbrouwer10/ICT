// Beloningsmomenten: munten die naar je muntenteller vliegen en een level-up-kaart.
// Kort, duidelijk en altijd weg te klikken. Bij "minder beweging" alleen de tekst.

import { ITEMS } from './catalog.js';
import { itemPreview } from './avatar.js';
import { icon } from './icons.js';
import { esc } from './ui.js';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Laat munten vanaf een punt naar de muntenteller bovenin vliegen en tel daar op. */
export function flyCoins(amount, total, from = { x: innerWidth / 2, y: innerHeight / 2 }) {
  const chip = document.querySelector('.coin-chip');
  if (!chip || amount <= 0) return;
  const num = chip.querySelector('b');
  const setTotal = () => { if (num) num.textContent = total; chip.classList.remove('is-bump'); void chip.offsetWidth; chip.classList.add('is-bump'); };
  if (calm()) { setTotal(); return; }
  const to = chip.getBoundingClientRect();
  const n = Math.min(10, Math.max(3, Math.round(amount / 5)));
  for (let i = 0; i < n; i++) {
    const c = document.createElement('span');
    c.className = 'fly-coin';
    c.innerHTML = icon('coins', { size: 18 });
    const sx = from.x + (Math.random() - 0.5) * 80;
    const sy = from.y + (Math.random() - 0.5) * 40;
    c.style.left = `${sx}px`;
    c.style.top = `${sy}px`;
    document.body.append(c);
    const dx = to.left + to.width / 2 - sx;
    const dy = to.top + to.height / 2 - sy;
    c.animate([
      { transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 },
      { transform: `translate(calc(-50% + ${dx * 0.15}px), calc(-50% + ${dy * 0.15 - 60}px)) scale(1.15)`, opacity: 1, offset: 0.3 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.6)`, opacity: 0.9 },
    ], { duration: 820 + i * 70, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }).onfinish = () => c.remove();
  }
  setTimeout(setTotal, 820 + n * 70);
}

/** Grote kaart: "Level 4!" met de items die nu vrij zijn. Klik of Escape sluit. */
export function levelUpCard(level, avatar) {
  document.querySelector('.lvlup')?.remove();
  const nieuw = ITEMS.filter((i) => i.level === level);
  const node = document.createElement('div');
  node.className = 'lvlup';
  node.setAttribute('role', 'dialog');
  node.setAttribute('aria-modal', 'true');
  node.setAttribute('aria-label', `Level ${level} gehaald`);
  node.innerHTML = `
    <div class="lvlup__card">
      <div class="lvlup__rays" aria-hidden="true"></div>
      <p class="lvlup__kicker">Level omhoog</p>
      <div class="lvlup__num">${level}</div>
      <p class="lvlup__text">${nieuw.length ? 'Dit is nu vrij in je kluis:' : 'Lekker bezig. Op naar het volgende level.'}</p>
      ${nieuw.length ? `<div class="lvlup__items">${nieuw.map((i) => `<figure>${itemPreview(i, avatar, 72)}<figcaption>${esc(i.naam)}</figcaption></figure>`).join('')}</div>` : ''}
      <div class="lvlup__actions">
        ${nieuw.length ? `<a class="btn btn--primary" href="#/kluis">${icon('palette', { size: 18 })} Naar je kluis</a>` : ''}
        <button class="btn btn--ghost" type="button" data-close>Verder</button>
      </div>
    </div>`;
  const close = () => { node.classList.add('is-out'); setTimeout(() => node.remove(), 250); removeEventListener('keydown', onKey); removeEventListener('hashchange', close); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  node.addEventListener('click', (e) => { if (e.target === node || e.target.closest('[data-close], a')) close(); });
  addEventListener('keydown', onKey);
  addEventListener('hashchange', close);
  document.body.append(node);
  node.querySelector('[data-close]').focus({ preventScroll: true });
}
