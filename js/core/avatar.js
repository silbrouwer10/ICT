// Tekent een avatar als SVG: een figuur (geen mens) met een skin, een extra en een achtergrond.
// Alle onderdelen komen uit js/core/catalog.js. Alleen vectorvormen, geen afbeeldingen.

import { itemById, normalizeAvatar, DEFAULT_AVATAR } from './catalog.js';
import { esc } from './ui.js';

export { DEFAULT_AVATAR, normalizeAvatar };

const INK = '#0a0c16';
const WHITE = '#ffffff';

// Elke figuur: silhouet (krijgt de skin en het patroon) en details (ogen, vizier, enz.).
// c1 = hoofdkleur van de skin, c2 = tweede kleur.
const FIGUREN = {
  bot: {
    silhouet: '<rect x="30" y="30" width="60" height="50" rx="16"/><rect x="40" y="82" width="40" height="28" rx="10"/><rect x="24" y="48" width="8" height="16" rx="4"/><rect x="88" y="48" width="8" height="16" rx="4"/>',
    details: (c1, c2) => `<path d="M60 30V17" stroke="${c2}" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="14" r="5" fill="${c2}"/>
      <rect x="38" y="40" width="44" height="30" rx="9" fill="${INK}"/>
      <rect x="45" y="48" width="9" height="12" rx="3" fill="#c6f432"/><rect x="66" y="48" width="9" height="12" rx="3" fill="#c6f432"/>
      <rect x="48" y="90" width="24" height="6" rx="3" fill="${c2}"/>`,
  },
  blob: {
    silhouet: '<path d="M60 24C82 24 95 52 97 76C99 98 84 110 60 110S21 98 23 76C25 52 38 24 60 24Z"/>',
    details: () => `<ellipse cx="47" cy="66" rx="9" ry="11" fill="${WHITE}"/><ellipse cx="73" cy="66" rx="9" ry="11" fill="${WHITE}"/>
      <circle cx="49" cy="69" r="5" fill="${INK}"/><circle cx="75" cy="69" r="5" fill="${INK}"/>
      <path d="M52 88q8 6 16 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <ellipse cx="44" cy="40" rx="6" ry="9" fill="${WHITE}" opacity=".35" transform="rotate(-25 44 40)"/>`,
  },
  astro: {
    silhouet: '<circle cx="60" cy="52" r="30"/><rect x="36" y="78" width="48" height="34" rx="14"/>',
    details: (c1, c2) => `<rect x="30" y="84" width="10" height="20" rx="5" fill="${c2}"/><rect x="80" y="84" width="10" height="20" rx="5" fill="${c2}"/>
      <defs><linearGradient id="vz" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1b2250"/><stop offset="1" stop-color="${INK}"/></linearGradient></defs>
      <rect x="38" y="38" width="44" height="30" rx="15" fill="url(#vz)"/><path d="M45 46q6-5 14-4" stroke="${WHITE}" stroke-width="3" opacity=".7" fill="none" stroke-linecap="round"/>
      <circle cx="60" cy="94" r="5" fill="${c2}"/>`,
  },
  paard: {
    silhouet: '<path d="M44 34 47 14 56 30H64L73 14 76 34C82 44 82 70 78 84H42C38 70 38 44 44 34Z"/><ellipse cx="60" cy="90" rx="19" ry="15"/>',
    details: (c1, c2) => `<path d="M56 30C50 22 54 12 62 14C58 20 66 24 66 32" fill="${c2}"/><path d="M62 30c10 0 16 8 16 18" stroke="${c2}" stroke-width="6" fill="none" stroke-linecap="round"/>
      <ellipse cx="60" cy="92" rx="15" ry="11" fill="${c2}" opacity=".55"/>
      <circle cx="49" cy="58" r="5" fill="${INK}"/><circle cx="71" cy="58" r="5" fill="${INK}"/><circle cx="50.5" cy="56.5" r="1.6" fill="${WHITE}"/><circle cx="72.5" cy="56.5" r="1.6" fill="${WHITE}"/>
      <ellipse cx="53" cy="93" rx="2.5" ry="3.5" fill="${INK}"/><ellipse cx="67" cy="93" rx="2.5" ry="3.5" fill="${INK}"/>`,
  },
  vos: {
    silhouet: '<path d="M28 40 42 14 56 34H64L78 14 92 40C94 76 74 96 60 100 46 96 26 76 28 40Z"/>',
    details: (c1, c2) => `<path d="M38 36 43 23 50 34Z M82 36 77 23 70 34Z" fill="${c2}"/>
      <path d="M38 64C46 92 74 92 82 64 74 76 46 76 38 64Z" fill="${WHITE}" opacity=".9"/>
      <rect x="38" y="50" width="44" height="12" rx="6" fill="${INK}"/><rect x="43" y="53" width="13" height="6" rx="3" fill="#3ddcff"/><rect x="64" y="53" width="13" height="6" rx="3" fill="#3ddcff"/>
      <ellipse cx="60" cy="86" rx="5" ry="4" fill="${INK}"/>`,
  },
  uil: {
    silhouet: '<path d="M32 40 40 18 52 32H68L80 18 88 40C96 64 92 108 60 110 28 108 24 64 32 40Z"/>',
    details: (c1, c2) => `<ellipse cx="60" cy="88" rx="20" ry="18" fill="${c2}" opacity=".6"/>
      <path d="M52 84l4 4 4-4 4 4 4-4M52 94l4 4 4-4 4 4 4-4" stroke="${INK}" stroke-width="2" fill="none" opacity=".35"/>
      <circle cx="47" cy="56" r="13" fill="${WHITE}"/><circle cx="73" cy="56" r="13" fill="${WHITE}"/>
      <circle cx="48" cy="57" r="6.5" fill="${INK}"/><circle cx="72" cy="57" r="6.5" fill="${INK}"/><circle cx="50" cy="55" r="2" fill="${WHITE}"/><circle cx="74" cy="55" r="2" fill="${WHITE}"/>
      <path d="M56 68h8l-4 8z" fill="#ffb547"/>`,
  },
  spook: {
    silhouet: '<path d="M30 108V56a30 30 0 0 1 60 0v52l-7.5-8-7.5 8-7.5-8-7.5 8-7.5-8-7.5 8-7.5-8z"/>',
    details: () => `<ellipse cx="49" cy="60" rx="6" ry="9" fill="${INK}"/><ellipse cx="71" cy="60" rx="6" ry="9" fill="${INK}"/>
      <ellipse cx="60" cy="80" rx="6" ry="4" fill="${INK}" opacity=".8"/>
      <rect x="26" y="70" width="18" height="4" fill="#3ddcff" opacity=".7"/><rect x="80" y="44" width="14" height="4" fill="#ff5fa8" opacity=".7"/><rect x="70" y="92" width="22" height="3" fill="#c6f432" opacity=".6"/>`,
  },
  kat: {
    silhouet: '<path d="M30 46 34 16 52 34H68L86 16 90 46C96 80 80 102 60 102 40 102 24 80 30 46Z"/>',
    details: (c1, c2) => `<path d="M37 38 39 25 48 34Z M83 38 81 25 72 34Z" fill="${c2}"/>
      <rect x="26" y="50" width="68" height="16" rx="6" fill="${c2}"/><path d="M94 56l12-6v14z" fill="${c2}"/>
      <path d="M42 58q6-5 12 0M66 58q6-5 12 0" stroke="${WHITE}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M57 78h6l-3 4z" fill="${INK}"/><path d="M60 82q-4 5-9 3M60 82q4 5 9 3" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  },
  kubus: {
    silhouet: '<path d="M60 22 94 40V82L60 102 26 82V40Z"/>',
    details: (c1, c2) => `<path d="M60 22 94 40 60 58 26 40Z" fill="${WHITE}" opacity=".22"/><path d="M60 58 94 40V82L60 102Z" fill="${c2}" opacity=".75"/>
      <rect x="35" y="58" width="8" height="10" fill="${INK}" transform="skewY(28)" transform-origin="39 63"/><rect x="48" y="65" width="8" height="10" fill="${INK}" transform="skewY(28)" transform-origin="52 70"/>
      <path d="M38 82l14 7" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  },
  draak: {
    silhouet: '<path d="M34 54C34 34 46 26 60 26S86 34 86 54V70C86 92 74 106 60 106S34 92 34 70Z"/><ellipse cx="60" cy="78" rx="22" ry="14"/>',
    details: (c1, c2) => `<path d="M40 34 34 14 50 28Z M80 34 86 14 70 28Z" fill="${c2}"/>
      <path d="M60 26l-5-8h10z M60 18l-4-7h8z" fill="${c2}"/>
      <ellipse cx="60" cy="92" rx="14" ry="10" fill="${c2}" opacity=".5"/>
      <ellipse cx="48" cy="56" rx="6" ry="7" fill="${WHITE}"/><ellipse cx="72" cy="56" rx="6" ry="7" fill="${WHITE}"/><ellipse cx="49" cy="57" rx="2.5" ry="5" fill="${INK}"/><ellipse cx="71" cy="57" rx="2.5" ry="5" fill="${INK}"/>
      <circle cx="54" cy="78" r="2.4" fill="${INK}"/><circle cx="66" cy="78" r="2.4" fill="${INK}"/>`,
  },
};

// Vleugels staan achter de figuur; de rest ervoor.
const EXTRA_ACHTER = {
  vleugels: (c1, c2) => `<path d="M30 70C10 60 4 40 12 30 18 44 26 50 38 56Z M90 70C110 60 116 40 108 30 102 44 94 50 82 56Z" fill="${WHITE}" opacity=".9"/><path d="M14 36c6 10 14 16 22 18M106 36c-6 10-14 16-22 18" stroke="${c2}" stroke-width="2" fill="none" opacity=".5"/>`,
};
const EXTRA_VOOR = {
  geen: () => '',
  koptelefoon: (c1, c2) => `<path d="M28 58a32 32 0 0 1 64 0" stroke="${INK}" stroke-width="5" fill="none"/><rect x="20" y="52" width="13" height="22" rx="6" fill="${c2}" stroke="${INK}" stroke-width="2"/><rect x="87" y="52" width="13" height="22" rx="6" fill="${c2}" stroke="${INK}" stroke-width="2"/>`,
  pet: (c1, c2) => `<path d="M34 34a26 22 0 0 1 52 0z" fill="${c2}"/><path d="M60 32h34c0 5-4 7-9 7H60z" fill="${c2}"/><circle cx="60" cy="13" r="3" fill="${WHITE}" opacity=".7"/>`,
  vizier: () => '<rect x="32" y="48" width="56" height="18" rx="9" fill="#3ddcff" opacity=".7"/><path d="M38 54h22" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>',
  bloem: () => `<g transform="translate(86 26)">${[0, 72, 144, 216, 288].map((r) => `<ellipse rx="5" ry="8" cy="-7" fill="#ff8ad8" transform="rotate(${r})"/>`).join('')}<circle r="4.5" fill="#ffd76a"/></g>`,
  sjaal: (c1, c2) => `<path d="M36 86q24 10 48 0v9q-24 10-48 0z" fill="#ff6b6b"/><path d="M70 92l6 18h-9l-3-16z" fill="#ff6b6b"/><path d="M44 89v7M54 91v7M64 91v7" stroke="#fff" stroke-width="2.5" opacity=".6"/>`,
  ster: () => '<path d="M60 22V8" stroke="#ffd76a" stroke-width="3"/><path d="M60 0l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z" fill="#ffd76a"/>',
  halo: () => '<ellipse cx="60" cy="12" rx="22" ry="6" fill="none" stroke="#ffe48a" stroke-width="4"/><ellipse cx="60" cy="12" rx="22" ry="6" fill="none" stroke="#fff" stroke-width="1.5" opacity=".7"/>',
  hoorns: () => '<path d="M40 32c-8-6-10-18-6-24 2 8 8 12 14 16z M80 32c8-6 10-18 6-24-2 8-8 12-14 16z" fill="#ff5a1f" stroke="#6b0f0f" stroke-width="1.5"/>',
  kroon: () => '<path d="M40 26 44 6l9 11 7-14 7 14 9-11 4 20z" fill="#ffd76a" stroke="#b07a10" stroke-width="2" stroke-linejoin="round"/><circle cx="60" cy="18" r="3" fill="#ff5fa8"/><circle cx="48" cy="20" r="2.2" fill="#3ddcff"/><circle cx="72" cy="20" r="2.2" fill="#c6f432"/>',
};

function patroon(id, skin) {
  const [c1, c2] = skin.c;
  switch (skin.patroon) {
    case 'strepen': return `<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="6" height="14" fill="${c2}"/></pattern>`;
    case 'stippen': return `<pattern id="${id}" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="3" fill="${c2}"/></pattern>`;
    case 'camo': return `<pattern id="${id}" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M2 8c8-6 16 2 12 10s-14 4-12-10zM24 22c10-4 16 6 10 12s-16 0-10-12zM6 30c6-2 8 6 2 8s-6-6-2-8z" fill="${c2}"/><path d="M28 4c4-2 8 2 5 6s-8 0-5-6z" fill="#8aa35a"/></pattern>`;
    case 'sterren': return `<pattern id="${id}" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="4" cy="6" r="1.2" fill="#fff"/><circle cx="16" cy="14" r="1.6" fill="#c9b8ff"/><circle cx="10" cy="21" r=".9" fill="#fff"/><circle cx="21" cy="3" r=".8" fill="#fff"/></pattern>`;
    case 'holo': return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8ef6ff"/><stop offset=".35" stop-color="#c6f432"/><stop offset=".65" stop-color="#f59bff"/><stop offset="1" stop-color="#7c5cff"/></linearGradient>`;
    case 'glans': return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".45" stop-color="#fff" stop-opacity=".65"/><stop offset=".55" stop-color="#fff" stop-opacity=".0"/></linearGradient>`;
    default: return '';
  }
}

function achtergrond(bg) {
  const [a, b] = bg.c;
  const m = {
    strepen: [0, 1, 2, 3, 4, 5].map((i) => `<rect x="0" y="${i * 20}" width="120" height="10" fill="#fff" opacity=".04"/>`).join(''),
    sterren: [[14, 20], [98, 16], [24, 96], [104, 92], [64, 10], [8, 58], [112, 56], [84, 110]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1 : 1.8}" fill="#fff" opacity=".8"/>`).join(''),
    spots: '<path d="M0 0 40 120H0z" fill="#fff" opacity=".06"/><path d="M120 0 80 120H120z" fill="#fff" opacity=".06"/><circle cx="14" cy="10" r="6" fill="#fff" opacity=".5"/><circle cx="106" cy="10" r="6" fill="#fff" opacity=".5"/>',
    grid: [...Array(7)].map((_, i) => `<path d="M${i * 20} 120 60 60" stroke="#ff5fa8" opacity=".35"/><path d="M0 ${70 + i * 9}H120" stroke="#3ddcff" opacity="${0.12 + i * 0.05}"/>`).join(''),
    aurora: '<path d="M0 40C30 20 50 50 80 30S120 20 120 20V60C90 70 70 50 40 66S0 60 0 60Z" fill="#5ef2c0" opacity=".35"/><path d="M0 60C30 44 60 70 90 50S120 46 120 46V74C90 84 60 66 30 80S0 80 0 80Z" fill="#b18cff" opacity=".3"/>',
    vuurwerk: [[30, 28, '#ffd76a'], [92, 36, '#ff5fa8'], [62, 14, '#3ddcff']].map(([x, y, c]) => [...Array(8)].map((_, i) => { const r = (i / 8) * Math.PI * 2; return `<path d="M${x} ${y}l${(Math.cos(r) * 12).toFixed(1)} ${(Math.sin(r) * 12).toFixed(1)}" stroke="${c}" stroke-width="2" stroke-linecap="round" opacity=".85"/>`; }).join('')).join(''),
  }[bg.motief] || '';
  return { a, b, motief: m };
}

let uid = 0;

/** SVG-string van een avatar. Onbekende onderdelen worden de standaard. */
export function avatarSVG(avatar, { size = 96, label = '' } = {}) {
  const av = normalizeAvatar(avatar);
  const fig = FIGUREN[av.figuur] || FIGUREN.bot;
  const skin = itemById.get(av.skin);
  const bg = achtergrond(itemById.get(av.achtergrond));
  const [c1, c2] = skin.c;
  const id = `av${uid++}`;
  const pat = patroon(`${id}p`, skin);
  const overlay = skin.patroon ? `<g clip-path="url(#${id}s)"><rect width="120" height="120" fill="url(#${id}p)" opacity="${skin.patroon === 'holo' ? 0.75 : 1}"/></g>` : '';
  const a11y = label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"';
  return `<svg class="avatar" width="${size}" height="${size}" viewBox="0 0 120 120" ${a11y} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg.a}"/><stop offset="1" stop-color="${bg.b}"/></linearGradient>
      <linearGradient id="${id}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${mix(c1, c2)}"/></linearGradient>
      <clipPath id="${id}r"><rect width="120" height="120" rx="30"/></clipPath>
      <clipPath id="${id}s">${fig.silhouet}</clipPath>
      ${pat}
    </defs>
    <g clip-path="url(#${id}r)">
      <rect width="120" height="120" fill="url(#${id}b)"/>${bg.motief}
      <ellipse cx="60" cy="112" rx="30" ry="6" fill="#000" opacity=".25"/>
      ${(EXTRA_ACHTER[av.extra] || (() => ''))(c1, c2)}
      <g fill="url(#${id}k)">${fig.silhouet}</g>
      ${overlay}
      ${fig.details(c1, c2)}
      ${(EXTRA_VOOR[av.extra] || (() => ''))(c1, c2)}
    </g>
  </svg>`;
}

function mix(a, b) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `#${x.map((v, i) => Math.round(v * 0.65 + y[i] * 0.35).toString(16).padStart(2, '0')).join('')}`;
}

/** Voorbeeld van één los item (voor de locker en de lootbox). */
export function itemPreview(item, base, size = 88) {
  return avatarSVG({ ...base, [item.slot]: item.id }, { size });
}
