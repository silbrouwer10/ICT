// Wat leerlingen zelf willen leren bij ICT, gegroepeerd tot wens-tags.
// Afgeleid uit de inventarisatie onder 102 brugklasleerlingen; alleen geaggregeerde aantallen.
// Elke module kan via `wensen` aan één of meer tags hangen, zodat we kunnen laten zien
// "dit wilden jullie zelf leren".

export const LEERWENSEN = [
  { id: 'game-maken',   label: 'Een game maken',             aantal: 29, voorbeelden: ['spel', 'game', 'game programmeren'] },
  { id: 'website',      label: 'Een website bouwen',         aantal: 25, voorbeelden: ['website', 'website bouwen', 'veilige website maken'] },
  { id: 'programmeren', label: 'Programmeren & coderen',     aantal: 10, voorbeelden: ['programmeren', 'coderen', 'codes'] },
  { id: 'presenteren',  label: 'PowerPoint, Word & brieven', aantal: 11, voorbeelden: ['powerpoint', 'word', 'brief voor stage'] },
  { id: 'hacken',       label: 'Hacken & beveiligen',        aantal: 10, voorbeelden: ['hacken', 'veiligheid online', 'veilige website'] },
  { id: 'nepnieuws',    label: 'Nepnieuws & nepmail herkennen', aantal: 4, voorbeelden: ['fake nieuws', 'fake mail'] },
  { id: 'apps',         label: 'Apps maken & slim gebruiken', aantal: 4, voorbeelden: ['app', 'apps handig gebruiken'] },
  { id: 'animeren',     label: 'Animeren, renderen & AI-video', aantal: 4, voorbeelden: ['animeren', 'renderen', '3D', 'AI-filmpjes'] },
  { id: 'computer',     label: 'Snappen hoe je computer werkt', aantal: 6, voorbeelden: ['laptop gebruiken', 'opslaan', 'meer over computers'] },
  { id: 'leren',        label: 'Slim leren & rustig blijven', aantal: 5, voorbeelden: ['met druk omgaan', 'overgaan', 'slimmer worden'] },
  { id: 'bedrijf',      label: 'Een eigen bedrijf',          aantal: null, voorbeelden: ['bedrijf'] }, // te weinig leerlingen om een aantal te noemen
];

export const wensById = new Map(LEERWENSEN.map((w) => [w.id, w]));
