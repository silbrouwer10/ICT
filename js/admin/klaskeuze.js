// Eén klaskeuze voor heel beheer. Kies je H1A bij Les, dan staat H1A ook klaar bij Resultaten en Klassen.
import { store } from '../core/store.js';

const SLEUTEL = 'beheer-klas';
export const onthoudKlas = (id) => { if (id) store.set(SLEUTEL, id); };

/** De klas waar je het laatst mee bezig was, anders de eerste klas met leerlingen. */
export async function startKlas(klassen, leerlingenVan) {
  const vorige = store.get(SLEUTEL);
  if (klassen.some((k) => k.id === vorige)) return vorige;
  for (const k of klassen) if ((await leerlingenVan(k.id)).length) return k.id;
  return klassen[0]?.id || null;
}
