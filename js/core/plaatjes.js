// De twaalf geheime plaatjes bij de inlogcode. Een leerling onthoudt er twee, in volgorde.
// De ids moeten gelijk zijn aan public._new_symbols() in supabase/schema.sql.

const T = {
  kat: ['Kat', '#ff9f5a', '<path d="M12 40V16l8 6h8l8-6v24z" fill="#fff"/><circle cx="20" cy="29" r="2.4" fill="#2a1a10"/><circle cx="28" cy="29" r="2.4" fill="#2a1a10"/><path d="m21.500 34 2.500 2.500 2.500-2.500" fill="none" stroke="#2a1a10" stroke-width="2" stroke-linecap="round"/>'],
  raket: ['Raket', '#5b6cff', '<path d="M24 6c8 7 9 17 6 27H18C15 23 16 13 24 6z" fill="#fff"/><circle cx="24" cy="20" r="4" fill="#5b6cff"/><path d="m17 25-6 9 7-1zM31 25l6 9-7-1z" fill="#ffd43b"/><path d="M20 35h8l-4 8z" fill="#ff7a3c"/>'],
  ster: ['Ster', '#7a45d6', '<path d="m24 7 5.200 10.800 11.800 1.600-8.600 8.200 2.100 11.800L24 33.700l-10.500 5.700 2.100-11.800L7 19.400l11.800-1.600z" fill="#ffd43b"/>'],
  ijsje: ['IJsje', '#ff6fa8', '<path d="m15 24 9 19 9-19z" fill="#e0a050"/><circle cx="24" cy="17" r="10.500" fill="#fff"/><circle cx="24" cy="7" r="3.200" fill="#e0283c"/><path d="M14 20q3 5 6 1t6 1 8-3" fill="none" stroke="#ffb3d1" stroke-width="3"/>'],
  bal: ['Bal', '#1fa35c', '<circle cx="24" cy="24" r="16" fill="#fff"/><path d="m24 16 7.600 5.500-2.900 9h-9.400l-2.900-9z" fill="#16182e"/><path d="M24 16V8m7.600 13.500L39 19m-10.300 11.500 4.600 6.500m-14-6.500L14.700 37m1.700-15.500L9 19" stroke="#16182e" stroke-width="2.400"/>'],
  gitaar: ['Gitaar', '#0f8fa8', '<path d="M27 21 39 9l-3-3-12 12" fill="#5a3317"/><path d="M26 16c-4-2-7 0-8 3-1 4-6 2-9 7-3 6 1 14 8 14 6 0 7-5 11-7 5-2 7-6 4-11z" fill="#ffb04a"/><circle cx="20" cy="29" r="4" fill="#5a3317"/>'],
  boom: ['Boom', '#8fd3f4', '<path d="M21 30h6v13h-6z" fill="#7a4a22"/><circle cx="24" cy="15" r="9" fill="#2fae5f"/><circle cx="16" cy="24" r="9" fill="#249a50"/><circle cx="32" cy="24" r="9" fill="#249a50"/>'],
  maan: ['Maan', '#1c2350', '<path d="M31 8a17 17 0 1 0 9 25A14 14 0 0 1 31 8z" fill="#ffe9a3"/><circle cx="36" cy="14" r="1.800" fill="#fff"/><circle cx="41" cy="22" r="1.400" fill="#fff"/>'],
  sleutel: ['Sleutel', '#d63f4c', '<circle cx="16" cy="24" r="9" fill="none" stroke="#ffe27a" stroke-width="6"/><path d="M25 24h17M35 24v8M41 24v6" stroke="#ffe27a" stroke-width="6"/>'],
  kroon: ['Kroon', '#a33bb5', '<path d="M8 36V15l9 8 7-13 7 13 9-8v21z" fill="#ffd43b"/><circle cx="24" cy="29" r="3" fill="#e0283c"/><circle cx="14" cy="30" r="2" fill="#3ddcff"/><circle cx="34" cy="30" r="2" fill="#3ddcff"/>'],
  vis: ['Vis', '#17b8a6', '<path d="M6 24c6-11 20-12 28-2l8-7v18l-8-7c-8 10-22 9-28-2z" fill="#ff8a3c"/><circle cx="14" cy="22" r="2.400" fill="#16182e"/><path d="M22 17q4 7 0 14" fill="none" stroke="#fff" stroke-width="3"/>'],
  cactus: ['Cactus', '#ffc65c', '<path d="M24 8v26M13 18v5a5 5 0 0 0 5 5h6M35 14v6a5 5 0 0 1-5 5h-6" fill="none" stroke="#2a9150" stroke-width="7" stroke-linecap="round"/><path d="M15 34h18l-3 9H18z" fill="#c8562f"/>'],
};

export const PLAATJES = Object.entries(T).map(([id, [naam]]) => ({ id, naam }));
export const plaatjeNaam = (id) => T[id]?.[0] || '';

/** Eén plaatje als SVG. De tekst (alt) zet je er zelf naast of in aria-label. */
export function plaatjeSVG(id, { size = 48 } = {}) {
  const p = T[id];
  if (!p) return '';
  return `<svg class="plaatje" viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true"><rect width="48" height="48" rx="11" fill="${p[1]}"/>${p[2]}</svg>`;
}
/** 'kat-raket' -> ['kat', 'raket'] (alleen bekende plaatjes). */
export const splits = (paar) => String(paar || '').split('-').filter((id) => T[id]);
/** 'kat-raket' -> 'Kat, dan Raket' */
export const paarNaam = (paar) => splits(paar).map(plaatjeNaam).join(', dan ');
/** Willekeurig paar, alleen voor de oefenmodus. Live kiest de database. */
export function nieuwPaar() {
  const r = crypto.getRandomValues(new Uint32Array(2));
  return [...r].map((n) => PLAATJES[n % PLAATJES.length].id).join('-');
}
