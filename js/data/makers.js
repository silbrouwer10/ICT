// Het Maaklab: makers zijn open werkplaatsen. Elke maker heeft drie uitdagingen; elke uitdaging is een ster.
// Alles wat een leerling maakt blijft op het eigen apparaat en is te downloaden.
export const MAKERS = [
  { id: 'pixels', titel: 'Pixelstudio', pitch: 'Teken beeldje voor beeldje en laat je figuur bewegen. Download hem als GIF.', leert: 'Hoe een computer plaatjes en animaties opslaat', leerdoelen: ['22A-1', '21A-3'] },
  { id: 'beats', titel: 'Beatlab', pitch: 'Klik een beat en een melodie in elkaar. Download je track.', leert: 'Hoe muziek uit enen en nullen bestaat', leerdoelen: ['22A-1', '22B-2'] },
  { id: 'website', titel: 'Webstudio', pitch: 'Typ echte HTML en CSS. Je pagina verandert terwijl je typt.', leert: 'Hoe een website in elkaar zit', leerdoelen: ['22A-2', '22A-4', '22B-4'] },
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
