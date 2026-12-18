// Vector-avatar generator. Een avatar is een klein JSON-object; dit bestand tekent er een SVG van.
// Onderdelen hebben een `level`: pas vanaf dat level zijn ze vrij te spelen in de Avatar Studio.
// Geen foto's, geen gezichtsherkenning: alleen geometrische vormen.

import { esc } from './ui.js';

export const AVATAR_PARTS = {
  bg: {
    label: 'Achtergrond',
    options: [
      { id: 'violet', level: 1, c: ['#7c5cff', '#3d2bb3'] },
      { id: 'cyan',   level: 1, c: ['#3ddcff', '#1067a8'] },
      { id: 'volt',   level: 1, c: ['#c6f432', '#4e8a12'] },
      { id: 'coral',  level: 2, c: ['#ff6b6b', '#a12a5a'] },
      { id: 'amber',  level: 3, c: ['#ffb547', '#c2410c'] },
      { id: 'nacht',  level: 5, c: ['#1e1b4b', '#020617'], stars: true },
      { id: 'aurora', level: 8, c: ['#22d3ee', '#a855f7'], stars: true },
    ],
  },
  skin: {
    label: 'Huid',
    options: [
      { id: 's1', level: 1, c: '#f6d7c3' }, { id: 's2', level: 1, c: '#e8b896' },
      { id: 's3', level: 1, c: '#c98e64' }, { id: 's4', level: 1, c: '#9a6440' },
      { id: 's5', level: 1, c: '#6b4226' }, { id: 's6', level: 1, c: '#47291a' },
    ],
  },
  hair: {
    label: 'Haar',
    options: [
      { id: 'kort',    level: 1 }, { id: 'krul',   level: 1 }, { id: 'staart', level: 1 },
      { id: 'lang',    level: 1 }, { id: 'kaal',   level: 1 }, { id: 'knot',   level: 2 },
      { id: 'vlechten',level: 3 }, { id: 'hanenkam', level: 4 }, { id: 'pet',  level: 2 },
    ],
  },
  hairColor: {
    label: 'Haarkleur',
    options: [
      { id: 'zwart', level: 1, c: '#1f1a17' }, { id: 'bruin', level: 1, c: '#5b3a24' },
      { id: 'blond', level: 1, c: '#e1b866' }, { id: 'rood',  level: 1, c: '#b4532a' },
      { id: 'violet',level: 3, c: '#8b5cf6' }, { id: 'mint',  level: 4, c: '#5eead4' },
      { id: 'roze',  level: 4, c: '#f472b6' },
    ],
  },
  eyes: {
    label: 'Ogen',
    options: [{ id: 'rond', level: 1 }, { id: 'blij', level: 1 }, { id: 'cool', level: 2 }, { id: 'knipoog', level: 3 }],
  },
  mouth: {
    label: 'Mond',
    options: [{ id: 'lach', level: 1 }, { id: 'grijns', level: 1 }, { id: 'o', level: 1 }, { id: 'tong', level: 2 }],
  },
  outfit: {
    label: 'Outfit',
    options: [
      { id: 'hoodie', level: 1, c: '#7c5cff' }, { id: 'shirt', level: 1, c: '#3ddcff' },
      { id: 'sport',  level: 1, c: '#c6f432' }, { id: 'jas',   level: 2, c: '#ff6b6b' },
      { id: 'tech',   level: 5, c: '#22274a' },
    ],
  },
  extra: {
    label: 'Extra',
    options: [
      { id: 'geen', level: 1 }, { id: 'bril', level: 1 }, { id: 'koptelefoon', level: 2 },
      { id: 'zonnebril', level: 3 }, { id: 'visor', level: 6 }, { id: 'kroon', level: 10 },
    ],
  },
};

export const DEFAULT_AVATAR = { bg: 'violet', skin: 's2', hair: 'kort', hairColor: 'bruin', eyes: 'rond', mouth: 'lach', outfit: 'hoodie', extra: 'geen' };

const opt = (part, id) => AVATAR_PARTS[part].options.find((o) => o.id === id) || AVATAR_PARTS[part].options[0];

/** Maak een geldige avatar van willekeurige invoer (onbekende waarden vallen terug op de standaard). */
export function normalizeAvatar(a = {}) {
  const out = {};
  for (const part of Object.keys(AVATAR_PARTS)) out[part] = opt(part, a?.[part] ?? DEFAULT_AVATAR[part]).id;
  return out;
}

/** Willekeurige avatar binnen wat op dit level vrij is (voor de dobbelsteenknop). */
export function randomAvatar(level = 1) {
  const out = {};
  for (const [part, def] of Object.entries(AVATAR_PARTS)) {
    const open = def.options.filter((o) => o.level <= level);
    out[part] = open[Math.floor(Math.random() * open.length)].id;
  }
  return out;
}

let uid = 0;

/** Tekent de avatar als SVG-string. */
export function avatarSVG(avatar, { size = 96, label = '' } = {}) {
  const a = normalizeAvatar(avatar);
  const id = `av${uid++}`;
  const bg = opt('bg', a.bg);
  const skin = opt('skin', a.skin).c;
  const hairC = opt('hairColor', a.hairColor).c;
  const outfit = opt('outfit', a.outfit).c;
  const title = label ? `<title>${esc(label)}</title>` : '';

  const stars = bg.stars
    ? [[22, 24], [96, 30], [30, 92], [100, 88], [60, 14], [14, 60]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 1.2 : 1.8}" fill="#fff" opacity=".7"/>`).join('')
    : '';

  const hairBack = {
    lang: `<path d="M34 56c0-22 12-34 26-34s26 12 26 34v34H34z" fill="${hairC}"/>`,
    vlechten: `<path d="M36 58c-2 12-2 24 2 36h8V58zM84 58c2 12 2 24-2 36h-8V58z" fill="${hairC}"/>`,
    staart: `<path d="M80 40c14 2 18 18 12 34-3-10-8-16-14-18z" fill="${hairC}"/>`,
  }[a.hair] || '';

  const hairFront = {
    kort: `<path d="M38 52c0-16 10-26 22-26s22 10 22 26c-6-8-14-11-22-11s-16 3-22 11z" fill="${hairC}"/>`,
    krul: `<g fill="${hairC}">${[[42, 42], [50, 34], [60, 31], [70, 34], [78, 42], [46, 50], [74, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9"/>`).join('')}</g>`,
    staart: `<path d="M38 52c0-16 10-26 22-26s22 10 22 26c-8-6-16-9-26-9-6 0-12 3-18 9z" fill="${hairC}"/>`,
    lang: `<path d="M38 54c0-17 10-27 22-27s22 10 22 27c-4-9-12-14-22-14s-18 5-22 14z" fill="${hairC}"/>`,
    kaal: '',
    knot: `<circle cx="60" cy="22" r="9" fill="${hairC}"/><path d="M38 52c0-16 10-25 22-25s22 9 22 25c-6-7-14-10-22-10s-16 3-22 10z" fill="${hairC}"/>`,
    vlechten: `<path d="M38 54c0-17 10-27 22-27s22 10 22 27c-4-9-12-14-22-14s-18 5-22 14z" fill="${hairC}"/>`,
    hanenkam: `<path d="M52 44 56 16l4 10 4-12 4 30c-6-3-10-3-16 0z" fill="${hairC}"/>`,
    pet: `<path d="M37 50c0-15 10-24 23-24s23 9 23 24z" fill="${outfit}"/><path d="M60 46h32c0 4-3 6-7 6H60z" fill="${outfit}" opacity=".85"/><circle cx="60" cy="27" r="2.5" fill="#fff" opacity=".6"/>`,
  }[a.hair] || '';

  const eyes = {
    rond: '<circle cx="51" cy="60" r="3.4" fill="#141829"/><circle cx="69" cy="60" r="3.4" fill="#141829"/><circle cx="52.2" cy="58.8" r="1" fill="#fff"/><circle cx="70.2" cy="58.8" r="1" fill="#fff"/>',
    blij: '<path d="M47 61q4-5 8 0M65 61q4-5 8 0" stroke="#141829" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
    cool: '<path d="M46 60h10M64 60h10" stroke="#141829" stroke-width="3" stroke-linecap="round"/>',
    knipoog: '<circle cx="51" cy="60" r="3.4" fill="#141829"/><path d="M65 61q4-4 8 0" stroke="#141829" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
  }[a.eyes];

  const mouth = {
    lach: '<path d="M52 72q8 7 16 0" stroke="#141829" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
    grijns: '<path d="M51 70h18q-1 8-9 8t-9-8z" fill="#141829"/><path d="M53 71h14v2H53z" fill="#fff"/>',
    o: '<ellipse cx="60" cy="73" rx="4" ry="4.5" fill="#141829"/>',
    tong: '<path d="M52 71q8 6 16 0" stroke="#141829" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M57 73h6v3a3 3 0 0 1-6 0z" fill="#ff6b6b"/>',
  }[a.mouth];

  const extra = {
    geen: '',
    bril: '<g stroke="#141829" stroke-width="2" fill="none"><circle cx="51" cy="60" r="7"/><circle cx="69" cy="60" r="7"/><path d="M58 60h4"/></g>',
    zonnebril: '<path d="M42 55h36v4c0 5-4 8-8 8h-3c-4 0-5-4-7-4s-3 4-7 4h-3c-4 0-8-3-8-8z" fill="#141829"/><path d="M46 57h8" stroke="#fff" stroke-width="1.5" opacity=".5"/>',
    koptelefoon: `<path d="M34 62c0-18 11-30 26-30s26 12 26 30" stroke="#141829" stroke-width="4" fill="none"/><rect x="29" y="58" width="10" height="16" rx="5" fill="${outfit}"/><rect x="81" y="58" width="10" height="16" rx="5" fill="${outfit}"/>`,
    visor: '<path d="M40 54h40a4 4 0 0 1 4 4v3a4 4 0 0 1-4 4H40a4 4 0 0 1-4-4v-3a4 4 0 0 1 4-4z" fill="#3ddcff" opacity=".75"/><path d="M42 57h20" stroke="#fff" stroke-width="1.5" opacity=".7"/>',
    kroon: '<path d="M46 30l4-12 5 8 5-11 5 11 5-8 4 12z" fill="#ffb547" stroke="#c2410c" stroke-width="1.2" stroke-linejoin="round"/>',
  }[a.extra];

  const outfitShape = {
    hoodie: `<path d="M24 120c2-20 16-30 36-30s34 10 36 30z" fill="${outfit}"/><path d="M50 92l10 12 10-12" stroke="#fff" stroke-width="2" opacity=".5" fill="none"/>`,
    shirt: `<path d="M26 120c2-19 15-28 34-28s32 9 34 28z" fill="${outfit}"/><path d="M52 92q8 7 16 0" fill="${skin}"/>`,
    sport: `<path d="M26 120c2-19 15-28 34-28s32 9 34 28z" fill="${outfit}"/><path d="M60 94v26" stroke="#141829" stroke-width="3" opacity=".25"/><text x="60" y="114" font-family="Space Grotesk, sans-serif" font-weight="700" font-size="12" text-anchor="middle" fill="#141829" opacity=".55">7</text>`,
    jas: `<path d="M24 120c2-20 16-30 36-30s34 10 36 30z" fill="${outfit}"/><path d="M60 92v28M48 94l12 10 12-10" stroke="#141829" stroke-width="2" opacity=".35" fill="none"/>`,
    tech: `<path d="M24 120c2-20 16-30 36-30s34 10 36 30z" fill="${outfit}"/><path d="M36 110h12l4-6h16l4 6h12" stroke="#3ddcff" stroke-width="1.6" fill="none"/><circle cx="60" cy="104" r="2.5" fill="#c6f432"/>`,
  }[a.outfit];

  return `<svg class="avatar" width="${size}" height="${size}" viewBox="0 0 120 120" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'} xmlns="http://www.w3.org/2000/svg">${title}
    <defs>
      <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg.c[0]}"/><stop offset="1" stop-color="${bg.c[1]}"/></linearGradient>
      <clipPath id="${id}c"><rect width="120" height="120" rx="30"/></clipPath>
    </defs>
    <g clip-path="url(#${id}c)">
      <rect width="120" height="120" fill="url(#${id}g)"/>${stars}
      ${hairBack}
      ${outfitShape}
      <rect x="53" y="80" width="14" height="14" rx="5" fill="${skin}"/>
      <ellipse cx="60" cy="60" rx="22" ry="25" fill="${skin}"/>
      <ellipse cx="46" cy="68" rx="4" ry="2.4" fill="#ff6b6b" opacity=".25"/><ellipse cx="74" cy="68" rx="4" ry="2.4" fill="#ff6b6b" opacity=".25"/>
      ${eyes}${mouth}${hairFront}${extra}
    </g>
  </svg>`;
}
