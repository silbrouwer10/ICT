// Gecureerde films. Alleen te zien in Thuis-modus en als het geluidsslot uit staat.
// Altijd via youtube-nocookie.com, en pas geladen nadat de leerling op afspelen klikt.
//
// { id, youtubeId, titel, kanaal, tint (0-360), leerdoelen, kijk, velden }   velden: zie missies.js
export const VIDEOS = [];
export const videoById = new Map(VIDEOS.map((v) => [v.id, v]));
/** Zo heet een film in de voortgang (tabel progress). */
export const filmKey = (id) => `film-${id}`;

export const embedUrl = (youtubeId) =>
  `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?rel=0&modestbranding=1&autoplay=1`;
