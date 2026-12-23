// Moet het scherm rustig blijven? Dat kan de leerling kiezen in Mijn stijl, of het apparaat vraagt erom.
// Alle bewegende onderdelen kijken hier, zodat één keuze overal geldt.
export const rustig = () => document.documentElement.dataset.beweging === 'rustig' || matchMedia('(prefers-reduced-motion: reduce)').matches;
