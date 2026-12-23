// Kleine GIF-schrijver voor de Pixelstudio. Kleur 0 is doorzichtig.
/** @param beelden Uint8Array[] met kleurnummers (0-15), maat = breedte = hoogte, tijd in honderdsten van een seconde */
export function maakGif(beelden, maat, palet, schaal, tijd) {
  const uit = []; const b16 = (n) => uit.push(n & 255, n >> 8); const tekst = (s) => { for (const c of s) uit.push(c.charCodeAt(0)); };
  const px = maat * schaal;
  tekst('GIF89a'); b16(px); b16(px); uit.push(0xf3, 0, 0); // 16 kleuren
  for (let i = 0; i < 16; i++) { const k = parseInt((palet[i] || '#000000').slice(1), 16); uit.push(k >> 16, (k >> 8) & 255, k & 255); }
  uit.push(0x21, 0xff, 11); tekst('NETSCAPE2.0'); uit.push(3, 1, 0, 0, 0); // blijf herhalen
  for (const beeld of beelden) {
    uit.push(0x21, 0xf9, 4, 0x09); b16(tijd); uit.push(0, 0);
    uit.push(0x2c, 0, 0, 0, 0); b16(px); b16(px); uit.push(0, 4);
    const groot = new Uint8Array(px * px);
    for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) groot[y * px + x] = beeld[Math.floor(y / schaal) * maat + Math.floor(x / schaal)];
    const data = lzw(groot, 4);
    for (let i = 0; i < data.length; i += 255) { const deel = data.slice(i, i + 255); uit.push(deel.length); for (const x of deel) uit.push(x); }
    uit.push(0);
  }
  uit.push(0x3b);
  return new Uint8Array(uit);
}
function lzw(pixels, min) {
  const wis = 1 << min; const eind = wis + 1; const uit = [];
  let bits = 0; let n = 0; let breed = min + 1; let volgende = eind + 1; let boek = new Map();
  const schrijf = (code) => { bits |= code << n; n += breed; while (n >= 8) { uit.push(bits & 255); bits >>>= 8; n -= 8; } };
  schrijf(wis);
  let nu = pixels[0];
  for (let i = 1; i < pixels.length; i++) {
    const k = (nu << 8) | pixels[i];
    if (boek.has(k)) { nu = boek.get(k); continue; }
    schrijf(nu);
    if (volgende < 4096) { boek.set(k, volgende); if (volgende === (1 << breed) && breed < 12) breed += 1; volgende += 1; } else { schrijf(wis); boek = new Map(); breed = min + 1; volgende = eind + 1; }
    nu = pixels[i];
  }
  schrijf(nu); schrijf(eind); if (n > 0) uit.push(bits & 255);
  return uit;
}
