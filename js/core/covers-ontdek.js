// Covers voor de web-missies en het Maaklab. Zelfde opzet als covers.js: palet + scène van 320 bij 180.
const W = '#fff';
export const PALET2 = {
  'plan-de-move': ['#3355d8', '#0d1440', '#ffd43b'],
  'meetcoach': ['#0e7c86', '#062230', '#ffd76a'],
  'webshop-baas': ['#d0561f', '#33100c', '#ffe08a'],
  'focus-modus': ['#4b3bb8', '#120d38', '#7af0c8'],
  'maak-game': ['#7a3bd1', '#1c0b3d', '#c6f432'],
  'maak-app': ['#0f8a78', '#04252a', '#ff9ec7'],
  'maak-render': ['#c9692b', '#2c1220', '#ffd76a'],
  'missie-hobby-cijfers': ['#2b62c4', '#0a1a40', '#c6f432'],
  'missie-algoritme-jacht': ['#7d3f98', '#200d30', '#ffd43b'],
  'missie-beroepenradar': ['#1f8f6b', '#06281f', '#ffd76a'],
  'missie-talentscan': ['#c23f73', '#2f0b22', '#ffe08a'],
  'missie-geluid-zien': ['#38309c', '#0c0830', '#3ddcff'],
  'missie-kleine-letters': ['#5a6b1e', '#1a2008', '#ffd43b'],
  'missie-digitale-klei': ['#a8553a', '#2c100c', '#f3c3a4'],
  'missie-bewegingscoach': ['#0f7fa8', '#04202f', '#c6f432'],
  'missie-stem-van-online': ['#c94a2c', '#300f0c', '#ffd76a'],
  'missie-vrije-beelden': ['#2e8b57', '#0a2616', '#ff9ec7'],
  'missie-wiki-speurder': ['#4b5a78', '#111827', '#ffd43b'],
  'missie-digitale-eerste-hulp': ['#c2354a', '#2b0a16', '#ffffff'],
  'missie-natuurhelper': ['#3f7d2c', '#0f250b', '#ffb547'],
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
  'plan-de-move': (a) => `
    <path d="M70 50h52M160 78v26M198 50h48v66M122 128H70V78" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" class="cv-flow" stroke-dasharray="14 10"/><rect x="28" y="30" width="84" height="40" rx="20" fill="#fff"/><path d="m160 14 44 36-44 36-44-36z" fill="${a}"/><text x="160" y="63" text-anchor="middle" font-family="Space Grotesk, sans-serif" font-weight="700" font-size="36" fill="#0d1440">?</text>
    <g class="cv-float"><rect x="118" y="106" width="84" height="44" rx="10" fill="#ff9ec7"/><rect x="206" y="112" width="84" height="44" rx="10" fill="#7af0c8"/></g><path d="M44 50h52M134 128h52M222 134h52" stroke="#0d1440" stroke-width="7" stroke-linecap="round" opacity=".7"/>`,
  'meetcoach': (a) => `
    <path d="M44 30v118h238" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M60 128 268 56" stroke="${a}" stroke-width="6" stroke-dasharray="14 10" class="cv-flow" stroke-linecap="round"/>${[[72, 118], [104, 116], [136, 96], [168, 94], [200, 76], [232, 72]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#fff"/>`).join('')}<g class="cv-pulse"><circle cx="216" cy="126" r="11" fill="#ff5a6b"/><circle cx="216" cy="126" r="22" fill="none" stroke="#ff5a6b" stroke-width="5"/></g>`,
  'webshop-baas': (a) => `
    <rect x="66" y="74" width="188" height="80" rx="8" fill="#fff"/><path d="M56 40h208l12 38H44z" fill="${a}"/>${[0, 1, 2, 3].map((i) => `<path d="M${82 + i * 52} 40h26l${i > 1 ? 4 : -2} 38h-26z" fill="#ff5a6b"/>`).join('')}<rect x="86" y="96" width="50" height="58" rx="6" fill="#33100c"/><g class="cv-float"><path d="M168 100h56l8 48h-72z" fill="#d0561f"/><path d="M182 108c0-24 28-24 28 0" fill="none" stroke="#33100c" stroke-width="6" stroke-linecap="round"/></g>`,
  'focus-modus': (a) => `
    <g class="cv-float"><rect x="112" y="16" width="96" height="150" rx="18" fill="#120d38" stroke="#fff" stroke-width="6"/><path d="M182 92a30 30 0 1 1-30-34 24 24 0 0 0 30 34z" fill="${a}"/><path d="M134 138h52" stroke="#fff" stroke-width="8" stroke-linecap="round"/></g>${[[40, 40, '#ff5a6b'], [34, 104, '#ffd43b'], [228, 56, '#3ddcff'], [226, 118, '#ff9ec7']].map(([x, y, k], i) => `<g class="cv-pulse" style="animation-delay:${i * 0.4}s"><rect x="${x}" y="${y}" width="58" height="34" rx="12" fill="${k}"/><path d="M${x + 14} ${y + 17}h30" stroke="#120d38" stroke-width="6" stroke-linecap="round"/></g>`).join('')}`,
  'maak-game': (a) => `
    <path d="M20 150h84v-26h56v26h140v30H20z" fill="#5566c9"/><path d="M20 150h84v-26h56v26h140" fill="none" stroke="#8a98ea" stroke-width="8"/><path d="M172 150l10-22 10 22 10-22 10 22z" fill="#ff5a6b"/><rect x="190" y="78" width="62" height="14" rx="4" fill="#8a98ea"/><g class="cv-float"><rect x="108" y="82" width="34" height="38" rx="8" fill="#ffd43b"/><circle cx="118" cy="98" r="4" fill="#1c0b3d"/><circle cx="132" cy="98" r="4" fill="#1c0b3d"/></g><path d="M276 150V72l34 14-34 14" fill="${a}" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><g class="cv-pulse"><circle cx="208" cy="58" r="9" fill="${a}"/><circle cx="234" cy="58" r="9" fill="${a}"/></g>`,
  'maak-app': (a) => `
    ${[[46, 34, '#fff'], [214, 34, '#fff']].map(([x, y, k]) => `<rect x="${x}" y="${y}" width="66" height="116" rx="12" fill="${k}" opacity=".45"/>`).join('')}<g class="cv-float"><rect x="116" y="16" width="88" height="150" rx="16" fill="#fff" stroke="#04252a" stroke-width="6"/><rect x="130" y="34" width="60" height="40" rx="8" fill="#0f8a78"/><path d="M132 90h56M132 104h38" stroke="#04252a" stroke-width="6" stroke-linecap="round"/><rect x="130" y="120" width="60" height="26" rx="13" fill="${a}"/></g><path d="M208 132h36m-12-12 13 12-13 12" fill="none" stroke="${a}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`,
  'maak-render': (a) => {
    const blok = (x, y, k) => `<path d="m${x} ${y} 28-14 28 14-28 14z" fill="${k[0]}"/><path d="m${x} ${y} 28 14v30l-28-14z" fill="${k[1]}"/><path d="m${x + 56} ${y}-28 14v30l28-14z" fill="${k[2]}"/>`;
    const g = ['#8ee06b', '#4d9a3a', '#2f6b26']; const r = ['#ffd76a', '#e08a1e', '#a85a12'];
    return `<circle cx="262" cy="42" r="20" fill="${a}" class="cv-pulse"/><path d="m92 146 130 10-60 22z" fill="#000" opacity=".3"/><g class="cv-float">${blok(104, 84, g)}${blok(160, 84, g)}${blok(132, 98, g)}${blok(132, 68, r)}${blok(132, 38, ['#fff', '#cfd6ff', '#9aa6e8'])}</g>`;
  },
  'missie-hobby-cijfers': (a) => `${[[56, 60], [100, 96], [144, 44], [188, 116], [232, 78]].map(([x, h], i) => `<rect x="${x}" y="${152 - h}" width="32" height="${h}" rx="6" fill="${i === 3 ? a : '#fff'}" ${i === 3 ? '' : 'opacity=".8"'}/>`).join('')}<path d="M40 154h240" stroke="#fff" stroke-width="6" stroke-linecap="round"/><g class="cv-float" fill="${a}"><path d="M204 8l6 13 14 1-11 9 4 14-13-8-13 8 4-14-11-9 14-1z"/></g>`,
  'missie-algoritme-jacht': (a) => `
    <path d="M58 60h204L160 18z" fill="#fff"/><path d="M58 146h204" stroke="#fff" stroke-width="14"/>${[78, 122, 166, 210].map((x) => `<rect x="${x}" y="70" width="28" height="64" fill="#fff" opacity=".85"/>`).join('')}<g class="cv-float"><circle cx="196" cy="98" r="34" fill="#200d30" stroke="${a}" stroke-width="9"/><path d="m221 123 28 28" stroke="${a}" stroke-width="13" stroke-linecap="round"/><path d="m186 86-12 12 12 12m20-24 12 12-12 12" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  'missie-beroepenradar': (a) => `
    <g fill="none" stroke="#fff" stroke-width="4" opacity=".6"><circle cx="160" cy="92" r="70"/><circle cx="160" cy="92" r="44"/><circle cx="160" cy="92" r="18"/></g><path d="M160 92 214 47a70 70 0 0 1 14 27z" fill="${a}" opacity=".8" class="cv-pulse"/><g class="cv-float"><rect x="84" y="66" width="50" height="38" rx="8" fill="${a}"/><path d="M98 66v-8h22v8M84 84h50" fill="none" stroke="#06281f" stroke-width="5"/><circle cx="200" cy="116" r="19" fill="#fff"/><path d="M191 116h18M200 107v18" stroke="#c2354a" stroke-width="7"/></g>`,
  'missie-talentscan': (a) => `
    <path d="m160 20 68 50-26 80h-84L92 70z" fill="none" stroke="#fff" stroke-width="5" opacity=".6"/><path d="m160 52 34 26-13 40h-42l-13-40z" fill="none" stroke="#fff" stroke-width="4" opacity=".5"/><path class="cv-float" d="m160 32 48 44-20 58-60-4-12-46z" fill="${a}" fill-opacity=".75" stroke="${a}" stroke-width="5" stroke-linejoin="round"/>${[[160, 20], [228, 70], [202, 150], [118, 150], [92, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#fff"/>`).join('')}`,
  'missie-geluid-zien': (a) => Array.from({ length: 19 }, (_, i) => { const y = 90 - Math.sin(i / 2.4) * 34; return `<rect x="${36 + i * 13.4}" y="${y - 8}" width="10" height="18" rx="4" fill="#ffd43b"/><rect x="${36 + i * 13.4}" y="${y + 18}" width="10" height="12" rx="4" fill="#ff5fa8"/><rect x="${36 + i * 13.4}" y="${y - 30}" width="10" height="10" rx="4" fill="${a}" class="cv-pulse" style="animation-delay:${i * 0.1}s"/>`; }).join(''),
  'missie-kleine-letters': (a) => `
    <rect x="70" y="16" width="112" height="150" rx="8" fill="#fff"/>${Array.from({ length: 11 }, (_, i) => `<path d="M84 ${34 + i * 11}h${i % 3 === 2 ? 52 : 84}" stroke="#9aa07a" stroke-width="4"/>`).join('')}<g class="cv-float">${['A', 'C', 'E'].map((l, i) => `<rect x="196" y="${22 + i * 46}" width="42" height="38" rx="10" fill="${['#4fd18a', a, '#ff5a6b'][i]}"/><text x="217" y="${50 + i * 46}" text-anchor="middle" font-family="Space Grotesk, sans-serif" font-weight="700" font-size="27" fill="#1a2008">${l}</text>`).join('')}</g>`,
  'missie-digitale-klei': (a) => `
    <path d="M100 156h120l-14-20h-92z" fill="#fff"/><g class="cv-float"><path d="M112 134c-22-40-8-96 48-98 58 0 70 60 46 98z" fill="${a}"/><path d="M122 54 108 22l36 18M196 54l16-32-36 16" fill="${a}"/><path d="M134 84q8-8 16 0M172 84q8-8 16 0M146 106q14 14 28 0" stroke="#2c100c" stroke-width="6" fill="none" stroke-linecap="round"/></g><path d="m262 36-38 44" stroke="#ffd43b" stroke-width="11" stroke-linecap="round"/><path d="m226 74-9 16" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`,
  'missie-bewegingscoach': (a) => `
    <rect x="66" y="14" width="188" height="152" rx="14" fill="#04202f"/><g class="cv-float"><path d="M160 62v44M160 66l-36-14-10-26M160 66l34 10 24-20M160 106l-28 18 2 32M160 106l34 12 22 26" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="160" cy="42" r="14" fill="#fff"/>${[[160, 66], [124, 52], [114, 26], [194, 76], [218, 56], [160, 106], [132, 124], [134, 156], [194, 118], [216, 144]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${a}"/>`).join('')}</g>`,
  'missie-stem-van-online': (a) => `
    <g class="cv-float"><path d="M84 78 184 34v96L84 100z" fill="#fff"/><rect x="62" y="74" width="30" height="30" rx="8" fill="${a}"/><path d="M98 104l12 40h20l-10-34" fill="${a}"/></g>${[0, 1, 2].map((i) => `<path d="M${200 + i * 20} ${62 - i * 14}q${16 + i * 6} ${24 + i * 10} 0 ${48 + i * 24}" fill="none" stroke="${a}" stroke-width="8" stroke-linecap="round" class="cv-pulse" style="animation-delay:${i * 0.2}s"/>`).join('')}`,
  'missie-vrije-beelden': (a) => `
    <rect x="52" y="44" width="120" height="96" rx="8" fill="#fff" transform="rotate(-7 112 92)"/><g class="cv-float"><rect x="104" y="30" width="140" height="112" rx="8" fill="#fff"/><rect x="114" y="40" width="120" height="76" fill="#3d8bff"/><path d="m114 116 34-42 24 26 18-18 44 34z" fill="#0a2616"/><circle cx="204" cy="60" r="10" fill="#ffd43b"/></g><circle cx="246" cy="134" r="28" fill="${a}"/><text x="246" y="144" text-anchor="middle" font-family="Space Grotesk, sans-serif" font-weight="700" font-size="25" fill="#0a2616">CC</text>`,
  'missie-wiki-speurder': (a) => `
    <rect x="58" y="22" width="150" height="138" rx="8" fill="#fff"/>${[0, 1, 2, 3, 4].map((i) => `<circle cx="78" cy="${44 + i * 24}" r="7" fill="${i === 2 ? '#ff5a6b' : '#4b5a78'}"/><path d="M94 ${44 + i * 24}h${[90, 64, 78, 96, 54][i]}" stroke="${i === 2 ? '#ff5a6b' : '#b9c1d1'}" stroke-width="8" stroke-linecap="round"/>`).join('')}<g class="cv-float"><circle cx="222" cy="92" r="36" fill="#111827" stroke="${a}" stroke-width="8"/><path d="M222 70v22l16 12" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  'missie-digitale-eerste-hulp': (a) => `
    <g class="cv-float"><path d="M130 48V34h60v14" fill="none" stroke="${a}" stroke-width="9" stroke-linejoin="round"/><rect x="76" y="48" width="168" height="104" rx="16" fill="${a}"/><path d="M160 72v56M132 100h56" stroke="#c2354a" stroke-width="20" stroke-linecap="round"/></g><path d="M22 100h30l10-24 14 0" fill="none" stroke="#ff9ec7" stroke-width="6" stroke-linecap="round" class="cv-pulse"/><path d="M298 100h-30l-10 24-8 0" fill="none" stroke="#ff9ec7" stroke-width="6" stroke-linecap="round" class="cv-pulse"/>`,
  'missie-natuurhelper': (a) => `
    <path d="M0 140q80-30 160-8t160-10v58H0z" fill="#0f250b"/><g class="cv-float"><path d="M124 142c-10-46 8-70 36-70s46 24 36 70z" fill="${a}"/><path d="M122 84 112 44l32 24M198 84l10-40-32 24" fill="${a}"/><path d="M160 130c-22 0-28-24-18-34h36c10 10 4 34-18 34z" fill="#fff"/><circle cx="142" cy="92" r="6" fill="#0f250b"/><circle cx="178" cy="92" r="6" fill="#0f250b"/><path d="M152 108h16l-8 9z" fill="#0f250b"/></g><path d="M70 60V30h34M250 60V30h-34M70 126v28h34M250 126v28h-34" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`,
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
