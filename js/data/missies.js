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

export const MISSIES = [
  {
    id: 'kabeljacht', titel: 'Kabeljacht', site: 'Submarine Cable Map', url: 'https://www.submarinecablemap.com/', minuten: 10, taal: 'Engels',
    pitch: 'Een filmpje uit Amerika komt niet door de lucht. Het gaat door een kabel op de zeebodem. Waar komt die kabel aan land?',
    stappen: ['Open de kaart en zoom in op Nederland.', 'Klik op een stip aan de kust. Dat is een plek waar een zeekabel aan land komt.', 'Klik op een kabel. Rechts of onderin zie je welke landen eraan vastzitten.'],
    weetje: 'Bijna al het internetverkeer tussen werelddelen gaat door zeekabels. Satellieten doen maar een klein deel.',
    leerdoelen: ['21A-1', '21A-2', '23C-4'], hobbys: ['outdoor'],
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
    leerdoelen: ['21B-1', '21B-2', '23B-4'], hobbys: ['voetbal', 'mode'],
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
    leerdoelen: ['22A-3', '22A-4', '23C-3'], hobbys: ['mode', 'creatief'],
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
    leerdoelen: ['21D-1', '21D-3', '21D-2'], hobbys: ['creatief', 'gamen'],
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
    leerdoelen: ['21B-2', '21D-7', '23C-3', '21A-5'], hobbys: ['mode', 'creatief'],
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
    leerdoelen: ['21D-5', '21D-1', '21D-6', '21C-5'], hobbys: ['gamen', 'creatief'],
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
    leerdoelen: ['21A-1', '22B-3', '22B-1'], hobbys: ['gamen'],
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
    leerdoelen: ['22B-2', '22B-3', '22B-4', '22B-5'], hobbys: ['gamen', 'dans'],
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
    leerdoelen: ['23C-3', '23C-2', '21C-2'], hobbys: ['outdoor', 'paarden'],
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
    leerdoelen: ['23A-2', '23A-3', '23A-5', '23A-6'], hobbys: ['balsport', 'voetbal'],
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
    leerdoelen: ['22B-3', '22B-4', '22A-4', '22B-5'], hobbys: ['gamen', 'muziek'],
    velden: [{ id: 'sb3', type: 'bestand', label: 'Jouw Scratch-bestand (.sb3)', check: (r) => {
      if (!r) return fout('Kies eerst je bestand. De naam eindigt op .sb3.');
      if (r.fout) return fout(r.fout);
      const mist = r.eisen.filter((e) => !e.ok);
      return mist.length ? fout(`Bijna. Je mist nog: ${mist.map((e) => e.naam.toLowerCase()).join(', ')}. ${mist[0].tip}`) : goed('Goedgekeurd. Je game gebruikt alles wat een programmeur nodig heeft.');
    } }],
  },
];

export const missieById = new Map(MISSIES.map((m) => [m.id, m]));
/** Zo heet een missie in de voortgang (tabel progress). */
export const missieKey = (id) => `missie-${id}`;
