// Generator voor schuilnamen. Draait alleen in de browser van de docent.
// Namen zijn neutraal (geen gender, geen echte namen) en makkelijk uit te spreken.

const DEEL1 = ['Neon', 'Pixel', 'Turbo', 'Glitch', 'Sonar', 'Komeet', 'Laser', 'Nova', 'Echo', 'Byte', 'Radar', 'Quantum', 'Storm', 'Orbit', 'Vonk', 'Prisma', 'Cyber', 'Zenit', 'Hyper', 'Delta', 'Flux', 'Polar', 'Retro', 'Sterren', 'Vortex', 'Magma', 'Ion', 'Lumen'];
const DEEL2 = ['Vos', 'Uil', 'Lynx', 'Panda', 'Haai', 'Kat', 'Wolf', 'Otter', 'Valk', 'Gekko', 'Raaf', 'Tijger', 'Dolfijn', 'Hert', 'Bever', 'Kraai', 'Mol', 'Draak', 'Spin', 'Zwaan', 'Egel', 'Lama', 'Koala', 'Orka', 'Pinguïn', 'Feniks', 'Bizon', 'Mus'];

const rnd = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;

/** Maak `count` unieke schuilnamen die nog niet in `bestaand` zitten. De codes kiest de database. */
export function genereerSchuilnamen(count, bestaand = []) {
  const taken = new Set(bestaand.map((n) => n.toLowerCase()));
  const out = [];
  let guard = 0;
  while (out.length < count && guard++ < 5000) {
    const name = DEEL1[rnd(DEEL1.length)] + DEEL2[rnd(DEEL2.length)];
    if (taken.has(name.toLowerCase())) continue;
    taken.add(name.toLowerCase());
    out.push({ pseudonym: name });
  }
  return out;
}

/**
 * Lees geplakte regels of CSV: één schuilnaam per regel. Staat er meer op een regel (bijv. een
 * oude code), dan telt alleen het eerste stuk. Geeft { rows, fouten } terug.
 */
export function parseSchuilnamen(text) {
  const rows = [];
  const fouten = [];
  const seen = new Set();
  text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).forEach((line, i) => {
    const naamRaw = line.split(/[,;\t]/)[0].trim();
    if (i === 0 && /^(schuilnaam|pseudoniem|naam)$/i.test(naamRaw)) return; // kopregel
    const naam = naamRaw.replace(/\s+/g, '');
    if (naam.length < 2 || naam.length > 24) { fouten.push(`Regel ${i + 1}: schuilnaam moet 2 tot 24 tekens zijn.`); return; }
    if (seen.has(naam.toLowerCase())) return;
    seen.add(naam.toLowerCase());
    rows.push({ pseudonym: naam });
  });
  return { rows, fouten };
}
