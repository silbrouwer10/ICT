// Covers voor de web-missies en het Maaklab. Zelfde opzet als covers.js: palet + scène van 320 bij 180.
const W = '#fff';
export const PALET2 = {
  'missie-kabeljacht':      ['#0b6fa4', '#04182b', '#7af0c8'],
  'missie-tijdmachine':     ['#8a5a2b', '#24120a', '#ffd76a'],
  'missie-kleurenkeurder':  ['#c13c8c', '#2a0d2e', '#ffd43b'],
  'missie-tekenduel':       ['#2f7de0', '#0c1e45', '#ffd43b'],
  'missie-echt-gezicht':    ['#6b4bd8', '#170f3a', '#ff9ec7'],
  'missie-leer-computer':   ['#1d8f7c', '#06252a', '#ffd76a'],
  'missie-chipbouwer':      ['#2e7d46', '#07210f', '#c6f432'],
  'missie-doolhof':         ['#c4622d', '#2c1010', '#ffe08a'],
  'missie-website-co2':     ['#4d9a3a', '#0d2a16', '#d8f7a0'],
  'missie-link-lab':        ['#b83a4b', '#260c1c', '#7fe3ff'],
  'missie-scratch-keuring': ['#e08a1e', '#32150a', '#ffffff'],
  'maak-pixels':            ['#d6457f', '#260b2c', '#ffd43b'],
  'maak-beats':             ['#5b3fd6', '#110a33', '#3ddcff'],
  'maak-website':           ['#1f79c9', '#081c3a', '#c6f432'],
};
const PIX = ['..x..x..', '.xxxxxx.', 'xxoxxoxx', 'xxxxxxxx', 'xooooxxx', '.xxxxxx.', '..x..x..'];
export const SCENES2 = {
  'missie-kabeljacht': (a) => `
    <path d="M0 62q40-14 80 0t80 0 80 0 80 0v118H0z" fill="#04182b" opacity=".55"/><path d="M0 40h70l18 30H0zM320 30h-60l-26 40h86z" fill="#2f9e6b"/>
    <path d="M62 62C70 170 120 150 160 146s96 14 104-84" fill="none" stroke="#04182b" stroke-width="12" stroke-linecap="round"/><path d="M62 62C70 170 120 150 160 146s96 14 104-84" fill="none" stroke="${a}" stroke-width="5" stroke-dasharray="14 12" class="cv-flow" stroke-linecap="round"/>
    <g class="cv-float"><path d="M130 96c14-18 44-18 58 0-14 18-44 18-58 0zM130 96l-16-11v22z" fill="#ffb547"/><circle cx="172" cy="92" r="3.5" fill="#04182b"/></g><circle cx="62" cy="58" r="9" fill="${W}"/><circle cx="264" cy="58" r="9" fill="${W}"/>`,
  'missie-tijdmachine': (a) => `
    <g class="cv-float"><rect x="66" y="26" width="188" height="118" rx="8" fill="#d9d2c0"/><rect x="66" y="26" width="188" height="18" rx="8" fill="#2b4fa8"/><path d="M80 60h70M80 72h54M80 84h62" stroke="#2b4fa8" stroke-width="5"/><rect x="168" y="56" width="70" height="46" fill="#fff" stroke="#8a5a2b" stroke-width="3"/><path d="M80 122h158" stroke="#c33" stroke-width="7" stroke-dasharray="10 5"/></g>
    <circle cx="246" cy="126" r="38" fill="#24120a" stroke="${a}" stroke-width="7"/><path d="M246 104v22l-16 10" stroke="${W}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  'missie-kleurenkeurder': (a) => `
    <rect x="40" y="36" width="112" height="108" rx="14" fill="${W}"/><text x="96" y="110" text-anchor="middle" font-family="Space Grotesk, sans-serif" font-weight="700" font-size="58" fill="${a}">Aa</text>
    <rect x="168" y="36" width="112" height="108" rx="14" fill="#2a0d2e"/><text x="224" y="110" text-anchor="middle" font-family="Space Grotesk, sans-serif" font-weight="700" font-size="58" fill="${a}">Aa</text>
    <circle cx="152" cy="144" r="19" fill="#ff6b6b"/><path d="m145 137 14 14m0-14-14 14" stroke="${W}" stroke-width="5" stroke-linecap="round"/><g class="cv-float"><circle cx="280" cy="144" r="19" fill="#4fd18a"/><path d="m271 144 7 7 12-14" stroke="${W}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  'missie-tekenduel': (a) => `
    <rect x="46" y="28" width="150" height="124" rx="10" fill="${W}"/><g fill="none" stroke="#0c1e45" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><circle cx="84" cy="116" r="19"/><circle cx="154" cy="116" r="19"/><path d="m84 116 22-42h32l16 42M106 74l16 42h-38M138 74l-16 42M100 66h16"/></g>
    <g class="cv-float"><path d="m184 118 66-78 22 18-66 78-26 8z" fill="${a}"/><path d="m184 118 22 18-26 8z" fill="#f3d9b0"/></g><text x="262" y="142" font-family="Space Grotesk, sans-serif" font-weight="700" font-size="54" fill="${W}">?</text>`,
  'missie-echt-gezicht': (a) => `
    ${[96, 224].map((x, i) => `<g><rect x="${x - 50}" y="26" width="100" height="128" rx="14" fill="${i ? '#241a55' : '#ece7ff'}"/><path d="M${x - 34} 154c0-34 68-34 68 0z" fill="${i ? a : '#7c5cff'}"/><circle cx="${x}" cy="84" r="28" fill="${i ? '#8d7be8' : '#e9b48f'}"/><path d="M${x - 29} 82c-4-46 62-46 58 0-10-16-40-20-58 0z" fill="${i ? '#3ddcff' : '#5a3420'}"/><circle cx="${x - 10}" cy="86" r="3.5" fill="#170f3a"/><circle cx="${x + 10}" cy="86" r="3.5" fill="#170f3a"/><path d="M${x - 9} 98q9 8 18 0" stroke="#170f3a" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>`).join('')}
    <g class="cv-glitch" fill="${a}"><rect x="180" y="70" width="60" height="6"/><rect x="206" y="104" width="62" height="6"/></g>`,
  'missie-leer-computer': (a) => `
    <g class="cv-float"><rect x="116" y="30" width="88" height="88" rx="44" fill="${W}"/><circle cx="160" cy="74" r="28" fill="#06252a"/><circle cx="160" cy="74" r="13" fill="${a}"/><path d="M138 118h44l10 26h-64z" fill="${W}"/></g>
    <rect x="28" y="54" width="62" height="62" rx="12" fill="${a}"/><path d="m44 100 28-30" stroke="#06252a" stroke-width="9" stroke-linecap="round"/><rect x="230" y="54" width="62" height="62" rx="12" fill="#ff9ec7"/><g stroke="#06252a" stroke-width="6" fill="none"><circle cx="250" cy="100" r="7"/><circle cx="272" cy="100" r="7"/><path d="m254 94 14-26M268 94l-14-26" stroke-linecap="round"/></g>`,
  'missie-chipbouwer': (a) => `
    <g stroke="${a}" stroke-width="5" fill="none">${[52, 76, 100, 124].map((y) => `<path d="M${40} ${y}h64M216 ${y}h64" class="cv-flow" stroke-dasharray="14 12"/>`).join('')}</g>
    <g class="cv-float"><rect x="100" y="30" width="120" height="120" rx="14" fill="#07210f" stroke="${a}" stroke-width="5"/><path d="M134 64h22a26 26 0 0 1 0 52h-22z" fill="${W}"/><circle cx="191" cy="90" r="8" fill="${a}"/></g>`,
  'missie-doolhof': (a) => `
    <path d="M70 26h180v128H70z" fill="#2c1010"/><path d="M96 140V58h50v52h34V52h46v58" fill="none" stroke="${a}" stroke-width="22" stroke-linejoin="round" stroke-linecap="round"/><path d="M96 140V58h50v52h34V52h46v58" fill="none" stroke="#c4622d" stroke-width="3" stroke-dasharray="8 8" class="cv-flow"/>
    <g class="cv-float"><path d="M96 124c-16-18-13-34 0-34s16 16 0 34z" fill="#3ddcff"/><circle cx="96" cy="103" r="5" fill="${W}"/></g><circle cx="226" cy="110" r="10" fill="#4fd18a"/>`,
  'missie-website-co2': (a) => `
    <rect x="70" y="48" width="180" height="104" rx="12" fill="${W}"/><path d="M70 60a12 12 0 0 1 12-12h156a12 12 0 0 1 12 12v8H70z" fill="#0d2a16"/><rect x="86" y="82" width="70" height="52" rx="6" fill="#c9e7bd"/><path d="M170 88h60M170 102h46M170 116h54" stroke="#9bbf8d" stroke-width="7" stroke-linecap="round"/>
    <g class="cv-float"><path d="M176 58c-24 0-26-26-6-28 4-20 34-18 36 0 22 0 20 28 0 28z" fill="${a}"/><text x="189" y="52" text-anchor="middle" font-family="Space Grotesk, sans-serif" font-weight="700" font-size="15" fill="#0d2a16">CO2</text></g><path d="M118 124c-18-4-20-26 0-34 18 12 16 32 0 34zm0 8v-26" fill="#4d9a3a" stroke="#0d2a16" stroke-width="3"/>`,
  'missie-link-lab': (a) => `
    <rect x="40" y="34" width="150" height="66" rx="16" fill="${W}"/><path d="M62 100v20l22-20z" fill="${W}"/><path d="M58 54h108" stroke="#d6cbd2" stroke-width="8" stroke-linecap="round"/><path d="M58 76h84" stroke="#2b6fe0" stroke-width="8" stroke-linecap="round"/>
    <g class="cv-float"><rect x="190" y="70" width="84" height="70" rx="20" fill="${a}"/><rect x="202" y="84" width="60" height="32" rx="12" fill="#260c1c"/><circle cx="220" cy="100" r="6" fill="${W}"/><circle cx="244" cy="100" r="6" fill="${W}"/><path d="M232 70V54" stroke="${a}" stroke-width="6"/><circle cx="232" cy="50" r="7" fill="${a}"/><circle cx="168" cy="116" r="22" fill="none" stroke="${a}" stroke-width="8"/><path d="m184 132 14 12" stroke="${a}" stroke-width="10" stroke-linecap="round"/></g>`,
  'missie-scratch-keuring': () => `
    <g class="cv-float">${[['#ffbf00', 34, 96, 0], ['#4c97ff', 66, 128, 0], ['#ffab19', 98, 112, 0], ['#59c059', 130, 84, 18]].map(([k, y, w, x]) => `<path d="M${70 + x} ${y}h12l5 6h14l5-6h${w}a6 6 0 0 1 6 6v18a6 6 0 0 1-6 6H${106 + x}l-5 6h-14l-5-6h-12z" fill="${k}" stroke="#000" stroke-opacity=".2" stroke-width="2"/>`).join('')}</g>
    <circle cx="244" cy="118" r="38" fill="#fff"/><path d="m226 118 13 14 24-28" stroke="#2f9e6b" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  'maak-pixels': (a) => `<g class="cv-float">${PIX.map((r, y) => [...r].map((c, x) => (c === '.' ? '' : `<rect x="${96 + x * 16}" y="${32 + y * 16}" width="16.4" height="16.4" fill="${c === 'x' ? a : '#260b2c'}"/>`)).join('')).join('')}</g>${[0, 1, 2, 3].map((i) => `<rect x="${264}" y="${32 + i * 30}" width="24" height="24" rx="5" fill="${['#3ddcff', '#c6f432', '#fff', '#ff6b6b'][i]}"/>`).join('')}`,
  'maak-beats': (a) => [0, 1, 2, 3].map((y) => Array.from({ length: 8 }, (_, x) => `<rect x="${38 + x * 31}" y="${34 + y * 30}" width="25" height="23" rx="6" fill="${(x * (y + 2) + y) % 4 === 0 ? [a, '#ff5fa8', '#ffd43b', '#c6f432'][y] : '#fff'}" ${(x * (y + 2) + y) % 4 === 0 ? 'class="cv-pulse" style="animation-delay:' + x * 0.15 + 's"' : 'opacity=".14"'}/>`).join('')).join(''),
  'maak-website': (a) => `
    <rect x="34" y="34" width="122" height="112" rx="10" fill="#081c3a"/><g font-family="JetBrains Mono, monospace" font-weight="700" font-size="15"><text x="46" y="60" fill="${a}">&lt;h1&gt;</text><text x="60" y="82" fill="${W}">Hoi!</text><text x="46" y="104" fill="${a}">&lt;/h1&gt;</text><text x="46" y="128" fill="#ff9ec7">&lt;img&gt;</text></g>
    <g class="cv-float"><rect x="170" y="34" width="118" height="112" rx="10" fill="${W}"/><text x="182" y="66" font-family="Space Grotesk, sans-serif" font-weight="700" font-size="25" fill="#081c3a">Hoi!</text><rect x="182" y="76" width="94" height="58" rx="6" fill="#3ddcff"/><path d="m182 134 30-34 20 20 14-14 30 28z" fill="#2f9e6b"/><circle cx="256" cy="92" r="8" fill="#ffd43b"/></g>`,
};
