// De Kluis: kies je figuur, skin, extra en achtergrond. Items komen vrij met levels of uit lootboxes.
// Geen mensen, geen huidskleur: alleen figuren en skins, voor iedereen even vet.

import { avatarSVG, itemPreview, normalizeAvatar } from '../core/avatar.js';
import { SLOTS, ITEMS, ZELDZAAMHEID, isUnlocked, unlockHint, itemById } from '../core/catalog.js';
import { getSync } from '../core/sync-adapter.js';
import { currentStudent } from '../core/session.js';
import { settleBadges } from '../core/rewards.js';
import { levelInfo } from '../core/xp.js';
import { feedback } from '../core/feedback.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/ui.js';

export function renderKluis(root) {
  const student = currentStudent();
  const owner = { level: levelInfo(student.xp).level, inventory: student.inventory || [] };
  const saved = normalizeAvatar(student.avatar, owner);
  let draft = { ...saved };
  let tab = 'figuur';

  root.innerHTML = `
    <section class="studio">
      <div class="studio__preview">
        <div class="studio__avatar"></div>
        <p class="studio__name">${esc(student.pseudonym)} · level ${owner.level}</p>
        <div class="studio__actions">
          <a class="btn btn--primary" href="#/lootbox">${icon('gift', { size: 18 })} Lootbox</a>
          <a class="btn" href="#/stijl">${icon('palette', { size: 18 })} Mijn stijl</a>
        </div>
      </div>
      <div class="studio__editor">
        <div class="kluis__head">
          <h1 class="section-title">Mijn figuur</h1>
          <p class="kluis__count"></p>
        </div>
        <div class="tabs" role="tablist">
          ${SLOTS.map((sl) => `<button type="button" role="tab" class="tab" data-tab="${sl.id}">${sl.label} <small></small></button>`).join('')}
        </div>
        <div class="swatches swatches--items" role="tabpanel"></div>
      </div>
    </section>`;

  const preview = root.querySelector('.studio__avatar');
  const swatches = root.querySelector('.swatches');
  const total = ITEMS.length;
  const owned = ITEMS.filter((i) => isUnlocked(i, owner)).length;
  root.querySelector('.kluis__count').textContent = `${owned} van ${total} items verzameld`;
  root.querySelectorAll('.tab').forEach((t) => {
    const all = ITEMS.filter((i) => i.slot === t.dataset.tab);
    t.querySelector('small').textContent = `${all.filter((i) => isUnlocked(i, owner)).length}/${all.length}`;
  });

  const paint = () => {
    preview.innerHTML = avatarSVG(draft, { size: 240, label: `Avatar van ${student.pseudonym}` });
    root.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === tab)));
    swatches.innerHTML = ITEMS.filter((i) => i.slot === tab).map((it) => {
      const open = isUnlocked(it, owner);
      const r = ZELDZAAMHEID[it.zeldzaamheid];
      return `<button type="button" class="item-card" data-id="${it.id}" style="--rar:${r.kleur}"
          aria-pressed="${draft[tab] === it.id}" ${open ? '' : 'aria-disabled="true"'}
          aria-label="${esc(it.naam)}, ${r.label}${open ? '' : `, ${esc(unlockHint(it))}`}">
        <span class="item-card__img">${itemPreview(it, draft, 84)}${open ? '' : `<span class="swatch__lock">${icon('lock', { size: 18 })}</span>`}</span>
        <span class="item-card__name">${esc(it.naam)}</span>
        <span class="item-card__rar">${open ? r.label : esc(unlockHint(it))}</span>
      </button>`;
    }).join('');
  };

  root.querySelector('.tabs').addEventListener('click', (e) => {
    const t = e.target.closest('.tab'); if (!t) return;
    tab = t.dataset.tab; paint();
  });
  swatches.addEventListener('click', (e) => {
    const s = e.target.closest('.item-card'); if (!s) return;
    const it = itemById.get(s.dataset.id);
    if (s.getAttribute('aria-disabled') === 'true') {
      feedback.hint(it.level
        ? `${it.naam} komt vrij op level ${it.level}. Speel spellen om XP te verdienen.`
        : `${it.naam} zit in de lootbox. Munten verdien je met spellen en exit-tickets.`);
      return;
    }
    if (draft[tab] === it.id) return;
    draft = { ...draft, [tab]: it.id }; paint(); queueSave();
    preview.classList.remove('pop'); void preview.offsetWidth; preview.classList.add('pop');
  });
  // Wat je kiest is meteen van jou: geen opslaan-knop. We wachten heel even, zodat snel
  // doorklikken niet elke tussenstap naar de server stuurt.
  let timer = 0; let last = JSON.stringify(saved);
  const save = async () => {
    clearTimeout(timer); timer = 0;
    const now = JSON.stringify(draft);
    if (now === last) return;
    const prev = last; last = now;
    try {
      const sync = await getSync();
      await sync.saveAvatar(draft);
      await settleBadges(currentStudent(), { avatarChanged: true });
    } catch {
      last = prev;
      feedback.coach('Opslaan lukte niet. Check je wifi en kies het nog een keer.', { type: 'fout' });
    }
  };
  const queueSave = () => { clearTimeout(timer); timer = setTimeout(save, 700); };
  paint();
  return () => (timer ? save() : undefined);
}
