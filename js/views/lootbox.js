// Lootbox: open een kist voor 100 munten en krijg een figuur, skin, extra of achtergrond.
// Munten verdien je alleen door te spelen (1 munt per XP) en met exit-tickets (25 per les).
// Je kunt munten niet kopen of inwisselen. De kansen staan open op het scherm, en de server trekt.

import { ZELDZAAMHEID, LOOTBOX_PRIJS, ITEMS, itemById } from '../core/catalog.js';
import { itemPreview, avatarSVG, normalizeAvatar } from '../core/avatar.js';
import { getSync } from '../core/sync-adapter.js';
import { currentStudent, refresh } from '../core/session.js';
import { settleBadges } from '../core/rewards.js';
import { levelInfo } from '../core/xp.js';
import { feedback } from '../core/feedback.js';
import { audio } from '../core/audio.js';
import { icon } from '../core/icons.js';
import { esc, guard, wait } from '../core/ui.js';

const SLOT_LABEL = { figuur: 'Figuur', skin: 'Skin', extra: 'Extra', achtergrond: 'Achtergrond' };

const crateSVG = () => `
  <svg class="crate" viewBox="0 0 200 180" aria-hidden="true">
    <defs>
      <linearGradient id="crate-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7c5cff"/><stop offset="1" stop-color="#3a22a8"/></linearGradient>
      <linearGradient id="crate-l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9d85ff"/><stop offset="1" stop-color="#5b3fe0"/></linearGradient>
    </defs>
    <ellipse cx="100" cy="168" rx="70" ry="8" fill="#000" opacity=".3"/>
    <g class="crate__body">
      <rect x="34" y="80" width="132" height="84" rx="12" fill="url(#crate-b)"/>
      <rect x="92" y="80" width="16" height="84" fill="#c6f432"/>
      <path d="M34 104h132" stroke="#000" opacity=".2" stroke-width="3"/>
      <circle cx="100" cy="118" r="11" fill="#16182e"/><path d="M96 118h8M100 114v8" stroke="#c6f432" stroke-width="3" stroke-linecap="round"/>
    </g>
    <g class="crate__lid">
      <rect x="26" y="56" width="148" height="30" rx="10" fill="url(#crate-l)"/>
      <rect x="92" y="56" width="16" height="30" fill="#d9ff5c"/>
      <path d="M100 56c-14-22-38-18-30-4 5 8 30 4 30 4zm0 0c14-22 38-18 30-4-5 8-30 4-30 4z" fill="#c6f432"/>
    </g>
  </svg>`;

export function renderLootbox(root) {
  let student = currentStudent();

  root.innerHTML = `
    <a class="back-link" href="#/avatar">${icon('arrow-right', { size: 16 })} Naar je kluis</a>
    <section class="lootbox">
      <div class="lootbox__stage">
        <div class="lootbox__rays" aria-hidden="true"></div>
        <div class="lootbox__crate">${crateSVG()}</div>
        <div class="lootbox__reveal" aria-live="polite" hidden></div>
        <div class="lootbox__bar">
          <p class="coins-pill">${icon('coins', { size: 18 })} <b data-coins>${student.coins || 0}</b> munten</p>
          <button type="button" class="btn btn--primary btn--lg" data-act="open">${icon('gift', { size: 20 })} Open voor ${LOOTBOX_PRIJS} munten</button>
          <p class="lootbox__need"></p>
        </div>
      </div>
      <aside class="lootbox__info">
        <h2>Wat zit erin?</h2>
        <p>Een figuur, skin, extra of achtergrond die je nog niet hebt. Zolang er nog iets te winnen is, krijg je nooit iets dubbel.</p>
        <table class="odds">
          <thead><tr><th>Zeldzaamheid</th><th>Kans</th><th>Items</th></tr></thead>
          <tbody>${Object.entries(ZELDZAAMHEID).map(([k, r]) => `
            <tr style="--rar:${r.kleur}"><td><span class="rar-dot"></span>${r.label}</td><td>${r.kans}%</td>
            <td>${ITEMS.filter((i) => i.box && i.zeldzaamheid === k).length}</td></tr>`).join('')}
          </tbody>
        </table>
        <h3>Munten verdienen</h3>
        <ul class="lootbox__earn">
          <li>${icon('zap', { size: 16 })} Elke XP uit een missie is ook 1 munt.</li>
          <li>${icon('clipboard-check', { size: 16 })} Exit-ticket ingevuld: 25 munten per les.</li>
          <li>${icon('shield-check', { size: 16 })} Munten zijn niet te kopen. Je verdient ze alleen door te spelen.</li>
        </ul>
      </aside>
    </section>`;

  const stage = root.querySelector('.lootbox__stage');
  const crate = root.querySelector('.lootbox__crate');
  const reveal = root.querySelector('.lootbox__reveal');
  const openBtn = root.querySelector('[data-act="open"]');
  const need = root.querySelector('.lootbox__need');

  const paintCoins = () => {
    const c = student.coins || 0;
    root.querySelector('[data-coins]').textContent = c;
    const short = LOOTBOX_PRIJS - c;
    openBtn.setAttribute('aria-disabled', String(short > 0));
    need.textContent = short > 0 ? `Nog ${short} munten nodig. Speel een missie of vul je exit-ticket in.` : '';
  };

  guard(openBtn, async () => {
    if (openBtn.getAttribute('aria-disabled') === 'true') {
      feedback.hint(`Je hebt ${LOOTBOX_PRIJS} munten nodig. Elke XP uit een missie is 1 munt.`);
      return;
    }
    const sync = await getSync();
    reveal.hidden = true;
    stage.style.removeProperty('--rar');
    stage.classList.remove('is-open', 'rar-gewoon', 'rar-zeldzaam', 'rar-episch', 'rar-legendarisch');
    crate.hidden = false;
    stage.classList.add('is-shaking');
    let res;
    try {
      [res] = await Promise.all([sync.openLootbox(), wait(1100)]);
    } catch {
      stage.classList.remove('is-shaking');
      feedback.coach('De kist ging niet open. Check je wifi en probeer het opnieuw.', { type: 'fout' });
      return;
    }
    stage.classList.remove('is-shaking');
    if (res?.error) {
      student = (await refresh()) || student; paintCoins();
      feedback.hint('Je hebt net niet genoeg munten. Speel nog een missie.');
      return;
    }
    student = (await refresh()) || student;
    paintCoins();

    if (res.duplicate) {
      reveal.innerHTML = `<p class="eyebrow">Alles verzameld</p><h2>Je hebt echt alles al.</h2><p>Je krijgt ${res.refund} munten terug. Knap gedaan.</p>`;
      reveal.hidden = false;
      return;
    }
    const it = itemById.get(res.item);
    const r = ZELDZAAMHEID[it.zeldzaamheid];
    stage.style.setProperty('--rar', r.kleur);
    stage.classList.add('is-open', `rar-${it.zeldzaamheid}`);
    audio.play(it.zeldzaamheid === 'gewoon' ? 'goed' : 'levelup');
    await wait(350);
    crate.hidden = true;
    reveal.innerHTML = `
      <span class="rar-label">${r.label}</span>
      <div class="lootbox__item">${itemPreview(it, normalizeAvatar(student.avatar), 180)}</div>
      <h2>${esc(it.naam)}</h2>
      <p class="lootbox__slot">${SLOT_LABEL[it.slot]}</p>
      <div class="lootbox__actions">
        <button type="button" class="btn btn--primary" data-act="wear">${icon('sparkles', { size: 18 })} Meteen gebruiken</button>
        <a class="btn" href="#/avatar">${icon('palette', { size: 18 })} Naar je kluis</a>
      </div>`;
    reveal.hidden = false;
    feedback.burst(reveal, { count: it.zeldzaamheid === 'legendarisch' ? 64 : 32 });
    guard(reveal.querySelector('[data-act="wear"]'), async (e, btn) => {
      const owner = { level: levelInfo(student.xp).level, inventory: student.inventory || [] };
      const next = { ...normalizeAvatar(student.avatar, owner), [it.slot]: it.id };
      try { await sync.saveAvatar(next); } catch { feedback.coach('Opslaan lukte niet. Probeer het in je kluis.', { type: 'fout' }); return; }
      const before = student;
      student = (await refresh()) || student;
      await settleBadges(before, { avatarChanged: true });
      btn.outerHTML = `<span class="lootbox__worn">${avatarSVG(student.avatar, { size: 44 })} Staat je goed</span>`;
    });
  });

  paintCoins();
}
