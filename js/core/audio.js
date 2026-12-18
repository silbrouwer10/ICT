// Gesynthetiseerde geluidseffecten (Web Audio, geen bestanden). Speelt alleen als:
//   1. het geluidsslot van de docent uit staat, 2. de docent Thuis-modus vrijgeeft, en
//   3. de leerling zelf Thuis-modus aan heeft.

import { soundAllowed } from './classroom-live.js';
import { homeMode } from './session.js';

let ctx = null;

const SOUNDS = {
  click:   [[660, 0.04, 'triangle']],
  goed:    [[523, 0.08, 'triangle'], [784, 0.12, 'triangle']],
  fout:    [[220, 0.12, 'sawtooth']],
  levelup: [[523, 0.08, 'square'], [659, 0.08, 'square'], [784, 0.08, 'square'], [1047, 0.18, 'square']],
};

export const audio = {
  get muted() { return !soundAllowed(homeMode.get()); },
  play(name) {
    if (this.muted || !SOUNDS[name]) return;
    try {
      ctx ||= new AudioContext();
      let t = ctx.currentTime;
      for (const [freq, dur, type] of SOUNDS[name]) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = type; o.frequency.value = freq;
        g.gain.setValueAtTime(0.08, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g).connect(ctx.destination);
        o.start(t); o.stop(t + dur);
        t += dur * 0.9;
      }
    } catch { /* geen audio beschikbaar: stil doorgaan */ }
  },
};
