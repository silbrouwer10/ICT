// Cover-art voor games: kleine vector-scènes, zodat elke game er in de speelhal uitziet als een echte game.
// Geen afbeeldingen van buiten, alles is SVG. Nieuwe game? Voeg een scène toe in SCENES (of hij krijgt de standaard).

import { PALET2, SCENES2 } from './covers-ontdek.js';

const PALET = {
  'strafschop-script': ['#1f7a4a', '#0b2e1c', '#c6f432'],
  'clubsite-studio':   ['#2f6bff', '#10173d', '#3ddcff'],
  'glitch-heist':      ['#3b1a7a', '#0c0620', '#ff5fa8'],
  'feed-fabriek':      ['#ff6b6b', '#3a0f2a', '#ffb547'],
  'bronjacht':         ['#0f5a63', '#071a20', '#7af0c8'],
  'train-je-model':    ['#d9620b', '#2a1203', '#ffd76a'],
  'mappen-mayhem':     ['#7a4cff', '#150d3a', '#ffb547'],
  'opmaak-atelier':    ['#2b63d9', '#0d1b45', '#c6f432'],
  'dia-dokter':        ['#0f9b8e', '#06282c', '#ff8a8a'],
  'ritme-robot':       ['#6a2fd6', '#160a38', '#ff8fc7'],
  'foto-speurder':     ['#e0568f', '#2c0d2b', '#ffd76a'],
  'groepsapp-storm':   ['#d0405a', '#26102e', '#ffd76a'],
  'serverpark':        ['#2f9e6b', '#0b2a33', '#c6f432'],
  'toekomstraad':      ['#6a5acd', '#1b1440', '#ffb547'],
  'data-detective':    ['#1f9c74', '#08262b', '#ffd76a'],
  'bot-verhoor':       ['#c2571a', '#2a1020', '#ffd76a'],
  'campagne-lab':      ['#d99a14', '#3a1330', '#ff5fa8'],
  'volgende-klaar':    ['#2b6fd6', '#0c1236', '#c6f432'],
  'datatoren':         ['#5b3fd6', '#0d0b2e', '#ffd76a'],
  'pakketpost':        ['#1279b8', '#061826', '#3ddcff'],
};

const SCENES = {
  'strafschop-script': (a) => `
    <path d="M0 132h320v48H0z" fill="#000" opacity=".18"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${i * 56}" y="120" width="28" height="60" fill="#fff" opacity=".04"/>`).join('')}
    <path d="M110 56h100v64H110z" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>
    <path d="M114 60h92v58H114z" fill="url(#net)" opacity=".5"/>
    <circle cx="200" cy="146" r="13" fill="#fff" stroke="#16182e" stroke-width="1.5"/><path d="M200 140.5l5.2 3.8-2 6.1h-6.4l-2-6.1z" fill="#16182e"/>
    <path d="M200 146C214 120 196 96 178 84" stroke="${a}" stroke-width="3" stroke-dasharray="6 7" fill="none" class="cv-flow"/>
    <g class="cv-float" font-family="JetBrains Mono, monospace" font-weight="700" fill="${a}">
      <text x="28" y="60" font-size="26">{</text><text x="276" y="60" font-size="26">}</text>
      <rect x="30" y="84" width="60" height="14" rx="5" fill="${a}" opacity=".9"/><rect x="30" y="104" width="44" height="14" rx="5" fill="#fff" opacity=".85"/>
      <rect x="236" y="84" width="54" height="14" rx="5" fill="#fff" opacity=".85"/>
    </g>`,
  'clubsite-studio': (a) => `
    <g class="cv-float"><rect x="56" y="30" width="208" height="128" rx="12" fill="#0b1230" stroke="#fff" stroke-opacity=".25"/>
    <circle cx="72" cy="44" r="4" fill="#ff6b6b"/><circle cx="84" cy="44" r="4" fill="#ffb547"/><circle cx="96" cy="44" r="4" fill="#c6f432"/>
    <rect x="70" y="58" width="180" height="34" rx="6" fill="${a}" opacity=".85"/>
    <rect x="70" y="100" width="56" height="44" rx="6" fill="#fff" opacity=".18"/><rect x="132" y="100" width="56" height="44" rx="6" fill="#fff" opacity=".18"/><rect x="194" y="100" width="56" height="44" rx="6" fill="#fff" opacity=".18"/></g>
    <text x="236" y="176" font-family="JetBrains Mono, monospace" font-size="22" fill="${a}" font-weight="700">&lt;/&gt;</text>`,
  'glitch-heist': (a) => `
    <g class="cv-float"><circle cx="160" cy="92" r="58" fill="#120a2c" stroke="#fff" stroke-opacity=".3" stroke-width="4"/>
    <circle cx="160" cy="92" r="40" fill="none" stroke="${a}" stroke-width="4" stroke-dasharray="10 8" class="cv-spin"/>
    <circle cx="160" cy="92" r="12" fill="${a}"/></g>
    ${[30, 62, 128, 150].map((y, i) => `<rect x="${i % 2 ? 210 : 30}" y="${y}" width="${60 + i * 12}" height="5" fill="${i % 2 ? '#3ddcff' : a}" opacity=".7" class="cv-glitch" style="animation-delay:${i * 0.3}s"/>`).join('')}`,
  'feed-fabriek': (a) => `
    <g class="cv-float"><rect x="116" y="18" width="88" height="152" rx="16" fill="#140a1f" stroke="#fff" stroke-opacity=".3" stroke-width="3"/>
    <rect x="126" y="34" width="68" height="40" rx="6" fill="${a}" opacity=".85"/><rect x="126" y="80" width="68" height="40" rx="6" fill="#fff" opacity=".2"/><rect x="126" y="126" width="68" height="30" rx="6" fill="#fff" opacity=".12"/></g>
    ${[[64, 70], [250, 52], [258, 120], [52, 130]].map(([x, y], i) => `<path transform="translate(${x} ${y}) scale(${1 + (i % 2) * 0.4})" d="M0 6c-6-8-16-2-12 6l12 10 12-10c4-8-6-14-12-6z" fill="${i % 2 ? '#fff' : a}" class="cv-float" style="animation-delay:${i * 0.4}s"/>`).join('')}`,
  'bronjacht': (a) => `
    <rect x="48" y="40" width="150" height="110" rx="10" fill="#0a2228" stroke="#fff" stroke-opacity=".25"/>
    ${[56, 72, 88, 104, 120].map((y, i) => `<rect x="62" y="${y}" width="${110 - (i % 3) * 22}" height="7" rx="3" fill="#fff" opacity=".22"/>`).join('')}
    <g class="cv-float"><circle cx="208" cy="98" r="38" fill="${a}" fill-opacity=".14" stroke="${a}" stroke-width="7"/><path d="M236 126l34 34" stroke="${a}" stroke-width="12" stroke-linecap="round"/></g>
    <path d="M196 90l10 10 18-20" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  'train-je-model': (a) => {
    const L = [[60, [50, 90, 130]], [160, [36, 72, 108, 144]], [260, [70, 110]]];
    let s = '';
    for (let i = 0; i < 2; i++) for (const y1 of L[i][1]) for (const y2 of L[i + 1][1]) s += `<path d="M${L[i][0]} ${y1}L${L[i + 1][0]} ${y2}" stroke="#fff" stroke-opacity=".18"/>`;
    for (const [x, ys] of L) for (const y of ys) s += `<circle cx="${x}" cy="${y}" r="11" fill="${x === 160 ? a : '#fff'}" opacity="${x === 160 ? 1 : 0.85}" class="cv-pulse"/>`;
    return s;
  },
  'mappen-mayhem': (a) => `
    ${[[70, 46, -14], [230, 40, 12], [262, 104, -8], [46, 112, 10]].map(([x, y, r], i) => `<g transform="translate(${x} ${y}) rotate(${r})"><path class="cv-float" style="animation-delay:${i * 0.35}s" d="M-15-20h20l10 10v30h-30z" fill="#fff" opacity=".88"/></g>`).join('')}
    <path d="M98 66h44l12 14h72a8 8 0 0 1 8 8v64a8 8 0 0 1-8 8H98a8 8 0 0 1-8-8V74a8 8 0 0 1 8-8z" fill="${a}"/><path d="M84 96h158l-12 58a8 8 0 0 1-8 6H100a8 8 0 0 1-8-6z" fill="#ffd08a"/>`,
  'opmaak-atelier': (a) => `
    <g class="cv-float"><rect x="98" y="22" width="124" height="150" rx="8" fill="#fff"/><rect x="114" y="38" width="80" height="14" rx="4" fill="#3b2bb0"/>
    ${[62, 74, 86].map((y, i) => `<rect x="114" y="${y}" width="${92 - i * 14}" height="6" rx="3" fill="#b9bfd8"/>`).join('')}<rect x="114" y="102" width="54" height="10" rx="4" fill="#7c5cff"/>
    ${[122, 136, 150].map((y) => `<circle cx="118" cy="${y + 3}" r="3.5" fill="#7c5cff"/><rect x="128" y="${y}" width="70" height="6" rx="3" fill="#b9bfd8"/>`).join('')}</g>
    <g font-family="Space Grotesk, sans-serif" font-weight="700" fill="${a}"><text x="38" y="86" font-size="46">B</text><text x="252" y="134" font-size="46" font-style="italic">I</text></g>`,
  'dia-dokter': (a) => `
    <rect x="66" y="28" width="188" height="110" rx="10" fill="#fff"/><rect x="82" y="44" width="96" height="12" rx="4" fill="#2c1f8f"/>
    ${[68, 84, 100].map((y) => `<circle cx="86" cy="${y + 4}" r="4" fill="${a}"/><rect x="96" y="${y}" width="58" height="8" rx="4" fill="#c4c9de"/>`).join('')}<rect x="178" y="66" width="60" height="50" rx="6" fill="#bfe8e2"/><path d="m178 116 22-26 14 14 10-8 14 20z" fill="#0f9b8e"/>
    <path d="M160 138v18M130 160h60" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>
    <g class="cv-float"><circle cx="258" cy="130" r="28" fill="${a}"/><path d="M258 114v32M242 130h32" stroke="#fff" stroke-width="9" stroke-linecap="round"/></g>`,
  'volgende-klaar': (a) => `
    <rect x="58" y="30" width="176" height="112" rx="12" fill="#fff"/><path d="M58 42a12 12 0 0 1 12-12h152a12 12 0 0 1 12 12v12H58z" fill="#7c5cff"/>
    ${[70, 90, 110].map((y, i) => `<rect x="76" y="${y}" width="14" height="14" rx="4" fill="${i === 1 ? '#fff' : a}" stroke="#2c1f8f" stroke-width="2.5"/>${i === 1 ? '' : `<path d="m79 ${y + 7} 3 3 6-6" stroke="#2c1f8f" stroke-width="2.5" fill="none" stroke-linecap="round"/>`}<rect x="100" y="${y + 3}" width="${[96, 70, 84][i]}" height="8" rx="4" fill="#c4c9de"/>`).join('')}
    <g class="cv-float"><path d="M262 66l30 11v24c0 20-13 32-30 39-17-7-30-19-30-39V77z" fill="${a}"/><path d="m249 101 10 10 18-20" stroke="#0c1236" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  'datatoren': (a) => `
    <circle cx="262" cy="38" r="17" fill="#fff" opacity=".85"/><path d="M156 6h8v26h-8z" fill="#fff"/><path d="M116 52 160 26l44 26z" fill="#8f7bff"/>
    <rect x="112" y="50" width="96" height="130" fill="#2a2f6b"/>${[0, 1, 2, 3].map((r) => [0, 1, 2].map((k) => `<rect x="${122 + k * 28}" y="${60 + r * 29}" width="20" height="18" rx="3" fill="${(r * 3 + k * 2) % 4 === 1 ? '#171a45' : a}" ${(r + k) % 3 === 0 ? 'class="cv-pulse"' : ''}/>`).join('')).join('')}
    <path d="M0 180v-34h40v-26h40v60zM240 180v-46h36v20h44v26z" fill="#1b1f52"/><g class="cv-float"><rect x="222" y="74" width="58" height="34" rx="9" fill="#fff"/><text x="251" y="98" text-anchor="middle" font-family="monospace" font-weight="700" font-size="20" fill="#5b3fd6">101</text></g>`,
  'pakketpost': (a) => `
    <path d="M30 140C90 60 140 160 200 90S290 60 300 40" stroke="#fff" stroke-opacity=".25" stroke-width="4" fill="none" stroke-dasharray="2 10" stroke-linecap="round"/>
    ${[[30, 140], [118, 112], [200, 90], [300, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="#0b2a3f" stroke="${a}" stroke-width="3"/>`).join('')}
    <g class="cv-float"><rect x="138" y="44" width="52" height="38" rx="7" fill="${a}"/><path d="M138 50l26 18 26-18" stroke="#0b2a3f" stroke-width="3" fill="none"/></g>`,
  'ritme-robot': (a) => `
    ${[60, 130, 200, 270].map((x, i) => `<path d="M${x - 8} 0h16l26 180h-68z" fill="#fff" opacity=".09" class="cv-pulse" style="animation-delay:${i * 0.25}s"/>`).join('')}
    <ellipse cx="160" cy="160" rx="70" ry="9" fill="#000" opacity=".35"/>
    <g class="cv-float"><g transform="translate(160 96)"><rect x="-19" y="24" width="13" height="40" rx="6" fill="#dfe3ff" transform="rotate(16)"/><rect x="6" y="24" width="13" height="40" rx="6" fill="#dfe3ff" transform="rotate(-16)"/>
    <rect x="-52" y="-46" width="12" height="44" rx="6" fill="#aab2ff" transform="rotate(-28 -46 -4)"/><rect x="40" y="-46" width="12" height="44" rx="6" fill="#aab2ff" transform="rotate(28 46 -4)"/>
    <rect x="-28" y="-20" width="56" height="50" rx="16" fill="${a}"/><rect x="-24" y="-64" width="48" height="40" rx="16" fill="#eef0ff"/><rect x="-17" y="-53" width="34" height="17" rx="8" fill="#12142b"/><circle cx="-8" cy="-44" r="3.5" fill="#c6f432"/><circle cx="8" cy="-44" r="3.5" fill="#c6f432"/></g></g>
    ${[[40, 60], [270, 48], [286, 118], [30, 126]].map(([x, y], i) => `<g transform="translate(${x} ${y})" class="cv-float" style="animation-delay:${i * 0.3}s"><circle r="7" fill="${i % 2 ? '#c6f432' : a}"/><path d="M6 0v-28l12 6" stroke="${i % 2 ? '#c6f432' : a}" stroke-width="4" fill="none"/></g>`).join('')}`,
  'foto-speurder': (a) => `
    <g transform="rotate(-7 130 90)"><rect x="66" y="26" width="128" height="132" rx="8" fill="#fff"/><rect x="76" y="36" width="108" height="88" fill="#5b4bb3"/><circle cx="130" cy="76" r="17" fill="#f0c3a0"/><path d="M111 74c2-28 36-28 38 0-12-8-24-8-38 0z" fill="#6b3a1e"/><path d="M102 124c0-24 12-30 28-30s28 6 28 30z" fill="#1f8a70"/><rect x="82" y="42" width="24" height="26" fill="#8fd3ff"/><rect x="76" y="134" width="70" height="7" rx="3" fill="#c4c9de"/><rect x="76" y="145" width="44" height="7" rx="3" fill="#dfe2ee"/></g>
    <g class="cv-float"><circle cx="214" cy="84" r="42" fill="#fff" fill-opacity=".16" stroke="${a}" stroke-width="8"/><path d="M244 116l34 36" stroke="${a}" stroke-width="13" stroke-linecap="round"/><path d="M214 64c-11 0-18 8-18 17 0 13 18 27 18 27s18-14 18-27c0-9-7-17-18-17z" fill="${a}"/><circle cx="214" cy="81" r="6" fill="#2c0d2b"/></g>`,
  'groepsapp-storm': (a) => `
    <g stroke="#fff" stroke-opacity=".45" stroke-width="4"><path d="M160 92 70 48M160 92 62 132M160 92l96-48M160 92l102 40M160 92v-66M70 48 62 132M256 44l6 88"/></g>
    <g fill="#fff"><circle cx="70" cy="48" r="17"/><circle cx="62" cy="132" r="17"/><circle cx="160" cy="26" r="14"/><circle cx="262" cy="132" r="19"/></g><circle cx="256" cy="44" r="19" fill="#8ff0c8"/>
    <g class="cv-float"><circle cx="160" cy="92" r="38" fill="${a}"/><circle cx="147" cy="86" r="5" fill="#26102e"/><circle cx="173" cy="86" r="5" fill="#26102e"/><path d="M145 110q15-12 30 0" stroke="#26102e" stroke-width="5" fill="none" stroke-linecap="round"/></g>
    <g transform="rotate(12 112 64)"><rect x="98" y="54" width="28" height="22" rx="4" fill="#fff" stroke="#e23f56" stroke-width="4"/></g><g transform="rotate(-14 214 116)"><rect x="200" y="106" width="28" height="22" rx="4" fill="#fff" stroke="#e23f56" stroke-width="4"/></g>`,
  'serverpark': (a) => `
    <path d="M0 140q80-26 160-8t160-10v58H0z" fill="#1c6b45"/><path d="M40 140 58 92l18 48zm-22 8 14-34 14 34z" fill="#0f4a35"/>
    <g fill="#fff"><path d="M262 144h6l-2-72h-2z"/><path d="m265 72-6-42 11 5zM265 72l38 18-9 7zM265 72l-34 26 2-11z"/></g>
    <g class="cv-float"><rect x="104" y="46" width="112" height="98" rx="10" fill="#171b3d" stroke="${a}" stroke-width="6"/><path d="M120 68h56M120 90h56M120 112h56" stroke="#8f9be0" stroke-width="9" stroke-linecap="round"/><circle cx="198" cy="68" r="6" fill="${a}"/><circle cx="198" cy="90" r="6" fill="#3ddcff"/><circle cx="198" cy="112" r="6" fill="${a}"/></g>`,
  'toekomstraad': (a) => `
    <path d="M20 180c0-50 50-62 140-62s140 12 140 62z" fill="#fff" fill-opacity=".16"/>
    <g><circle cx="70" cy="96" r="24" fill="#f0c3a0"/><path d="M46 92c0-40 48-40 48 0-14-12-34-12-48 0z" fill="#e8e8ee"/><circle cx="250" cy="96" r="24" fill="#a8704a"/><path d="M226 92c0-40 48-40 48 0-14-12-34-12-48 0z" fill="#16182e"/><circle cx="160" cy="84" r="28" fill="#e2a878"/><path d="M132 80c0-46 56-46 56 0-16-14-40-14-56 0z" fill="#6b3a1e"/></g>
    <g class="cv-float" stroke="${a}" stroke-width="13" stroke-linecap="round"><path d="M100 132V62M220 132V62"/></g><circle cx="100" cy="52" r="11" fill="${a}"/><circle cx="220" cy="52" r="11" fill="${a}"/><path d="M30 146h260v16H30z" fill="#d9a56b"/>`,
  'data-detective': (a) => `
    <g fill="#fff"><rect x="48" y="104" width="34" height="50" rx="5"/><rect x="94" y="76" width="34" height="78" rx="5"/><rect x="140" y="116" width="34" height="38" rx="5"/><rect x="186" y="48" width="34" height="106" rx="5" fill="${a}"/><rect x="232" y="90" width="34" height="64" rx="5"/></g><path d="M36 158h246" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
    <g class="cv-float"><circle cx="203" cy="66" r="38" fill="#fff" fill-opacity=".18" stroke="#fff" stroke-width="8"/><path d="m231 93 30 30" stroke="#fff" stroke-width="13" stroke-linecap="round"/></g>`,
  'bot-verhoor': (a) => `
    <path d="M160 0 70 150h180z" fill="#fff" fill-opacity=".16"/><path d="M0 146h320v54H0z" fill="#fff" fill-opacity=".1"/>
    <g class="cv-float"><path d="M160 34v18" stroke="${a}" stroke-width="7"/><circle cx="160" cy="32" r="9" fill="${a}"/><rect x="108" y="50" width="104" height="82" rx="26" fill="${a}"/><rect x="122" y="68" width="76" height="42" rx="16" fill="#2a1020"/><circle cx="144" cy="89" r="8" fill="#fff"/><circle cx="176" cy="89" r="8" fill="#fff"/></g>
    <path d="M232 36h64a10 10 0 0 1 10 10v26a10 10 0 0 1-10 10h-44l-16 14V46z" fill="#fff"/><path d="M252 54h36M252 66h22" stroke="#c2571a" stroke-width="6" stroke-linecap="round"/><path d="M24 62h52a10 10 0 0 1 10 10v22a10 10 0 0 1-10 10v14l-14-14H24a10 10 0 0 1-10-10V72a10 10 0 0 1 10-10z" fill="#fff"/><path d="m40 74 18 18m0-18L40 92" stroke="#e23f56" stroke-width="7" stroke-linecap="round"/>`,
  'campagne-lab': (a) => `
    <g transform="rotate(-8 90 92)"><rect x="50" y="34" width="82" height="112" rx="5" fill="#fff"/><path d="M62 52h58M62 64h38" stroke="#3a1330" stroke-width="7" stroke-linecap="round"/><circle cx="91" cy="96" r="18" fill="#3aa7e0"/><rect x="64" y="126" width="54" height="11" rx="5" fill="#3a1330"/></g>
    <g class="cv-float" transform="rotate(6 206 88)"><rect x="152" y="18" width="104" height="140" rx="6" fill="${a}"/><path d="M168 42h72M168 58h46" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M204 122c-34-20-32-46-14-46 8 0 12 6 14 12 2-6 6-12 14-12 18 0 20 26-14 46z" fill="#fff"/><rect x="172" y="132" width="64" height="15" rx="7" fill="#ffd43b"/></g>`,
};

const DEFAULT = (a) => [...Array(6)].map((_, i) => `<circle cx="${50 + i * 44}" cy="${90 + Math.sin(i) * 30}" r="${10 + (i % 3) * 6}" fill="${a}" opacity="${0.25 + (i % 3) * 0.2}" class="cv-float" style="animation-delay:${i * 0.3}s"/>`).join('');

let n = 0;
/** SVG-cover voor een module. `soon` maakt hem grijs (nog in aanbouw). */
export function coverSVG(id, { soon = false } = {}) {
  const [c1, c2, a] = PALET[id] || PALET2[id] || ['#7c5cff', '#16182e', '#3ddcff'];
  const k = `cv${n++}`;
  return `<svg class="cover${soon ? ' cover--soon' : ''}" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
      <pattern id="net" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 0L8 8M8 0L0 8" stroke="#fff" stroke-width=".6"/></pattern>
      <radialGradient id="${k}g" cx=".75" cy=".2" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="320" height="180" fill="url(#${k})"/><rect width="320" height="180" fill="url(#${k}g)"/>
    ${(SCENES[id] || SCENES2[id] || DEFAULT)(a)}
  </svg>`;
}
