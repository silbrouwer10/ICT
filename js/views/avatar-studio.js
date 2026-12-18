// Avatar Studio: stel je vector-avatar samen. Onderdelen komen vrij naarmate je level stijgt.
import { AVATAR_PARTS, avatarSVG, normalizeAvatar, randomAvatar } from '../core/avatar.js';
import { getSync } from '../core/sync-adapter.js';
import { currentStudent } from '../core/session.js';
import { settleBadges } from '../core/rewards.js';
import { levelInfo } from '../core/xp.js';
import { feedback } from '../core/feedback.js';
import { icon } from '../core/icons.js';
import { esc, guard } from '../core/ui.js';
import { go } from '../core/router.js';

export function renderAvatarStudio(root) {
  const student = currentStudent();
  const level = levelInfo(student.xp).level;
  let draft = normalizeAvatar(student.avatar);
  let tab = 'bg';

  root.innerHTML = `
    <a class="back-link" href="#/hub">${icon('house', { size: 16 })} Terug naar de hub</a>
    <section class="studio">
      <div class="studio__preview">
        <div class="studio__avatar"></div>
        <p class="studio__name">${esc(student.pseudonym)} · level ${level}</p>
        <div class="studio__actions">
          <button type="button" class="btn" data-act="random">${icon('sparkles', { size: 18 })} Verras me</button>
          <button type="button" class="btn btn--primary" data-act="save">${icon('check', { size: 18 })} Opslaan</button>
        </div>
      </div>
      <div class="studio__editor">
        <div class="tabs" role="tablist">
          ${Object.entries(AVATAR_PARTS).map(([k, p]) => `<button type="button" role="tab" class="tab" data-tab="${k}">${p.label}</button>`).join('')}
        </div>
        <div class="swatches" role="tabpanel"></div>
      </div>
    </section>`;

  const preview = root.querySelector('.studio__avatar');
  const swatches = root.querySelector('.swatches');

  const paint = () => {
    preview.innerHTML = avatarSVG(draft, { size: 240, label: `Avatar van ${student.pseudonym}` });
    root.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === tab)));
    swatches.innerHTML = AVATAR_PARTS[tab].options.map((o) => {
      const locked = o.level > level;
      const sample = avatarSVG({ ...draft, [tab]: o.id }, { size: 72 });
      return `<button type="button" class="swatch" data-id="${o.id}" aria-pressed="${draft[tab] === o.id}" ${locked ? 'aria-disabled="true"' : ''}
        aria-label="${esc(o.id)}${locked ? `, vrij vanaf level ${o.level}` : ''}">
        ${sample}${locked ? `<span class="swatch__lock">${icon('lock', { size: 16 })}<small>Lv ${o.level}</small></span>` : ''}
      </button>`;
    }).join('');
  };

  root.querySelector('.tabs').addEventListener('click', (e) => {
    const t = e.target.closest('.tab'); if (!t) return;
    tab = t.dataset.tab; paint();
  });
  swatches.addEventListener('click', (e) => {
    const s = e.target.closest('.swatch'); if (!s) return;
    if (s.getAttribute('aria-disabled') === 'true') {
      const o = AVATAR_PARTS[tab].options.find((x) => x.id === s.dataset.id);
      feedback.hint(`Dit komt vrij op level ${o.level}. Speel missies om XP te verdienen.`);
      return;
    }
    draft = { ...draft, [tab]: s.dataset.id }; paint();
  });
  root.querySelector('[data-act="random"]').addEventListener('click', () => { draft = randomAvatar(level); paint(); });
  guard(root.querySelector('[data-act="save"]'), async (e, btn) => {
    const sync = await getSync();
    await sync.saveAvatar(draft);
    feedback.burst(btn);
    feedback.coach('Opgeslagen. Zo zie je eruit in de hub.', { type: 'goed' });
    await settleBadges(student, { avatarChanged: true });
    go('/hub');
  });
  paint();
}
