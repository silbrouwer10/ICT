// Leest een Scratch-bestand (.sb3) op het apparaat zelf. Een sb3 is een zip met project.json erin.
// Er gaat niets naar een server.

async function jsonUitZip(buffer) {
  const v = new DataView(buffer);
  let eind = -1;
  for (let i = buffer.byteLength - 22; i >= Math.max(0, buffer.byteLength - 66000); i--) if (v.getUint32(i, true) === 0x06054b50) { eind = i; break; }
  if (eind < 0) throw new Error('geen_zip');
  let p = v.getUint32(eind + 16, true);
  for (let n = v.getUint16(eind + 10, true); n > 0; n--) {
    if (v.getUint32(p, true) !== 0x02014b50) break;
    const [methode, maat, naamLen, extra, commentaar, plek] = [v.getUint16(p + 10, true), v.getUint32(p + 20, true), v.getUint16(p + 28, true), v.getUint16(p + 30, true), v.getUint16(p + 32, true), v.getUint32(p + 42, true)];
    const naam = new TextDecoder().decode(new Uint8Array(buffer, p + 46, naamLen));
    if (naam === 'project.json') {
      const start = plek + 30 + v.getUint16(plek + 26, true) + v.getUint16(plek + 28, true);
      const data = new Blob([new Uint8Array(buffer, start, maat)]);
      const stroom = methode === 8 ? data.stream().pipeThrough(new DecompressionStream('deflate-raw')) : data.stream();
      return JSON.parse(await new Response(stroom).text());
    }
    p += 46 + naamLen + extra + commentaar;
  }
  throw new Error('geen_project');
}

const telt = (codes, re) => codes.filter((c) => re.test(c)).length;

/** @returns {{ naam, figuren, blokken, scripts, eisen: [{naam, ok, tip, n}] } | { fout }} */
export async function keurSb3(file) {
  if (!file) return null;
  if (!/\.sb3$/i.test(file.name)) return { fout: 'Dit is geen Scratch-bestand. De naam moet eindigen op .sb3.' };
  if (file.size > 60e6) return { fout: 'Dit bestand is te groot. Haal een paar geluiden of plaatjes weg.' };
  let project;
  try { project = await jsonUitZip(await file.arrayBuffer()); } catch { return { fout: 'We kunnen dit bestand niet openen. Sla je project in Scratch opnieuw op.' }; }
  const doelen = project?.targets;
  if (!Array.isArray(doelen)) return { fout: 'In dit bestand zit geen Scratch-project.' };
  const blokken = doelen.flatMap((t) => Object.values(t.blocks || {})).filter((b) => b && b.opcode && !b.shadow);
  const codes = blokken.map((b) => b.opcode);
  const variabele = telt(codes, /^data_(set|change)variable/);
  const eisen = [
    { naam: 'Een start', n: telt(codes, /^event_when/), tip: 'Begin met een blok uit Gebeurtenissen, zoals de groene vlag.' },
    { naam: 'Besturing', n: telt(codes, /^event_whenkeypressed|^event_whenthisspriteclicked|^sensing_(keypressed|mousedown|mousex|mousey|askandwait)|^motion_(goto|pointtowards)/), tip: 'Laat de speler iets doen met een toets of de muis.' },
    { naam: 'Een herhaling', n: telt(codes, /^control_(forever|repeat|repeat_until|while)$/), tip: 'Zet je beweging in een herhaal-blok. Dan blijft hij werken.' },
    { naam: 'Een als-dan-keuze', n: telt(codes, /^control_if/), tip: 'Gebruik als-dan uit Besturen. Bijvoorbeeld: als ik een appel raak, dan krijg ik een punt.' },
    { naam: 'Een variabele', n: variabele, tip: 'Maak een variabele, zoals score, en verander hem in je code.' },
  ].map((e) => ({ ...e, ok: e.n > 0 }));
  return { naam: file.name.slice(0, 60), figuren: doelen.filter((t) => !t.isStage).length, blokken: blokken.length, scripts: blokken.filter((b) => b.topLevel).length, eisen };
}
