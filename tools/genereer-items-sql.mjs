// Zet de items uit js/core/catalog.js in supabase/schema.sql (tussen BEGIN items en END items),
// zodat de database dezelfde items, zeldzaamheden en vrijspeel-regels kent als de site.
//
//   node tools/genereer-items-sql.mjs           schrijft het blok bij
//   node tools/genereer-items-sql.mjs --check   faalt als het blok niet klopt (gebruikt in CI)

import { readFileSync, writeFileSync } from 'node:fs';
import { ITEMS } from '../js/core/catalog.js';

const FILE = new URL('../supabase/schema.sql', import.meta.url);
const BEGIN = '-- BEGIN items';
const END = '-- END items';

const q = (v) => `'${String(v).replace(/'/g, "''")}'`;
const rows = ITEMS.map((i) =>
  `  (${q(i.id)}, ${q(i.slot)}, ${q(i.zeldzaamheid)}, ${Boolean(i.start)}, ${i.level ?? 'null'}, ${Boolean(i.box)})`);
const block = [
  'insert into public.items (id, slot, rarity, start, unlock_level, in_box) values',
  rows.join(',\n'),
  'on conflict (id) do update set slot = excluded.slot, rarity = excluded.rarity, start = excluded.start,',
  '  unlock_level = excluded.unlock_level, in_box = excluded.in_box;',
  `delete from public.items where id not in (${ITEMS.map((i) => q(i.id)).join(', ')});`,
].join('\n');

const sql = readFileSync(FILE, 'utf8');
const a = sql.indexOf(BEGIN);
const b = sql.indexOf(END);
if (a < 0 || b < a) { console.error('Markers BEGIN items / END items niet gevonden in schema.sql'); process.exit(1); }
const head = sql.slice(0, sql.indexOf('\n', a) + 1);
const next = `${head}${block}\n${sql.slice(b)}`;

if (process.argv.includes('--check')) {
  if (next !== sql) { console.error('schema.sql loopt achter op catalog.js. Draai: node tools/genereer-items-sql.mjs'); process.exit(1); }
  console.log(`items in schema.sql kloppen (${ITEMS.length} items)`);
} else {
  writeFileSync(FILE, next);
  console.log(`${ITEMS.length} items geschreven naar supabase/schema.sql`);
}
