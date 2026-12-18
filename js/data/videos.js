// Gecureerde video's. Alleen zichtbaar in Thuis-modus en als het geluidsslot uit staat.
// Altijd via youtube-nocookie.com laden (geen tracking-cookies tot de leerling op afspelen klikt).
//
// { id, youtubeId, titel, leerdoelen: [...], minuten }
export const VIDEOS = [];

export const embedUrl = (youtubeId) =>
  `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?rel=0&modestbranding=1`;
