// Het Maaklab: makers zijn open werkplaatsen. Elke maker heeft drie uitdagingen; elke uitdaging is een ster.
// Alles wat een leerling maakt blijft op het eigen apparaat en is te downloaden.
import { HOBBYS } from './hobbys.js';

const ALLE = HOBBYS.map((h) => h.id);
export const MAKERS = [
  { id: 'game', titel: 'Gamestudio', pitch: 'Bouw je eigen game over jouw hobby. Teken het level, verzin de regels en download hem.', leert: 'Hoe een game werkt: regels, botsingen en testen', leerdoelen: ['22B-3', '22B-4', '22B-5', '22A-4'], hobbys: ALLE, wensen: ['game-maken', 'programmeren'], werelden: true },
  { id: 'app', titel: 'App Studio', pitch: 'Ontwerp een app met schermen, knoppen en lijstjes. De telefoon ernaast doet het meteen.', leert: 'Hoe je een app ontwerpt en test', leerdoelen: ['22A-2', '22A-3', '22A-4', '22B-1'], hobbys: ALLE, wensen: ['apps', 'bedrijf', 'website'], werelden: true },
  { id: 'render', titel: '3D-studio', pitch: 'Bouw met blokjes, zet de zon laag en render een filmpje van je eigen wereld.', leert: 'Hoe een computer licht en 3D uitrekent', leerdoelen: ['22A-1', '22A-4', '21A-3'], hobbys: ['creatief', 'gamen', 'mode', 'outdoor', 'paarden'], wensen: ['animeren', 'game-maken'] },
  { id: 'pixels', titel: 'Pixelstudio', pitch: 'Teken beeldje voor beeldje en laat je figuur bewegen. Download hem als GIF.', leert: 'Hoe een computer plaatjes en animaties opslaat', leerdoelen: ['22A-1', '21A-3'], hobbys: ['creatief', 'gamen'], wensen: ['animeren', 'game-maken'] },
  { id: 'beats', titel: 'Beatlab', pitch: 'Klik een beat en een melodie in elkaar. Download je track.', leert: 'Hoe muziek uit enen en nullen bestaat', leerdoelen: ['22A-1', '22B-2'], hobbys: ['muziek', 'dans', 'vechtsport'], wensen: ['animeren'] },
  { id: 'website', titel: 'Webstudio', pitch: 'Typ echte HTML en CSS. Je pagina verandert terwijl je typt.', leert: 'Hoe een website in elkaar zit', leerdoelen: ['22A-2', '22A-4', '22B-4'], hobbys: ALLE, wensen: ['website', 'programmeren', 'bedrijf'] },
];
export const makerById = new Map(MAKERS.map((m) => [m.id, m]));
export const makerKey = (id) => `maak-${id}`;

/** Gratis gereedschap van buiten. Werkt zonder account. */
export const GEREEDSCHAP = [
  { naam: 'Scratch', url: 'https://scratch.mit.edu/projects/editor/', wat: 'Games en verhalen maken met blokken', icoon: 'boxes' },
  { naam: 'MakeCode Arcade', url: 'https://arcade.makecode.com/', wat: 'Retro games bouwen, met blokken of code', icoon: 'joystick' },
  { naam: 'MakeCode micro:bit', url: 'https://makecode.microbit.org/', wat: 'Een minicomputer programmeren, ook zonder echte micro:bit', icoon: 'binary' },
  { naam: 'Excalidraw', url: 'https://excalidraw.com/', wat: 'Schetsen en schema\'s tekenen', icoon: 'pencil' },
  { naam: 'Openverse', url: 'https://openverse.org/', wat: 'Foto\'s en geluiden die je echt mag gebruiken', icoon: 'image' },
  { naam: 'Squoosh', url: 'https://squoosh.app/', wat: 'Foto\'s kleiner maken en het verschil zien', icoon: 'crop' },
];
