// XP, levels en badges. Levels groeien rustig: elk level kost iets meer XP dan het vorige.
// Badges belonen nieuwsgierigheid en doorzetten, niet alleen snelheid.

/** XP die nodig is om level n te bereiken (level 1 = 0 XP). */
export const xpForLevel = (n) => Math.round(50 * (n - 1) * (n + 2) / 2);

export function levelInfo(xp = 0) {
  let level = 1;
  while (xp >= xpForLevel(level + 1)) level += 1;
  const from = xpForLevel(level);
  const to = xpForLevel(level + 1);
  return { level, xp, from, to, progress: (xp - from) / (to - from) };
}

export const BADGES = {
  'eerste-stap':  { label: 'Eerste stap',   uitleg: 'Je eerste missie gespeeld.',                       icoon: 'compass',         kleur: '--c-cyan' },
  'doorzetter':   { label: 'Doorzetter',    uitleg: 'Een level gehaald na drie of meer pogingen.',      icoon: 'flame',           kleur: '--c-coral' },
  'ontdekker':    { label: 'Ontdekker',     uitleg: 'Drie verschillende modules geprobeerd.',           icoon: 'radar',           kleur: '--c-violet' },
  'meester':      { label: 'Meester',       uitleg: 'Een Master-level met drie sterren.',               icoon: 'trophy',          kleur: '--c-amber' },
  'reflecteerder':{ label: 'Reflecteerder', uitleg: 'Vijf exit-tickets ingevuld.',                      icoon: 'clipboard-check', kleur: '--c-volt' },
  'streak-3':     { label: 'Drie op rij',   uitleg: 'Drie dagen achter elkaar actief.',                 icoon: 'zap',             kleur: '--c-amber' },
  'wereldreiziger':{ label: 'Wereldreiziger', uitleg: 'Drie web-missies gehaald op het echte internet.', icoon: 'globe',          kleur: '--c-cyan' },
  'maker':        { label: 'Maker',         uitleg: 'Iets gemaakt in het Maaklab en een uitdaging gehaald.', icoon: 'pencil',    kleur: '--c-coral' },
  'stylist':      { label: 'Stylist',       uitleg: 'Je avatar voor het eerst aangepast.',              icoon: 'sparkles',        kleur: '--c-coral' },
};

/**
 * Welke badges horen bij deze stand? Pure functie, zodat client en (later) server hetzelfde rekenen.
 * @param {{progress: Array, streakDays: number, exitCount?: number, avatarChanged?: boolean}} s
 */
export function earnedBadges(s) {
  const out = new Set();
  const p = s.progress || [];
  const get = (r, a, b) => r[a] ?? r[b];
  if (p.length) out.add('eerste-stap');
  if (p.some((r) => !/^(maak|missie|film)-/.test(get(r, 'moduleId', 'module_id')) && get(r, 'attempts', 'attempts') >= 3 && get(r, 'stars', 'stars') > 0)) out.add('doorzetter');
  if (new Set(p.map((r) => get(r, 'moduleId', 'module_id'))).size >= 3) out.add('ontdekker');
  if (p.some((r) => r.level === 'master' && r.stars === 3)) out.add('meester');
  if ((s.exitCount || 0) >= 5) out.add('reflecteerder');
  if ((s.streakDays || 0) >= 3) out.add('streak-3');
  const af = (soort) => p.filter((r) => String(get(r, 'moduleId', 'module_id')).startsWith(soort) && r.stars > 0).length;
  if (af('missie-') >= 3) out.add('wereldreiziger');
  if (af('maak-') >= 1) out.add('maker');
  if (s.avatarChanged) out.add('stylist');
  return [...out];
}
