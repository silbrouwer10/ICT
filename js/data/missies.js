// Web-missies: leerlingen gaan naar een echte website, zoeken of maken daar iets en komen terug met bewijs.
//
// Regels voor een missie:
//   * de site werkt zonder account en zonder e-mailadres;
//   * het antwoord is na te kijken op dit apparaat (`check` in de velden), nooit door te raden uit een rijtje;
//   * wat een leerling intypt blijft op het apparaat. Alleen "missie gehaald" gaat naar de database (als missie-<id>).
//
// Velden: { id, type, label, uitleg?, check(waarde) -> { ok, tekst, zacht? } }
//   type: tekst | getal | schuif | link | kleuren | lampen | bestand | zin
//   zacht: true = we kennen dit antwoord niet, maar het kan kloppen. Nog een keer inleveren is genoeg.

import { contrast, isHex } from '../core/kleur.js';
import { HOBBYS } from './hobbys.js';

const plat = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9. ]/g, ' ').replace(/\s+/g, ' ').trim();
const getal = (s) => { const n = Number(String(s ?? '').replace(',', '.').replace(/[^0-9.]/g, '')); return String(s ?? '').trim() === '' || Number.isNaN(n) ? null : n; };
const goed = (tekst) => ({ ok: true, tekst });
const fout = (tekst) => ({ ok: false, tekst });
const twijfel = (tekst) => ({ ok: false, zacht: true, tekst });

/** Een zin in eigen woorden. We kijken alleen of er echt iets staat. */
export const zin = (id, label, woorden, bij, hulp) => ({
  id, type: 'zin', label, woorden,
  check: (v) => {
    const w = [...new Set(plat(v).split(' ').filter((x) => x.length > 1))];
    return w.length >= woorden ? goed(bij) : fout(hulp || `Vertel iets meer. Met ${woorden} verschillende woorden snapt een ander het ook.`);
  },
});

const LANDEPLEK = ['katwijk', 'zandvoort', 'beverwijk', 'eemshaven', 'domburg', 'callantsoog', 'egmond', 'ijmuiden', 'westkapelle', 'castricum', 'den helder', 'rotterdam', 'maasvlakte', 'wijk aan zee', 'noordwijk', 'scheveningen', 'alkmaar', 'bergen'];
const OVERKANT = ['verenigd koninkrijk', 'engeland', 'united kingdom', 'uk', 'groot brittannie', 'denemarken', 'denmark', 'noorwegen', 'norway', 'duitsland', 'germany', 'verenigde staten', 'amerika', 'united states', 'usa', 'vs', 'ierland', 'ireland', 'frankrijk', 'france', 'belgie', 'belgium', 'zweden', 'sweden', 'schotland', 'spanje', 'portugal', 'ijsland'];
const NEP_LINK = 'https://www.jouwbank.nl.inloggen-nu.example/veilig';

const ALLE = HOBBYS.map((h) => h.id); // opdrachten waarin je je eigen hobby kiest

export const MISSIES = [
  {
    id: 'kabeljacht', titel: 'Kabeljacht', site: 'Submarine Cable Map', url: 'https://www.submarinecablemap.com/', minuten: 10, taal: 'Engels',
    pitch: 'Een filmpje uit Amerika komt niet door de lucht. Het gaat door een kabel op de zeebodem. Waar komt die kabel aan land?',
    stappen: ['Open de kaart en zoom in op Nederland.', 'Klik op een stip aan de kust. Dat is een plek waar een zeekabel aan land komt.', 'Klik op een kabel. Rechts of onderin zie je welke landen eraan vastzitten.'],
    weetje: 'Bijna al het internetverkeer tussen werelddelen gaat door zeekabels. Satellieten doen maar een klein deel.',
    leerdoelen: ['21A-1', '21A-2', '23C-4'], hobbys: ['outdoor'], wensen: ['computer', 'hacken'],
    velden: [
      { id: 'plek', type: 'tekst', label: 'In welke Nederlandse plaats komt jouw kabel aan land?', check: (v) => {
        const p = plat(v); if (p.length < 3) return fout('Vul de naam van de plaats in. Die staat bij de stip op de kaart.');
        return LANDEPLEK.some((l) => p.includes(l)) ? goed('Klopt, die plaats ligt aan de kust. Daar staat een gebouw waar de zeekabel overgaat in kabels op het land.') : twijfel('Die plaats kennen we niet als landingsplek. Staat hij echt bij een stip aan de Nederlandse kust? Lever hem dan nog een keer in.');
      } },
      { id: 'land', type: 'tekst', label: 'Naar welk ander land gaat de kabel?', check: (v) => {
        const p = plat(v); if (p.length < 2) return fout('Klik op de kabel. Je ziet dan een lijst met plaatsen en landen.');
        if (/nederland|netherlands/.test(p)) return fout('Dat is ons eigen land. Aan de andere kant van de kabel ligt nog een land.');
        return OVERKANT.some((l) => (l.length < 4 ? p.split(' ').includes(l) : p.includes(l))) ? goed('Mooi. Zo weet je langs welke weg jouw berichten kunnen reizen.') : twijfel('Dat land kennen we niet als eindpunt vanuit Nederland. Kijk nog een keer op de kaart. Weet je het zeker? Lever dan opnieuw in.');
      } },
      zin('breuk', 'Stel dat deze kabel breekt. Wat merk jij daarvan, denk je?', 6, 'Goed nagedacht. Vaak merk je weinig, omdat het verkeer een andere kabel pakt. Op een eiland met één kabel ligt alles plat.'),
    ],
  },
  {
    id: 'tijdmachine', titel: 'Tijdmachine', site: 'Wayback Machine', url: 'https://web.archive.org/', minuten: 12, taal: 'Engels',
    pitch: 'Hoe zag een website eruit toen jij nog niet geboren was? Reis terug en neem bewijs mee.',
    stappen: ['Typ bovenin het adres van een bekende site, zoals nos.nl of ajax.nl.', 'Kies in de tijdlijn een jaar vóór 2007 en klik op een gekleurde dag.', 'Kopieer het hele adres uit de adresbalk. Daar zit de datum in verstopt.'],
    weetje: 'Het Internet Archive bewaart al sinds 1996 kopieën van websites. Wat je online zet, kan dus heel lang blijven bestaan.',
    leerdoelen: ['21B-1', '21B-2', '23B-4'], hobbys: ['voetbal', 'mode'], wensen: ['website'],
    velden: [
      { id: 'link', type: 'link', label: 'Plak hier het adres van jouw oude pagina', plaats: 'https://web.archive.org/web/…', check: (v) => {
        const m = String(v).match(/web\.archive\.org\/web\/(\d{4})(\d{2})(\d{2})\d*[a-z_]*\/(.+)/i);
        if (!m) return fout('Dit is geen adres van een oude pagina. Het begint met web.archive.org/web/ en daarna komt een lang getal.');
        const jaar = Number(m[1]); const maand = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'][Number(m[2]) - 1];
        if (jaar > 2006 || jaar < 1996 || !maand) return fout(`Je bent in ${jaar}. Reis verder terug, naar een jaar vóór 2007.`);
        return goed(`Je was op ${Number(m[3])} ${maand} ${jaar}. Dat lezen we uit het getal in het adres: eerst het jaar, dan de maand, dan de dag.`);
      } },
      zin('verschil', 'Noem twee dingen die nu anders zijn aan die site', 6, 'Scherp gezien. Oude sites waren klein en vol tekst, omdat internet traag was en schermen klein waren.'),
    ],
  },
  {
    id: 'kleurenkeurder', titel: 'Kleurenkeurder', site: 'WebAIM Contrast Checker', url: 'https://webaim.org/resources/contrastchecker/', minuten: 10, taal: 'Engels',
    pitch: 'Mooie kleuren zijn niet altijd leesbare kleuren. Keur een kleurpaar zoals een echte webdesigner.',
    stappen: ['Vul bij Foreground een tekstkleur in en bij Background een achtergrond.', 'Kijk naar de Contrast Ratio. Vanaf 4,5 is gewone tekst goed te lezen.', 'Schuif met de kleuren tot je een paar hebt dat mooi én leesbaar is.'],
    weetje: 'Ongeveer 1 op de 12 jongens en 1 op de 200 meisjes ziet kleuren anders. Goed contrast helpt iedereen, ook jou in de zon.',
    leerdoelen: ['22A-3', '22A-4', '23C-3'], hobbys: ['mode', 'creatief'], wensen: ['website', 'presenteren', 'apps'],
    velden: [
      { id: 'geel', type: 'getal', label: 'Gele tekst #FFD400 op wit #FFFFFF. Welk contrast geeft de tool?', plaats: 'bijv. 3,2', check: (v) => {
        const n = getal(v); const echt = contrast('#FFD400', '#FFFFFF');
        if (n == null) return fout('Vul het getal vóór :1 in.');
        return Math.abs(n - echt) < 0.15 ? goed('Klopt. Dat is veel te laag. Geel op wit is bijna niet te lezen.') : fout('Dat getal klopt niet. Staat #FFD400 bij Foreground en #FFFFFF bij Background?');
      } },
      { id: 'paar', type: 'kleuren', label: 'Jouw eigen paar: mooi en leesbaar', uitleg: 'Zwart en wit tellen niet.', check: (v) => {
        const [a, b] = v || [];
        if (!isHex(a) || !isHex(b)) return fout('Vul twee kleurcodes in, zoals #1A2B6D.');
        if ([a, b].some((k) => ['#000000', '#FFFFFF'].includes(k.toUpperCase()))) return fout('Zwart en wit is te makkelijk. Kies twee echte kleuren.');
        const c = contrast(a, b); const t = c.toFixed(1).replace('.', ',');
        return c >= 4.5 ? goed(`Contrast ${t}. Goedgekeurd${c >= 7 ? ', zelfs voor kleine letters' : ''}. Deze kleuren kun je zo gebruiken in een PowerPoint.`) : fout(`Contrast ${t}. Je hebt 4,5 nodig. Maak de ene kleur donkerder of de andere lichter.`);
      } },
    ],
  },
  {
    id: 'tekenduel', titel: 'Tekenduel met een AI', site: 'Quick, Draw!', url: 'https://quickdraw.withgoogle.com/', minuten: 8, taal: 'Engels of Nederlands',
    pitch: 'Jij tekent, de computer raadt. Je krijgt 20 seconden per tekening. Snapt hij jouw krabbels?',
    stappen: ['Start het spel en maak zes tekeningen.', 'Klik aan het eind op een tekening. Je ziet dan waar de AI aan dacht.', 'Bekijk ook hoe andere mensen hetzelfde ding tekenden.'],
    let: 'Je tekeningen komen in een openbare verzameling. Schrijf dus geen namen of andere privédingen.',
    weetje: 'De AI heeft geen idee wat een fiets is. Hij vergelijkt jouw lijnen met miljoenen lijnen van anderen.',
    leerdoelen: ['21D-1', '21D-3', '21D-2'], hobbys: ['creatief', 'gamen'], wensen: ['computer'],
    velden: [
      { id: 'score', type: 'schuif', label: 'Hoeveel van de 6 tekeningen herkende de AI?', min: 0, max: 6, check: (v) => {
        const n = Number(v); return goed(n >= 5 ? `${n} van de 6. Jij tekent zoals de meeste mensen. Daar is de AI op getraind.` : n >= 3 ? `${n} van de 6. Een mooie mix. Kijk goed bij welke het misging.` : `${n} van de 6. Jouw tekeningen lijken weinig op de voorbeelden. Dat zegt meer over de voorbeelden dan over jou.`);
      } },
      zin('mis', 'Welke tekening ging mis of bijna mis? Waar leek hij op volgens de AI?', 5, 'Precies. De AI kiest wat er het meest op lijkt. Hij weet nooit iets zeker.'),
    ],
  },
  {
    id: 'echt-gezicht', titel: 'Welk gezicht bestaat echt?', site: 'Which Face Is Real?', url: 'https://www.whichfaceisreal.com/', minuten: 8, taal: 'Engels',
    pitch: 'Twee foto\'s. Eén persoon bestaat. De ander is verzonnen door een computer. Zie jij het verschil?',
    stappen: ['Klik op Play en kies steeds de foto die volgens jou echt is.', 'Doe 10 rondes en tel hoeveel je er goed hebt.', 'Let op oorbellen, brillen, haren, tanden en de achtergrond.'],
    weetje: 'De nepgezichten komen van een ouder AI-model. Nieuwere modellen maken veel minder fouten. Daarom moet je ook kijken wie een foto plaatst.',
    leerdoelen: ['21B-2', '21D-7', '23C-3', '21A-5'], hobbys: ['mode', 'creatief'], wensen: ['nepnieuws'],
    velden: [
      { id: 'score', type: 'schuif', label: 'Hoeveel van de 10 had je goed?', min: 0, max: 10, check: (v) => {
        const n = Number(v); return goed(n >= 8 ? `${n} van de 10. Jij hebt een scherp oog.` : n >= 6 ? `${n} van de 10. Beter dan gokken. Met gokken haal je er ongeveer 5.` : `${n} van de 10. Dat is ongeveer wat je haalt met gokken. Zo goed zijn nepfoto's dus al.`);
      } },
      zin('spoor', 'Waaraan zag je dat een foto nep was? Noem een spoor', 5, 'Goed spoor. Rommelige achtergronden, vreemde oorbellen en vage haren zijn bekende foutjes.'),
    ],
  },
  {
    id: 'leer-computer', titel: 'Leer de computer kijken', site: 'Teachable Machine', url: 'https://teachablemachine.withgoogle.com/train/image', minuten: 20, taal: 'Engels',
    pitch: 'Bouw in een kwartier je eigen AI. Leer hem het verschil tussen twee dingen op je tafel, met je webcam.',
    stappen: ['Kies Standard image model. Noem de twee klassen naar twee spullen, zoals Pen en Schaar.', 'Neem van elk 5 foto\'s en klik op Train Model. Schrijf op hoe zeker hij is.', 'Neem nu van elk 50 foto\'s, vanuit alle kanten. Train opnieuw en vergelijk.'],
    let: 'Film alleen spullen, geen gezichten. Klik niet op Upload my model. Dan blijft alles op je laptop.',
    weetje: 'Meer voorbeelden helpen alleen als ze verschillend zijn. Vijftig keer dezelfde foto leert de computer niets nieuws.',
    leerdoelen: ['21D-5', '21D-1', '21D-6', '21C-5'], hobbys: ['gamen', 'creatief'], wensen: ['programmeren', 'computer'],
    velden: [
      { id: 'weinig', type: 'getal', label: 'Hoe zeker was hij met 5 foto\'s? (procent)', plaats: '0 tot 100', check: (v) => { const n = getal(v); return n == null || n > 100 ? fout('Vul een getal in van 0 tot 100. Je ziet het onder Output.') : goed(`${n} procent. Dat is je beginpunt.`); } },
      { id: 'veel', type: 'getal', label: 'En met 50 foto\'s?', plaats: '0 tot 100', check: (v, alles) => {
        const n = getal(v); const w = getal(alles.weinig);
        if (n == null || n > 100) return fout('Vul een getal in van 0 tot 100.');
        return goed(n > w ? `Van ${w} naar ${n} procent. Meer voorbeelden, meer zekerheid.` : `Van ${w} naar ${n} procent. Verrassend! Misschien leken je foto's te veel op elkaar, of was de test makkelijk.`);
      } },
      zin('foppen', 'Fop je eigen AI. Wat hield je voor de camera en wat zei hij?', 5, 'Mooi gevonden. Jouw AI kent maar twee dingen. Alles wat hij ziet, moet dus een van die twee zijn.'),
    ],
  },
  {
    id: 'chipbouwer', titel: 'Chipbouwer', site: 'NandGame', url: 'https://nandgame.com/', minuten: 15, taal: 'Engels',
    pitch: 'Elke computer is gebouwd uit piepkleine schakelaars. Bouw zelf de eerste twee onderdelen van een chip.',
    stappen: ['Maak het eerste level: Nand. Sleep relais in het veld en verbind ze.', 'Maak daarna het level Invert.', 'Test je bouwsel met de schakelaars en kijk wanneer de uitgang aan staat.'],
    weetje: 'Met alleen NAND-poorten kun je een complete computer bouwen. In een telefoonchip zitten miljarden schakelaars.',
    leerdoelen: ['21A-1', '22B-3', '22B-1'], hobbys: ['gamen'], wensen: ['computer', 'programmeren'],
    velden: [
      { id: 'nand', type: 'lampen', label: 'Zet de lampen goed voor NAND', kop: ['A', 'B'], rijen: [[0, 0], [0, 1], [1, 0], [1, 1]], check: (v) => {
        const w = (v || []).join('');
        if (w === '1110') return goed('Klopt. NAND is alleen uit als allebei de ingangen aan zijn.');
        if (w === '0001') return fout('Dit is precies andersom. Jij hebt nu AND: allebei aan geeft aan. NAND betekent niet-AND.');
        return fout('Nog niet. Zet in NandGame de schakelaars zoals in de tabel en lees de uitgang af.');
      } },
      { id: 'invert', type: 'lampen', label: 'En voor Invert', kop: ['A'], rijen: [[0], [1]], check: (v) => ((v || []).join('') === '10' ? goed('Klopt. Invert draait alles om: uit wordt aan, aan wordt uit.') : fout('Invert betekent omdraaien. Wat komt er dan uit als er niets in gaat?')) },
    ],
  },
  {
    id: 'doolhof', titel: 'Doolhofpiloot', site: 'Blockly Games', url: 'https://blockly.games/maze?lang=nl', minuten: 15, taal: 'Nederlands',
    pitch: 'Stuur je figuur door tien doolhoven met blokken code. De laatste is berucht.',
    stappen: ['Sleep blokken in het veld en klik op uitvoeren.', 'Je hebt in latere levels maar een paar blokken. Dan heb je een herhaling nodig.', 'Kom zo ver als je kunt. Vastgelopen? Teken de route op papier.'],
    weetje: 'Bij level 10 helpt een truc uit echte doolhoven: houd steeds je hand tegen dezelfde muur.',
    leerdoelen: ['22B-2', '22B-3', '22B-4', '22B-5'], hobbys: ['gamen', 'dans'], wensen: ['programmeren', 'game-maken'],
    velden: [
      { id: 'level', type: 'schuif', label: 'Tot welk level kwam je?', min: 0, max: 10, check: (v) => {
        const n = Number(v); if (n < 4) return fout('Probeer minstens level 4 te halen. Daar heb je de herhaling echt nodig.');
        return goed(n === 10 ? 'Level 10! Dat lukt lang niet iedereen.' : `Level ${n}. Knap. Je kunt later altijd verder.`);
      } },
      zin('herhaal', 'Wat doet het herhaal-blok, in jouw woorden?', 5, 'Precies. Een herhaling (een lus) maakt je code korter en minder foutgevoelig.'),
    ],
  },
  {
    id: 'website-co2', titel: 'De uitstoot van een website', site: 'Website Carbon Calculator', url: 'https://www.websitecarbon.com/', minuten: 10, taal: 'Engels',
    pitch: 'Ook een website stoot CO2 uit. Test twee sites die jij vaak bezoekt. Welke is de grootste stroomvreter?',
    stappen: ['Vul het adres van een site in en klik op Calculate.', 'Schrijf op hoeveel gram CO2 een bezoek kost (page view).', 'Doe hetzelfde met een tweede site.'],
    weetje: 'Grote filmpjes en foto\'s maken een pagina zwaar. Kleinere plaatjes zijn sneller én zuiniger.',
    leerdoelen: ['23C-3', '23C-2', '21C-2'], hobbys: ['outdoor', 'paarden'], wensen: ['website'],
    velden: [
      { id: 'a', type: 'getal', label: 'Site 1: gram CO2 per bezoek', plaats: 'bijv. 0,35', check: (v) => { const n = getal(v); return n == null || n <= 0 || n > 60 ? fout('Vul het getal in dat voor g CO2 staat.') : goed('Genoteerd.'); } },
      { id: 'b', type: 'getal', label: 'Site 2: gram CO2 per bezoek', plaats: 'bijv. 1,20', check: (v) => { const n = getal(v); return n == null || n <= 0 || n > 60 ? fout('Vul het getal in dat voor g CO2 staat.') : goed('Genoteerd.'); } },
      { id: 'kilo', type: 'getal', label: 'De zwaarste site krijgt 10.000 bezoeken. Hoeveel kilo CO2 is dat?', check: (v, alles) => {
        const n = getal(v); const max = Math.max(getal(alles.a) || 0, getal(alles.b) || 0); const echt = max * 10;
        if (!max) return fout('Vul eerst de twee sites in.');
        if (n == null) return fout('Reken het uit: gram keer 10.000, en dan gedeeld door 1000.');
        return Math.abs(n - echt) <= Math.max(echt * 0.05, 0.05) ? goed(`Klopt, ${String(Math.round(echt * 100) / 100).replace('.', ',')} kilo. Een benzineauto rijdt daar ongeveer ${Math.max(1, Math.round(echt / 0.17))} kilometer mee.`) : fout('Niet helemaal. Doe het aantal gram keer 10.000. Deel dat door 1000, want er gaan 1000 gram in een kilo.');
      } },
    ],
  },
  {
    id: 'link-lab', titel: 'Link-lab', site: 'Checkjelinkje', url: 'https://checkjelinkje.nl/', minuten: 8, taal: 'Nederlands',
    pitch: 'Een vreemd berichtje met een link. Klikken of niet? Laat een robot eerst kijken.',
    stappen: ['Kopieer het adres van een site die je kent, bijvoorbeeld die van je sportclub.', 'Plak het adres in Checkjelinkje en laat de site hem controleren.', 'Bekijk wat hij over de link vertelt. Je hoeft geen account te maken.'],
    weetje: 'Krijg je echt een verdachte link? Klik niet, maar kopieer hem. Zo controleer je hem zonder risico.',
    leerdoelen: ['23A-2', '23A-3', '23A-5', '23A-6'], hobbys: ['balsport', 'voetbal'], wensen: ['hacken', 'nepnieuws'],
    velden: [
      { id: 'domein', type: 'tekst', label: 'Deze link is nep. Van welke site is hij echt?', uitleg: NEP_LINK, check: (v) => {
        const p = plat(v).replace(/ /g, '-').replace(/^-+|-+$/g, '');
        if (/^(https?-+)?(www\.)?inloggen-nu\.example(-veilig)?$/.test(p)) return goed('Klopt. Kijk altijd naar het stukje vlak vóór de eerste losse schuine streep. Alles ervoor kan een oplichter zelf verzinnen.');
        if (p.includes('jouwbank') ) return fout('Dat wil de oplichter dat je denkt. Lees van rechts naar links. Wat staat er vlak vóór /veilig?');
        return fout('Zoek de schuine streep na het adres. Neem de laatste twee stukjes ervoor, met de punt ertussen.');
      } },
      zin('robot', 'Waarom is het veiliger dat een robot de link opent dan jijzelf?', 6, 'Goed uitgelegd. Zit er een virus of nepformulier op de site, dan raakt het jouw laptop en jouw gegevens niet.'),
    ],
  },
  {
    id: 'scratch-keuring', titel: 'Scratch-keuring', site: 'Scratch', url: 'https://scratch.mit.edu/projects/editor/', minuten: 30, taal: 'Nederlands',
    pitch: 'Maak een mini-game in Scratch. Lever het bestand hier in. Wij kijken binnen in je code en vertellen wat je al kunt.',
    stappen: ['Bouw een game met een figuur dat je kunt besturen. Zet de taal met het wereldbolletje op Nederlands.', 'Gebruik een herhaling, een als-dan-blok en een variabele, bijvoorbeeld voor de score.', 'Kies Bestand en dan Opslaan op je computer. Lever dat bestand hieronder in.'],
    let: 'Je hebt geen account nodig. Je bestand blijft op je laptop, we sturen het nergens heen.',
    weetje: 'Een Scratch-bestand is stiekem een zip. Er zit een tekstbestand in met al je blokken, plus je plaatjes en geluiden.',
    leerdoelen: ['22B-3', '22B-4', '22A-4', '22B-5'], hobbys: ['gamen', 'muziek'], wensen: ['game-maken', 'programmeren', 'animeren'],
    velden: [{ id: 'sb3', type: 'bestand', label: 'Jouw Scratch-bestand (.sb3)', check: (r) => {
      if (!r) return fout('Kies eerst je bestand. De naam eindigt op .sb3.');
      if (r.fout) return fout(r.fout);
      const mist = r.eisen.filter((e) => !e.ok);
      return mist.length ? fout(`Bijna. Je mist nog: ${mist.map((e) => e.naam.toLowerCase()).join(', ')}. ${mist[0].tip}`) : goed('Goedgekeurd. Je game gebruikt alles wat een programmeur nodig heeft.');
    } }],
  },
  {
    id: 'hobby-cijfers', titel: 'Hoe populair is jouw hobby?', site: 'CBS', url: 'https://www.cbs.nl/nl-nl/longread/statistische-trends/2026/deelname-aan-sport-en-beoefening-van-culturele-hobby-s-2014-2024?onepage=true', minuten: 12, taal: 'Nederlands',
    pitch: 'Het CBS telt heel Nederland, ook hobby\'s. Zoek jouw hobby op en ontdek wie er in de cijfers ontbreekt.',
    stappen: ['Open het onderzoek. Schrik niet van de lengte, je hoeft het niet helemaal te lezen.', 'Druk op Ctrl en F en zoek op jouw hobby of op 12 tot 20 jaar.', 'Zoek daarna de twee cijfers hieronder op, in de tekst of in een tabel.'],
    weetje: 'De tabellen van het CBS zijn open data. Iedereen mag ze gratis gebruiken, ook jij voor een werkstuk.',
    leerdoelen: ['21C-6', '21C-2', '21C-1', '21B-6'], hobbys: ALLE, wensen: ['presenteren', 'computer'],
    velden: [
      { id: 'gamen', type: 'getal', label: 'Hoeveel procent van de 12- tot 20-jarigen speelde games in 2024?', plaats: 'bijv. 45,5', check: (v) => {
        const n = getal(v); if (n == null) return fout('Vul een percentage in. Zoek op games en kijk bij de groep van 12 tot 20 jaar.');
        if (n >= 90 && n <= 92) return goed('Klopt, ongeveer 9 van de 10. Je hebt een cijfer gevonden in een echt onderzoek, en niet zomaar iets van een site.');
        if (n >= 55 && n <= 58) return fout('Dat cijfer gaat over iedereen vanaf 6 jaar. Jij zoekt de groep van 12 tot 20 jaar.');
        return fout('Dat is een ander cijfer. Check drie dingen: gaat het over games, over 2024 en over 12 tot 20 jaar?');
      } },
      { id: 'sport', type: 'tekst', label: 'Welke sport doen kinderen van 6 tot 12 jaar het meest?', check: (v) => { const p = plat(v); return /zwem/.test(p) ? goed('Goed gevonden. Pas daarna komt voetbal. Je gevoel zegt vaak iets anders dan de cijfers.') : fout(p.includes('voetbal') ? 'Dat denken veel mensen, maar voetbal staat op twee. Kijk nog een keer bij 6 tot 12 jaar.' : 'Zoek de zin of grafiek over kinderen van 6 tot 12 jaar. Daar staat een rijtje sporten.'); } },
      zin('mist', 'Staat jouw hobby erin? Wat zie je niet terug in deze cijfers?', 8, 'Sterk. Een onderzoek telt alleen waar het naar vraagt. Wat niet gevraagd is, lijkt dan niet te bestaan.'),
    ],
  },
  {
    id: 'algoritme-jacht', titel: 'Algoritmejacht', site: 'Algoritmeregister', url: 'https://algoritmes.overheid.nl/nl', minuten: 12, taal: 'Nederlands',
    pitch: 'De overheid laat computers meebeslissen. In dit register staat waar dat gebeurt. Vind er een die over jouw omgeving gaat.',
    stappen: ['Typ in de zoekbalk je gemeente, of een woord als parkeren, politie of school.', 'Open een algoritme en lees het stuk over het doel.', 'Zoek ook op of een mens de uitkomst controleert.'],
    weetje: 'Een algoritme is hier een computerprogramma dat helpt kiezen, bijvoorbeeld welke straat eerst wordt gecontroleerd.',
    leerdoelen: ['21A-4', '21D-2', '23C-2', '21C-3', '21C-6'], hobbys: ['voetbal', 'balsport', 'outdoor', 'gamen', 'mode'], wensen: ['computer', 'hacken', 'programmeren'],
    velden: [
      { id: 'link', type: 'link', label: 'Plak hier het adres van jouw algoritme', plaats: 'https://algoritmes.overheid.nl/nl/…', check: (v) => { const u = String(v || '').trim(); if (!/^https:\/\/algoritmes\.overheid\.nl\//.test(u)) return fout('Kopieer het hele adres uit de adresbalk. Het begint met https://algoritmes.overheid.nl/'); return /\/algoritme\/.+/.test(u) ? goed('Gevonden. Iedereen kan deze pagina lezen. Zo kunnen burgers de overheid controleren.') : fout('Dit is de zoekpagina. Klik eerst op een van de resultaten en kopieer dan het adres.'); } },
      zin('doel', 'Wat doet dit algoritme en wie gebruikt het?', 8, 'Helder. Als je het zo kunt uitleggen, snap je het beter dan veel volwassenen.'),
      zin('mens', 'Wat kan er misgaan als niemand de uitkomst controleert?', 8, 'Goed bedacht. Daarom moet een mens kunnen ingrijpen als een computer ernaast zit.'),
    ],
  },
  {
    id: 'beroepenradar', titel: 'Beroepenradar', site: 'Studiekeuze123', url: 'https://www.studiekeuze123.nl/beroepen', minuten: 12, taal: 'Nederlands',
    pitch: 'In bijna elk beroep zit ICT, ook in sport, dieren en mode. Vind er een die bij jouw hobby past.',
    stappen: ['Kies een sector die past bij wat jij graag doet, of klik op Ik wil verrast worden.', 'Open een beroep en lees wat je op een dag doet.', 'Speur naar computers, apps, camera\'s of gegevens in de tekst. Staan ze er niet? Bedenk waar ze zitten.'],
    let: 'Komt er een vraag over cookies? Kies Weigeren. Je hoeft geen account te maken.',
    weetje: 'Een paardenarts bekijkt digitale röntgenfoto\'s en een voetbalclub heeft mensen in dienst die alleen maar data bekijken.',
    leerdoelen: ['23B-5', '21A-4'], hobbys: ALLE, wensen: ['bedrijf', 'leren', 'computer'],
    velden: [
      { id: 'beroep', type: 'link', label: 'Plak hier het adres van jouw beroep', plaats: 'https://www.studiekeuze123.nl/beroepen/…', check: (v) => { const u = String(v || '').trim(); return /^https:\/\/www\.studiekeuze123\.nl\/beroepen\/[^/?]+\/\d+/.test(u) ? goed('Mooie keuze. Dit beroep kun je later altijd terugvinden.') : fout('Open eerst de pagina van één beroep. In het adres staat dan een nummer met de naam van het beroep.'); } },
      zin('ict', 'Welke digitale technologie gebruik je in dit beroep, en waarvoor?', 8, 'Goed gezien. Wie dit beroep kiest en handig is met ICT, heeft een voorsprong.'),
      zin('past', 'Wat past er wel bij jou, en wat niet?', 8, 'Eerlijk antwoord. Weten wat je niet wilt, helpt net zo goed bij kiezen.'),
    ],
  },
  {
    id: 'talentscan', titel: 'Talentscan', site: 'Studiekeuze123', url: 'https://www.studiekeuze123.nl/talententest/instructies', minuten: 10, taal: 'Nederlands',
    pitch: 'Scoor jezelf op 23 talenten en kijk welke beroepen eruit rollen. Klopt de computer, of ken jij jezelf beter?',
    stappen: ['Klik op Ontdek mijn talenten en geef elk talent een score van 1 tot 5.', 'Bekijk welke beroepen bij jou horen.', 'Denk na: hoe komt de site van jouw scores bij die beroepen?'],
    let: 'Kies bij cookies voor Weigeren. Opslaan kan alleen met een account. Dat is niet nodig, dus sla dat over.',
    weetje: 'Zo\'n test is een rekensom. Hij telt welke talenten bij een beroep horen en vergelijkt die met jouw scores.',
    leerdoelen: ['23B-5', '21D-3'], hobbys: ALLE, wensen: ['leren', 'bedrijf'],
    velden: [
      zin('top', 'Welke twee talenten gaf je de hoogste score? Waaraan merk je dat bij je hobby?', 8, 'Mooi. Wat je bij je hobby leert, telt ook op school en later op je werk.'),
      { id: 'raak', type: 'schuif', label: 'Hoe goed passen de beroepen bij jou? (0 is niet, 10 is precies)', min: 0, max: 10, check: (v) => (Number(v) >= 7 ? goed('Raak dus. Bedenk wel dat de test alleen weet wat jij zelf hebt ingevuld.') : goed('Niet echt raak. De test kent maar 23 getallen van jou, en jij bent meer dan dat.')) },
      zin('mis', 'Wat weet deze test niet over jou, maar is wel belangrijk?', 6, 'Precies. Een uitslag is een tip, geen besluit.'),
    ],
  },
  {
    id: 'geluid-zien', titel: 'Zie je eigen geluid', site: 'Chrome Music Lab', url: 'https://musiclab.chromeexperiments.com/Spectrogram/', minuten: 8, taal: 'Engels, bijna geen tekst',
    pitch: 'Fluit, zing of pak je instrument. De computer tekent je geluid terwijl je het maakt.',
    stappen: ['Klik op het fluitje, de harp en de vogel, en kijk wat er getekend wordt.', 'Thuis kun je op de microfoon klikken en zelf fluiten of spelen.', 'Vergelijk een hoog geluid met een laag geluid.'],
    let: 'Je hebt hier geluid voor nodig. Mag dat nu niet in de les? Doe hem dan thuis, of vraag om een koptelefoon.',
    weetje: 'Een muziekapp herkent een liedje aan zo\'n tekening. Die vergelijkt hij met miljoenen andere.',
    leerdoelen: ['22A-1', '21A-3'], hobbys: ['muziek', 'dans', 'creatief', 'gamen'], wensen: ['animeren', 'computer'],
    velden: [
      { id: 'hoog', type: 'tekst', label: 'Waar komt een hoog geluid in de tekening: boven of onder?', check: (v) => { const p = plat(v); return /boven|bovenin|omhoog/.test(p) && !/onder/.test(p) ? goed('Klopt. Hoe sneller de lucht trilt, hoe hoger de toon en hoe hoger de streep.') : fout('Speel de fluit nog een keer af en kijk naar de hoogte van de strepen.'); } },
      zin('verschil', 'Kies twee geluiden. Hoe verschillen de tekeningen?', 8, 'Goed gekeken. Met dat verschil kan een computer ook een stem herkennen.'),
      zin('nut', 'Waar zou je dit voor kunnen gebruiken, bijvoorbeeld bij je hobby?', 6, 'Leuk idee. Biologen herkennen op deze manier zelfs vogels.'),
    ],
  },
  {
    id: 'kleine-letters', titel: 'De kleine lettertjes', site: 'ToS;DR', url: 'https://tosdr.org/', minuten: 10, taal: 'Engels',
    pitch: 'Niemand leest de voorwaarden van een app. Deze site deed het wel en geeft rapportcijfers van A tot E.',
    stappen: ['Zoek een app die jij vaak gebruikt en kijk welke letter hij krijgt.', 'Klik erop. Lees met een vertaler wat er goed en slecht aan is.', 'Zoek daarna een app met een betere letter.'],
    weetje: 'ToS;DR staat voor Terms of Service; Didn\'t Read. Dat betekent: voorwaarden, niet gelezen.',
    leerdoelen: ['23A-1', '23A-4', '23C-4'], hobbys: ['gamen', 'mode', 'muziek', 'dans', 'vechtsport'], wensen: ['apps', 'hacken', 'bedrijf'],
    velden: [
      { id: 'app', type: 'tekst', label: 'Welke app of site zocht je op, en welke letter kreeg hij?', plaats: 'bijv. Startpage B', check: (v) => { const t = String(v || '').trim(); return /\S{2,}.*\b[A-Ea-e]\b\s*$/.test(t) ? goed('Genoteerd. A is netjes voor gebruikers, E betekent dat je veel weggeeft.') : fout('Schrijf eerst de naam van de app en eindig met de letter: A, B, C, D of E.'); } },
      zin('slecht', 'Welke regel uit de voorwaarden vind jij het vervelendst? Leg uit waarom.', 8, 'Goed uitgelegd. Nu weet jij iets wat bijna geen enkele gebruiker weet.'),
      zin('keuze', 'Blijf je de app gebruiken? Wat verander je?', 6, 'Jouw keuze. Een instelling aanpassen is ook al winst.'),
    ],
  },
  {
    id: 'digitale-klei', titel: 'Digitale klei', site: 'SculptGL', url: 'https://stephaneginier.com/sculptgl/', minuten: 15, taal: 'Engels',
    pitch: 'Je krijgt een bal klei op je scherm. Duw, trek en knijp er een kop, dier of beker van.',
    stappen: ['Sleep over de bal om klei toe te voegen. Naast de bal slepen draait hem.', 'Kies rechts onder Sculpting een ander gereedschap, zoals Smooth of Move.', 'Maak iets dat je herkent. Bewaar het met een schermafbeelding.'],
    weetje: 'Monsters in films en games beginnen vaak zo: iemand kleit ze met een pen op een tablet.',
    leerdoelen: ['22A-1', '22A-3'], hobbys: ['creatief', 'paarden', 'water', 'gamen', 'mode'], wensen: ['animeren', 'game-maken'],
    velden: [
      zin('wat', 'Wat heb je gemaakt en welk gereedschap hielp het meest?', 7, 'Klinkt goed. Laat hem ook aan iemand anders zien. Herkent die het meteen?'),
      zin('grens', 'Wat lukte niet? Is klei op een scherm hier handig voor, of is echte klei of een ander programma beter?', 9, 'Goede afweging. Eerst bedenken of het gereedschap past, scheelt later veel werk.'),
    ],
  },
  {
    id: 'bewegingscoach', titel: 'Bewegingscoach', site: 'Teachable Machine', url: 'https://teachablemachine.withgoogle.com/train/pose', minuten: 20, taal: 'Engels',
    pitch: 'Leer een AI het verschil tussen twee houdingen uit jouw sport of dans. Daarna probeer je hem te foppen.',
    stappen: ['Geef Class 1 en Class 2 de naam van een houding, zoals dekking hoog en dekking laag.', 'Neem per houding ongeveer 50 beelden op met je webcam en klik op Train Model.', 'Test hem. Ga daarna scheef staan, ga dichterbij of doe een jas aan.'],
    let: 'Film alleen jezelf en alleen als jij dat wilt. Klik niet op Upload of Export. Dan blijven je beelden in je browser.',
    weetje: 'De AI ziet geen gezicht of kleding. Hij zoekt 17 punten, zoals je knieën en ellebogen, en rekent met die plekken.',
    leerdoelen: ['21D-5', '21D-7', '21D-4', '21C-5', '21D-6', '21A-5'], hobbys: ['vechtsport', 'dans', 'balsport', 'voetbal', 'outdoor', 'paarden', 'water'], wensen: ['programmeren', 'computer', 'game-maken'],
    velden: [
      zin('houding', 'Welke twee houdingen leerde je hem?', 4, 'Goed gekozen. Hoe meer twee houdingen verschillen, hoe makkelijker het voor de AI is.'),
      { id: 'zeker', type: 'getal', label: 'Hoe zeker was hij bij je beste test? (procent)', plaats: '0 tot 100', check: (v) => { const n = getal(v); if (n == null || n > 100) return fout('Kijk onder Output. Daar staat een balk met een percentage.'); return n >= 80 ? goed('Dat is hoog. Toch zegt het alleen iets over situaties die lijken op jouw voorbeelden.') : goed('Hij twijfelt. Met meer verschillende voorbeelden wordt hij zekerder.'); } },
      zin('fop', 'Hoe kreeg je hem in de war, en waarom werkte dat?', 8, 'Knap. Testers van AI doen precies dit, voordat een app naar gebruikers gaat.'),
    ],
  },
  {
    id: 'stem-van-online', titel: 'Jouw stem online', site: 'Petities.nl', url: 'https://petities.nl/', minuten: 10, taal: 'Nederlands',
    pitch: 'Een skatebaan, een zwembad of een veilig fietspad. Met een petitie vraag je samen om verandering. Wat maakt er een sterk?',
    stappen: ['Zoek op een woord dat bij jou past, zoals zwembad, voetbalveld, manege of je woonplaats.', 'Open een petitie. Kijk aan wie hij gericht is en hoeveel mensen hebben getekend.', 'Bedenk daarna wat jij in jouw buurt zou willen veranderen.'],
    let: 'Kijk alleen en teken niets. Bij tekenen vraagt de site je naam en e-mailadres. Je hoeft het ook niet eens te zijn met wat er staat.',
    weetje: 'Met 40.000 geldige handtekeningen kun je de Tweede Kamer vragen om over een onderwerp te praten. Dat heet een burgerinitiatief.',
    leerdoelen: ['23C-1', '23B-1'], hobbys: ['water', 'voetbal', 'balsport', 'paarden', 'outdoor', 'dans'], wensen: ['website', 'presenteren'],
    velden: [
      { id: 'link', type: 'link', label: 'Plak hier het adres van de petitie', plaats: 'https://…petities.nl/…', check: (v) => (/^https:\/\/([\w-]+\.)?petities\.nl\/?.*/.test(String(v || '').trim()) && !/^https:\/\/(www\.)?petities\.nl\/?$/.test(String(v).trim()) ? goed('Goed. Aan het adres zie je dat je op de echte site zit.') : fout('Open eerst een petitie en kopieer dan het hele adres.')) },
      zin('sterk', 'Aan wie is hij gericht, en wat maakt hem sterk of zwak?', 8, 'Goed gekeken. Een duidelijke vraag aan de juiste persoon werkt beter dan boos worden.'),
      zin('zelf', 'Schrijf jouw eigen verzoek in één of twee zinnen. Houd het vriendelijk en duidelijk.', 12, 'Dit kun je echt gebruiken. Een gemeente leest liever een nette vraag dan een klacht.'),
    ],
  },
  {
    id: 'vrije-beelden', titel: 'Vrije beelden', site: 'Openverse', url: 'https://openverse.org/', minuten: 10, taal: 'Engels',
    pitch: 'Een foto van Google mag je meestal niet zomaar gebruiken. Hier vind je foto\'s van jouw hobby die wel mogen.',
    stappen: ['Zoek je hobby in het Engels, bijvoorbeeld horse jumping of judo throw.', 'Klik op een foto. Rechts of onderin zie je de licentie en een kant-en-klare naamsvermelding.', 'Kopieer die naamsvermelding met de knop Copy text.'],
    weetje: 'CC BY betekent: gebruiken mag, als je de maker noemt. CC0 betekent: gebruiken mag altijd.',
    leerdoelen: ['22A-5', '21B-6', '21B-3'], hobbys: ALLE, wensen: ['presenteren', 'website', 'game-maken', 'apps'],
    velden: [
      { id: 'cc', type: 'tekst', label: 'Plak hier de naamsvermelding van jouw foto', plaats: '"Titel" by maker is licensed under …', check: (v) => { const t = String(v || ''); if (/\bby\b/i.test(t) && /(CC|creative ?commons|public domain)/i.test(t) && t.length > 25) return goed('Netjes. Met deze regel eronder mag je de foto in je werkstuk of op je site zetten.'); return fout('Kopieer de hele regel. Er moet in staan wie de maker is en welke CC-licentie erbij hoort.'); } },
      zin('zoek', 'Welk zoekwoord werkte slecht en welk werkte beter? Hoe komt dat?', 8, 'Goed teruggekeken. Een ander woord of een andere taal geeft vaak heel andere resultaten.'),
    ],
  },
  {
    id: 'wiki-speurder', titel: 'Wie schreef dit?', site: 'Wikipedia', url: 'https://nl.wikipedia.org/', minuten: 12, taal: 'Nederlands',
    pitch: 'Achter elke Wikipedia-pagina zit een logboek met iedere wijziging. Duik in de geschiedenis van jouw hobby.',
    stappen: ['Zoek de pagina over jouw hobby.', 'Klik bovenaan op Geschiedenis of Geschiedenis weergeven.', 'Klik op een datum. Je ziet dan de pagina zoals hij toen was.'],
    weetje: 'Iedereen mag Wikipedia aanpassen. Vrijwilligers en computerprogramma\'s halen onzin vaak snel weer weg.',
    leerdoelen: ['21B-2', '21B-5', '21B-3'], hobbys: ALLE, wensen: ['nepnieuws', 'computer', 'website'],
    velden: [
      { id: 'link', type: 'link', label: 'Plak hier het adres van de geschiedenis', plaats: 'https://nl.wikipedia.org/w/index.php?title=…', check: (v) => { const u = String(v || '').trim(); if (!/^https:\/\/([a-z-]+\.)?(m\.)?wikipedia\.org\//.test(u)) return fout('Kopieer het hele adres uit de adresbalk. Er staat wikipedia.org in.'); return /action=history|oldid=|Special:History|Speciaal:Geschiedenis/i.test(u) ? goed('Je zit in het logboek. Zo zie je wie wat heeft veranderd en wanneer.') : fout('Dit is de gewone pagina. Klik eerst op Geschiedenis.'); } },
      zin('fout', 'Jij weet veel van je hobby. Wat klopt niet, mist er of is ouderwets op de pagina?', 8, 'Scherp. Omdat jij er veel van weet, zie je dit. Bij een onbekend onderwerp geloof je sneller alles.'),
      zin('check', 'Hoe zou je controleren of een zin op Wikipedia klopt?', 6, 'Goed plan. Een bron onderaan aanklikken is vaak de snelste check.'),
    ],
  },
  {
    id: 'digitale-eerste-hulp', titel: 'Digitale EHBO', site: 'Offlimits Hulplijn', url: 'https://hulplijn.offlimits.nl/', minuten: 8, taal: 'Nederlands',
    pitch: 'Het account van je vriend is gehackt, of iemand wordt weggepest uit een game. Zoek uit wat je dan het beste doet.',
    stappen: ['Kies het onderwerp Account gehackt of Pesten in online games.', 'Lees wat je kunt doen en in welke volgorde.', 'Schrijf hieronder een plan dat een klasgenoot meteen kan volgen.'],
    let: 'Op deze site staan ook zware onderwerpen. Die hoef je niet te openen. Maak je zelf iets vervelends mee? Praat met iemand die je vertrouwt. Je kunt de hulplijn ook gratis en anoniem bellen of chatten.',
    weetje: 'De hulplijn is gratis en je hoeft je naam niet te zeggen. Het nummer is 0800-0033.',
    leerdoelen: ['23A-5', '23A-3', '23B-3'], hobbys: ['gamen', 'voetbal', 'balsport', 'dans', 'vechtsport', 'mode'], wensen: ['hacken', 'leren', 'apps'],
    velden: [
      zin('eerst', 'Wat doe je als allereerste, en waarom juist dat?', 7, 'Goed. Snel en rustig beginnen voorkomt dat het erger wordt.'),
      zin('plan', 'Schrijf een plan van drie stappen voor je klasgenoot.', 14, 'Hier heeft iemand echt iets aan. Bewaar altijd bewijs, zoals een schermafbeelding.'),
      zin('niet', 'Wat moet je juist niet doen?', 5, 'Klopt. Terugschelden of betalen lost het bijna nooit op.'),
    ],
  },
  {
    id: 'natuurhelper', titel: 'Help een onderzoeker', site: 'Zooniverse', url: 'https://www.zooniverse.org/projects', minuten: 15, taal: 'Engels',
    pitch: 'Onderzoekers hebben miljoenen foto\'s en te weinig ogen. Jij helpt echt mee en telt dieren, sterren of vissen.',
    stappen: ['Zoek een project dat je leuk lijkt, bijvoorbeeld bij Nature. Er staat bij of het nog hulp zoekt.', 'Klik op Classify en doe de korte uitleg.', 'Beoordeel minstens vijf beelden. Twijfel je? Kies dan eerlijk dat je het niet weet.'],
    let: 'Je hoeft je niet aan te melden. Komt er een venster voor een account? Klik het weg.',
    weetje: 'Meer mensen krijgen dezelfde foto. Alleen als genoeg mensen hetzelfde zien, telt het antwoord mee.',
    leerdoelen: ['23C-1', '21D-1', '21C-2'], hobbys: ['paarden', 'water', 'outdoor', 'creatief', 'gamen'], wensen: ['computer', 'leren'],
    velden: [
      { id: 'link', type: 'link', label: 'Plak hier het adres van jouw project', plaats: 'https://www.zooniverse.org/projects/…', check: (v) => (/^https:\/\/www\.zooniverse\.org\/projects\/[^/?#]+\/[^/?#]+/.test(String(v || '').trim()) ? goed('Dit is een echt onderzoek. Jouw antwoorden tellen nu mee.') : fout('Open eerst een project. In het adres staan dan na projects nog twee namen.')) },
      zin('wat', 'Wat zag je op de beelden, en wat was lastig?', 7, 'Goed gekeken. Wat voor jou lastig is, is dat voor een computer vaak ook.'),
      zin('waarom', 'Waarom laten onderzoekers meerdere mensen dezelfde foto bekijken?', 7, 'Precies. Samen maak je minder fouten. Met zulke goede voorbeelden kun je later ook een AI trainen.'),
    ],
  },
];

export const missieById = new Map(MISSIES.map((m) => [m.id, m]));
/** Zo heet een missie in de voortgang (tabel progress). */
export const missieKey = (id) => `missie-${id}`;
