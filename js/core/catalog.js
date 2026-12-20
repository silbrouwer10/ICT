// Catalogus van alle avatar-onderdelen: figuren, skins, extra's en achtergronden.
// Geen mensen, geen huidskleur of gender: alleen figuren (robots, dieren, wezens) en skins.
//
// Elk item komt op één manier vrij:
//   start: true   iedereen heeft het meteen
//   level: n      vrij vanaf level n
//   box: true     alleen uit een lootbox (kans hangt af van zeldzaamheid)
//
// De database (supabase/schema.sql, tabel items) gebruikt dezelfde ids. Na een wijziging hier:
//   node tools/genereer-items-sql.mjs   (werkt het blok in schema.sql bij)

export const SLOTS = [
  { id: 'figuur', label: 'Figuren' },
  { id: 'skin', label: 'Skins' },
  { id: 'extra', label: "Extra's" },
  { id: 'achtergrond', label: 'Achtergronden' },
];

export const ZELDZAAMHEID = {
  gewoon:       { label: 'Gewoon',       kans: 60, kleur: '#a3a8c7' },
  zeldzaam:     { label: 'Zeldzaam',     kans: 27, kleur: '#3ddcff' },
  episch:       { label: 'Episch',       kans: 10, kleur: '#b18cff' },
  legendarisch: { label: 'Legendarisch', kans: 3,  kleur: '#ffb547' },
};

export const LOOTBOX_PRIJS = 100;
/** Eén rondje in de arcade (gratis tijdens speeltijd van de docent). */
export const ARCADE_PRIJS = 15;

export const ITEMS = [
  // ---------- figuren
  { id: 'bot',    slot: 'figuur', naam: 'Bit-bot',      zeldzaamheid: 'gewoon',       start: true },
  { id: 'blob',   slot: 'figuur', naam: 'Slijmie',      zeldzaamheid: 'gewoon',       start: true },
  { id: 'astro',  slot: 'figuur', naam: 'Astro',        zeldzaamheid: 'gewoon',       start: true },
  { id: 'paard',  slot: 'figuur', naam: 'Pixelpony',    zeldzaamheid: 'zeldzaam',     level: 2 },
  { id: 'vos',    slot: 'figuur', naam: 'Mecha-vos',    zeldzaamheid: 'zeldzaam',     level: 4 },
  { id: 'uil',    slot: 'figuur', naam: 'Nachtuil',     zeldzaamheid: 'zeldzaam',     level: 6 },
  { id: 'spook',  slot: 'figuur', naam: 'Glitchspook',  zeldzaamheid: 'zeldzaam',     box: true },
  { id: 'kat',    slot: 'figuur', naam: 'Ninjakat',     zeldzaamheid: 'episch',       box: true },
  { id: 'kubus',  slot: 'figuur', naam: 'Kubus',        zeldzaamheid: 'episch',       box: true },
  { id: 'draak',  slot: 'figuur', naam: 'Minidraak',    zeldzaamheid: 'legendarisch', box: true },

  // ---------- skins (kleur 1, kleur 2, patroon)
  { id: 'violet',  slot: 'skin', naam: 'Violet',     zeldzaamheid: 'gewoon', start: true, c: ['#7c5cff', '#4b2fd6'] },
  { id: 'cyaan',   slot: 'skin', naam: 'Cyaan',      zeldzaamheid: 'gewoon', start: true, c: ['#3ddcff', '#1279b8'] },
  { id: 'volt',    slot: 'skin', naam: 'Volt',       zeldzaamheid: 'gewoon', start: true, c: ['#c6f432', '#5d8f0e'] },
  { id: 'koraal',  slot: 'skin', naam: 'Koraal',     zeldzaamheid: 'gewoon', level: 2, c: ['#ff6b6b', '#b8325a'] },
  { id: 'amber',   slot: 'skin', naam: 'Amber',      zeldzaamheid: 'gewoon', level: 3, c: ['#ffb547', '#d9620b'] },
  { id: 'mint',    slot: 'skin', naam: 'Mint',       zeldzaamheid: 'gewoon', box: true, c: ['#7af0c8', '#1f9e86'] },
  { id: 'roze',    slot: 'skin', naam: 'Bubbelgom',  zeldzaamheid: 'gewoon', box: true, c: ['#ff8ad8', '#c2409e'] },
  { id: 'oceaan',  slot: 'skin', naam: 'Oceaan',     zeldzaamheid: 'gewoon', box: true, c: ['#2f6bff', '#0b2a7a'] },
  { id: 'lava',    slot: 'skin', naam: 'Lava',       zeldzaamheid: 'gewoon', box: true, c: ['#ff5a1f', '#6b0f0f'] },
  { id: 'neon-strepen', slot: 'skin', naam: 'Neonstrepen', zeldzaamheid: 'zeldzaam', box: true, c: ['#16182e', '#c6f432'], patroon: 'strepen' },
  { id: 'snoep',   slot: 'skin', naam: 'Snoepstip',  zeldzaamheid: 'zeldzaam', box: true, c: ['#ffd1ec', '#ff5fa8'], patroon: 'stippen' },
  { id: 'camo',    slot: 'skin', naam: 'Camo',       zeldzaamheid: 'zeldzaam', box: true, c: ['#5f7d3a', '#2e3f1c'], patroon: 'camo' },
  { id: 'galaxy',  slot: 'skin', naam: 'Galaxy',     zeldzaamheid: 'episch',   box: true, c: ['#2a1063', '#0a0c16'], patroon: 'sterren' },
  { id: 'holo',    slot: 'skin', naam: 'Holo',       zeldzaamheid: 'episch',   box: true, c: ['#8ef6ff', '#f59bff'], patroon: 'holo' },
  { id: 'goud',    slot: 'skin', naam: 'Goud',       zeldzaamheid: 'legendarisch', box: true, c: ['#ffd76a', '#b07a10'], patroon: 'glans' },

  // ---------- extra's
  { id: 'geen',        slot: 'extra', naam: 'Niets',        zeldzaamheid: 'gewoon', start: true },
  { id: 'koptelefoon', slot: 'extra', naam: 'Koptelefoon',  zeldzaamheid: 'gewoon', start: true },
  { id: 'pet',         slot: 'extra', naam: 'Pet',          zeldzaamheid: 'gewoon', level: 2 },
  { id: 'vizier',      slot: 'extra', naam: 'Vizier',       zeldzaamheid: 'gewoon', level: 3 },
  { id: 'bloem',       slot: 'extra', naam: 'Bloem',        zeldzaamheid: 'gewoon', box: true },
  { id: 'sjaal',       slot: 'extra', naam: 'Sjaal',        zeldzaamheid: 'gewoon', box: true },
  { id: 'ster',        slot: 'extra', naam: 'Sterantenne',  zeldzaamheid: 'gewoon', box: true },
  { id: 'halo',        slot: 'extra', naam: 'Halo',         zeldzaamheid: 'zeldzaam', box: true },
  { id: 'hoorns',      slot: 'extra', naam: 'Hoorntjes',    zeldzaamheid: 'zeldzaam', box: true },
  { id: 'vleugels',    slot: 'extra', naam: 'Vleugels',     zeldzaamheid: 'episch', box: true },
  { id: 'kroon',       slot: 'extra', naam: 'Kroon',        zeldzaamheid: 'legendarisch', box: true },

  // ---------- achtergronden
  { id: 'bg-violet',  slot: 'achtergrond', naam: 'Paars',         zeldzaamheid: 'gewoon', start: true, c: ['#2a1f66', '#120d33'] },
  { id: 'bg-zee',     slot: 'achtergrond', naam: 'Diepzee',       zeldzaamheid: 'gewoon', start: true, c: ['#0f3550', '#061826'] },
  { id: 'bg-gras',    slot: 'achtergrond', naam: 'Grasveld',      zeldzaamheid: 'gewoon', level: 2, c: ['#1f5a37', '#0b2617'], motief: 'strepen' },
  { id: 'bg-nacht',   slot: 'achtergrond', naam: 'Sterrennacht',  zeldzaamheid: 'gewoon', level: 5, c: ['#151a45', '#04050f'], motief: 'sterren' },
  { id: 'bg-zon',     slot: 'achtergrond', naam: 'Zonsondergang', zeldzaamheid: 'gewoon', box: true, c: ['#ff8a5c', '#7a2a7a'] },
  { id: 'bg-stadion', slot: 'achtergrond', naam: 'Stadionlicht',  zeldzaamheid: 'zeldzaam', box: true, c: ['#1d2a5c', '#070a1c'], motief: 'spots' },
  { id: 'bg-grid',    slot: 'achtergrond', naam: 'Cybergrid',     zeldzaamheid: 'episch', box: true, c: ['#1a0b33', '#05020d'], motief: 'grid' },
  { id: 'bg-aurora',  slot: 'achtergrond', naam: 'Noorderlicht',  zeldzaamheid: 'episch', box: true, c: ['#0b3b4f', '#120a33'], motief: 'aurora' },
  { id: 'bg-vuurwerk',slot: 'achtergrond', naam: 'Vuurwerk',      zeldzaamheid: 'legendarisch', box: true, c: ['#1a0f2e', '#05030a'], motief: 'vuurwerk' },
];

export const itemById = new Map(ITEMS.map((i) => [i.id, i]));
export const DEFAULT_AVATAR = { figuur: 'bot', skin: 'violet', extra: 'geen', achtergrond: 'bg-violet' };

/** Heeft deze leerling het item? */
export function isUnlocked(item, { level = 1, inventory = [] } = {}) {
  if (!item) return false;
  if (item.start) return true;
  if (item.level) return level >= item.level;
  return inventory.includes(item.id);
}

/** Hoe kom je eraan? Voor de tekst bij een vergrendeld item. */
export function unlockHint(item) {
  if (item.start) return 'Heb je al';
  if (item.level) return `Vrij op level ${item.level}`;
  return `Lootbox · ${ZELDZAAMHEID[item.zeldzaamheid].label}`;
}

/** Maak een geldige avatar: onbekende of niet-vrijgespeelde onderdelen vallen terug op de standaard. */
export function normalizeAvatar(a = {}, owner) {
  const out = {};
  for (const { id: slot } of SLOTS) {
    const item = itemById.get(a?.[slot]);
    out[slot] = item && item.slot === slot && (!owner || isUnlocked(item, owner)) ? item.id : DEFAULT_AVATAR[slot];
  }
  return out;
}

/**
 * Lootbox trekken, precies zoals de database het doet (supabase/schema.sql, student_open_lootbox).
 * Alleen de demo-modus gebruikt dit; in de cloud trekt de server.
 * @returns {{item?: string, rarity?: string, duplicate?: boolean}}
 */
export function rollLootbox(inventory = [], rand = Math.random) {
  const r = rand() * 100;
  const rarity = r < 60 ? 'gewoon' : r < 87 ? 'zeldzaam' : r < 97 ? 'episch' : 'legendarisch';
  const open = ITEMS.filter((i) => i.box && !inventory.includes(i.id));
  const sameRarity = open.filter((i) => i.zeldzaamheid === rarity);
  const pool = sameRarity.length ? sameRarity : open;
  if (!pool.length) return { duplicate: true };
  const item = pool[Math.floor(rand() * pool.length)];
  return { item: item.id, rarity: item.zeldzaamheid };
}
