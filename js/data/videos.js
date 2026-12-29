// Gecureerde films. Alleen te zien in Thuis-modus en als het geluidsslot uit staat.
// Altijd via youtube-nocookie.com, en pas geladen nadat de leerling op afspelen klikt.
// Gecontroleerd op 23 december 2026: bestaat, kanaal klopt en insluiten mag. Weigert een film later, haal hem hier weg.
//
// kijk  = waar let je op tijdens het kijken
// vragen = [vraag, minimaal aantal verschillende woorden, reactie]; altijd in eigen woorden
// door  = waar ga je daarna mee aan de slag
import { zin } from './missies.js';

const K = 'Het Klokhuis'; const J = 'NOS Jeugdjournaal';
const WENSEN = { wifi: ['computer'], internet: ['computer'], programmeren: ['programmeren', 'game-maken'], 'wat-is-ai': ['computer'], 'ai-beeld': ['animeren'], 'ai-video': ['nepnieuws', 'animeren'], deepfake: ['nepnieuws'], phishing: ['nepnieuws', 'hacken'], tweestaps: ['hacken'], animatie: ['animeren'], 'stop-motion': ['animeren'], 'chatgpt-nieuws': ['nepnieuws'], 'ai-volgt': ['apps', 'bedrijf'] }; // ids uit leerwensen.js
const film = (id, youtubeId, titel, kanaal, tint, leerdoelen, kijk, vragen, door) => ({ id, youtubeId, titel, kanaal, tint, leerdoelen, wensen: WENSEN[id] || [], kijk, door, velden: vragen.map(([v, n, r], i) => zin(`v${i}`, v, n, r)) });

export const VIDEOS = [
  film('internet', 'VU2Ewf_pJ5w', 'Hoe werkt het internet?', K, 200, ['21A-2'], 'Welke weg legt een bericht af?', [['Leg aan een kind van 8 uit hoe een bericht bij de ander komt', 8, 'Knap. Iets simpel uitleggen kan alleen als je het echt snapt.']], ['Speel Pakketpost', '#/module/pakketpost']),
  film('wifi', 'jG5cwi5xE24', 'Hoe werkt wifi?', K, 170, ['21A-1', '21A-2'], 'Wat reist er door de lucht, en wat gaat er toch door een kabel?', [['Waar in jouw huis is de wifi het slechtst? Hoe komt dat, denk je?', 6, 'Goed bedacht. Muren en afstand maken het signaal zwakker.']], ['Doe de missie Kabeljacht', '#/missie/kabeljacht']),
  film('programmeren', 'fi5M4hKpcCg', 'Wat is programmeren?', 'Skillsdojo', 95, ['22B-1'], 'Wat moet een programmeur heel precies doen?', [['Geef een voorbeeld van een apparaat bij jou thuis dat een programma volgt. Wat doet het?', 6, 'Precies. Er zitten veel meer programma\'s om je heen dan je denkt.']], ['Vlieg door het doolhof', '#/missie/doolhof']),
  film('wat-is-ai', 'xHcv99wuUwA', 'Wat is artificiële intelligentie?', K, 265, ['21D-2', '21D-3'], 'Wat kan AI goed, en wat juist niet?', [['Welke AI gebruik jij wel eens? Waarvoor?', 5, 'Mooi voorbeeld. Ook een zoekmachine en je tijdlijn gebruiken AI.']], ['Train zelf een model', '#/module/train-je-model']),
  film('ai-taal', 'tiuWzQcOWRU', 'AI en taal', K, 285, ['21D-1', '21D-7'], 'Hoe leert een computer praten?', [['Snapt een chatbot wat hij zegt? Leg uit waarom je dat denkt', 7, 'Goed onderbouwd. Een chatbot voorspelt woorden. Dat lijkt op snappen, maar het is iets anders.']], ['Verhoor de bot', '#/module/bot-verhoor']),
  film('ai-beeld', 'duywykgKyD0', 'AI en beeld', K, 320, ['21D-1', '22A-5'], 'Waar haalt AI zijn voorbeelden vandaan?', [['Wie is de maker van een AI-plaatje, vind jij? Waarom?', 7, 'Sterk. Ook rechters en kunstenaars zijn het hier nog niet over eens.']], ['Welk gezicht bestaat echt?', '#/missie/echt-gezicht']),
  film('ai-volgt', 'k3dGKNskf0k', 'AI volgt jou', K, 345, ['23A-1', '21C-3'], 'Wat kan een camera met AI over jou te weten komen?', [['Waar zou jij zo\'n camera goed vinden, en waar niet?', 7, 'Goed dat je beide kanten ziet. De plek en het doel maken veel uit.']], ['Beslis mee in de Toekomstraad', '#/module/toekomstraad']),
  film('mijn-gezicht', 'fQgoTz3-8qM', 'Mag AI mijn gezicht gebruiken?', K, 12, ['23A-1', '23B-4'], 'Wat mag wel en wat mag niet met jouw gezicht?', [['Iemand maakt een nepfoto van jou. Wat doe je als eerste?', 6, 'Goed plan. Bewaar bewijs, vertel het een volwassene en laat de foto weghalen.']], ['Speel Foto Speurder', '#/module/foto-speurder']),
  film('chatgpt-nieuws', 'IiFNxziXjX8', 'Kun je ChatGPT het nieuws vragen?', K, 40, ['21D-4', '21B-2'], 'Hoe vaak klopt het antwoord?', [['Hoe controleer jij of een antwoord van een chatbot klopt?', 6, 'Zo doe je dat. Zoek altijd een tweede bron die je vertrouwt.']], ['Ga op Bronjacht', '#/module/bronjacht']),
  film('computer-presentator', 'hVc8nzHNVRw', 'Deze presentator is een computer', J, 215, ['21A-5', '23C-5'], 'Waaraan merk je dat het geen mens is?', [['Zou jij naar een nieuwslezer kijken die niet bestaat? Waarom wel of niet?', 7, 'Duidelijke mening, met een reden erbij. Dat maakt hem sterk.']], ['Beslis mee in de Toekomstraad', '#/module/toekomstraad']),
  film('stem-klonen', '9pC6ECJyG_I', 'Hoe kloon je een stem met AI?', J, 240, ['21A-5', '23A-2'], 'Hoeveel geluid heeft de computer nodig?', [['Een bekende belt en vraagt snel om geld. Hoe check je of het echt is?', 6, 'Slim. Hang op en bel zelf terug op het nummer dat je al had.']], ['Doe het Link-lab', '#/missie/link-lab']),
  film('ai-video', 'i8MmG259phQ', 'Hoe herken je AI-video\'s?', J, 150, ['21B-2', '21D-7'], 'Welke foutjes verraden een nepvideo?', [['Noem twee dingen waar je op let bij een vreemde video', 5, 'Goed. Kijk ook altijd wie de video plaatst en of het ergens anders staat.']], ['Welk gezicht bestaat echt?', '#/missie/echt-gezicht']),
  film('deepfake', 'GC-f1yrkXqc', 'Hoe herken je een deepfake?', 'Universiteit van Nederland', 305, ['21B-2', '23C-3'], 'Waarom kan een deepfake gevaarlijk zijn?', [['Is een deepfake altijd slecht? Geef een voorbeeld', 6, 'Goed voorbeeld. De techniek is niet goed of slecht. Het gaat om wat iemand ermee doet.']], ['Ga op Bronjacht', '#/module/bronjacht']),
  film('phishing', 'rrOZJQAZOj8', 'Phishing', 'Veilig internetten', 5, ['23A-2', '23A-3', '23A-5'], 'Hoe proberen oplichters je te laten schrikken?', [['Hoe herken je een nepbericht? Noem twee signalen', 5, 'Goed. Haast en een vreemde link zijn de bekendste.']], ['Doe het Link-lab', '#/missie/link-lab']),
  film('tweestaps', 'zNdMqFpqz90', 'Inloggen in twee stappen', 'Veilig internetten', 185, ['23A-3'], 'Waarom is een wachtwoord alleen niet genoeg?', [['Voor welk account zou jij dit als eerste aanzetten? Waarom?', 6, 'Goede keuze. Begin met je mail, want daarmee kun je alle andere wachtwoorden opnieuw instellen.']], ['Speel Glitch Heist', '#/module/glitch-heist']),
  film('animatie', 'VKe84eUcD6c', 'Maak je eigen animaties', K, 330, ['22A-1'], 'Welke truc wil jij zelf proberen?', [['Wat ga jij laten bewegen? Beschrijf het in drie stappen', 6, 'Klinkt als een plan. Een animator begint ook altijd met een schets.']], ['Open de Pixelstudio', '#/maken/pixels']),
  film('stop-motion', '8eZWJAJifrU', 'Een stop-motion maken', K, 25, ['22A-1', '22A-4'], 'Hoe groot zijn de stapjes tussen twee foto\'s?', [['Wat gebeurt er als je de stapjes te groot maakt?', 5, 'Klopt. Dan gaat het schokken. Kleine stapjes maken het vloeiend.']], ['Open de Pixelstudio', '#/maken/pixels']),
];
export const videoById = new Map(VIDEOS.map((v) => [v.id, v]));
/** Zo heet een film in de voortgang (tabel progress). */
export const filmKey = (id) => `film-${id}`;

export const embedUrl = (youtubeId) =>
  `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?rel=0&modestbranding=1&autoplay=1`;
