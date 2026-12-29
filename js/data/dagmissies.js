// Dagmissies: elke dag drie, voor iedereen dezelfde. Zo kun je er in de klas over praten.
// De keuze per dag en de telling staan ook in student_daily() in supabase/schema.sql. Pas ze samen aan
// (tools/check-register.mjs vergelijkt de lijsten). Het laatste cijfer van een id is het doel.
//
// Bewust: een dag missen kost niets, en de missies zijn in één lesuur te halen.

const POEL = [['spellen2', 'nieuw1', 'sterren3'], ['eindeloos1', 'ontdek1', 'pro1'], ['duel1', 'toren1', 'spellen3']];
export const DAGPOEL = POEL;

export const DAGMISSIES = {
  spellen2: { t: 'Speel twee verschillende spellen', ic: 'gamepad-2', naar: '#/spellen' },
  spellen3: { t: 'Speel drie verschillende spellen', ic: 'gamepad-2', naar: '#/spellen' },
  nieuw1: { t: 'Haal een niveau dat je nog niet had', ic: 'trophy', naar: '#/spellen' },
  sterren3: { t: 'Verdien drie nieuwe sterren', ic: 'sparkles', naar: '#/spellen' },
  eindeloos1: { t: 'Speel een spel op Eindeloos', ic: 'rotate-ccw', naar: '#/spellen' },
  ontdek1: { t: 'Doe een web-missie of maak iets', ic: 'compass', naar: '#/ontdek' },
  pro1: { t: 'Haal een ster op Pro of Master', ic: 'flame', naar: '#/spellen' },
  duel1: { t: 'Speel een duel', ic: 'users', naar: '#/duel' },
  toren1: { t: 'Klim in De Datatoren', ic: 'binary', naar: '#/module/datatoren' },
};

/** De drie missies van een dag ('2026-12-24'). Rekent precies zoals de database. */
export function missiesVan(datum) {
  const dag = Math.round((Date.parse(`${datum}T00:00:00Z`) - Date.UTC(2026, 0, 1)) / 864e5); const d = (x) => Math.floor(x / 3);
  return [POEL[0][dag % 3], POEL[1][(d(dag) + dag) % 3], POEL[2][(dag * 2 + d(dag)) % 3]];
}
