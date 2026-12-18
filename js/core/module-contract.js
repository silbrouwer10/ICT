// Het vaste contract tussen de Core Engine en elke game of Web-Missie in /js/modules/.
//
// Een modulebestand exporteert standaard een object (of class-instantie) met:
//
//   init(ctx)        Eenmalig. ctx = { root, level, audio, feedback, store, meta }
//                      root      HTMLElement waarin de module tekent (leeg, schoon)
//                      level     'starter' | 'pro' | 'master' | 'eindeloos'
//                      audio     { play(name), get muted() } — respecteert het geluidsslot
//                      feedback  { coach(tekst, {type}), hint(tekst), burst(x, y) }
//                      store     per-module opslag: get(key), set(key, value)
//                      meta      het eigen item uit module-register.js
//   start()          Begin de ronde (game-loop aan, timers aan).
//   pause()          Optioneel. Wordt aangeroepen bij "Kijk op het bord". Stop loops en geluid.
//   resume()         Optioneel. Ga verder waar je was.
//   destroy()        Ruim alles op: listeners, requestAnimationFrame, timers, DOM.
//   onComplete(cb)   Registreer de callback. De module roept cb(result) aan als een ronde klaar is:
//                      result = { score, stars (0-3), xp, badges?: string[], data?: object }
//
// Regels
//   * Een module raakt niets buiten `root` aan en importeert alleen uit /js/core/.
//   * Geen netwerkverkeer behalve via de Core (Web-Missies openen links met target=_blank rel=noopener).
//   * Feedback is coachend: leg uit waarom, geef bij een fout een visuele hint (B1, korte zinnen).

const REQUIRED = ['init', 'start', 'destroy', 'onComplete'];

/** Controleert of een geladen module het contract volgt. Gooit een duidelijke fout als dat niet zo is. */
export function assertModule(mod, id) {
  const missing = REQUIRED.filter((k) => typeof mod?.[k] !== 'function');
  if (missing.length) throw new Error(`Module "${id}" mist: ${missing.join(', ')}`);
  return mod;
}
