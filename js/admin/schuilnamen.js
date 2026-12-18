// Generator voor schuilnamen en codes. Draait alleen in de browser van de docent.
// Namen zijn neutraal (geen gender, geen echte namen) en makkelijk uit te spreken.

const DEEL1 = ['Neon', 'Pixel', 'Turbo', 'Glitch', 'Sonar', 'Komeet', 'Laser', 'Nova', 'Echo', 'Byte', 'Radar', 'Quantum', 'Storm', 'Orbit', 'Vonk', 'Prisma', 'Cyber', 'Zenit', 'Hyper', 'Delta', 'Flux', 'Polar', 'Retro', 'Sterren', 'Vortex', 'Magma', 'Ion', 'Lumen'];
const DEEL2 = ['Vos', 'Uil', 'Lynx', 'Panda', 'Haai', 'Kat', 'Wolf', 'Otter', 'Valk', 'Gekko', 'Raaf', 'Tijger', 'Dolfijn', 'Hert', 'Bever', 'Kraai', 'Mol', 'Draak', 'Spin', 'Zwaan', 'Egel', 'Lama', 'Koala', 'Orka', 'Pinguïn', 'Feniks', 'Bizon', 'Mus'];

const rnd = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;

/** Maak `count` unieke schuilnamen die nog niet in `bestaand` zitten, elk met een willekeurige code. */
export function genereerSchuilnamen(count, bestaand = []) {
  const taken = new Set(bestaand.map((n) => n.toLowerCase()));
  const out = [];
  let guard = 0;
  while (out.length < count && guard++ < 5000) {
    const name = DEEL1[rnd(DEEL1.length)] + DEEL2[rnd(DEEL2.length)];
    if (taken.has(name.toLowerCase())) continue;
    taken.add(name.toLowerCase());
    out.push({ pseudonym: name, pin: String(rnd(1000)).padStart(3, '0') });
  }
  return out;
}

/**
 * Lees geplakte regels of CSV: "schuilnaam, code" of "schuilnaam;code" of alleen "schuilnaam".
 * Ontbreekt de code, dan wordt er een gegenereerd. Geeft { rows, fouten } terug.
 */
export function parseSchuilnamen(text) {
  const rows = [];
  const fouten = [];
  text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).forEach((line, i) => {
    const [naamRaw, pinRaw] = line.split(/[,;\t]/).map((x) => (x || '').trim());
    if (i === 0 && /schuilnaam|pseudoniem|naam/i.test(naamRaw) && !/^\d{3}$/.test(pinRaw || '')) return; // kopregel
    const naam = naamRaw.replace(/\s+/g, '');
    if (naam.length < 2 || naam.length > 24) { fouten.push(`Regel ${i + 1}: schuilnaam moet 2 tot 24 tekens zijn.`); return; }
    if (pinRaw && !/^\d{3}$/.test(pinRaw)) { fouten.push(`Regel ${i + 1}: code moet precies 3 cijfers zijn.`); return; }
    rows.push({ pseudonym: naam, pin: pinRaw || String(rnd(1000)).padStart(3, '0') });
  });
  return { rows, fouten };
}
