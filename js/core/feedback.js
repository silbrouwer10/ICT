// Coachende feedback: korte meldingen onderin het scherm en een partikel-burst bij succes.
// Toon is altijd coachend (B1): wat gebeurde er, waarom, en wat kun je proberen.

import { icon } from './icons.js';
import { esc } from './ui.js';

const TYPES = {
  goed: { icoon: 'check', kleur: '--c-volt' },
  hint: { icoon: 'sparkles', kleur: '--c-amber' },
  fout: { icoon: 'x', kleur: '--c-coral' },
  info: { icoon: 'arrow-right', kleur: '--c-cyan' },
};

function region() {
  let r = document.getElementById('coach-region');
  if (!r) {
    r = Object.assign(document.createElement('div'), { id: 'coach-region', className: 'coach-region' });
    r.setAttribute('aria-live', 'polite');
    document.body.append(r);
  }
  return r;
}

export const feedback = {
  coach(text, { type = 'info', ms = 4500, spel = false } = {}) {
    const t = TYPES[type] || TYPES.info;
    const node = document.createElement('div');
    node.className = 'coach';
    node.style.setProperty('--accent', `var(${t.kleur})`);
    node.innerHTML = `<span class="coach__icon">${icon(t.icoon, { size: 18 })}</span><span>${esc(text)}</span>`;
    const r = region();
    // Een spel toont één melding tegelijk. Anders verdwijnt het speelveld achter oude tips.
    if (spel) { node.dataset.spel = ''; r.querySelectorAll('[data-spel]').forEach((n) => n.remove()); }
    r.append(node);
    while (r.children.length > 3) r.firstElementChild.remove();
    setTimeout(() => { node.classList.add('coach--out'); setTimeout(() => node.remove(), 300); }, ms);
  },
  hint(text, opts = {}) { this.coach(text, { type: 'hint', ms: 6000, ...opts }); },

  /** Partikels vanaf een punt op het scherm (of het midden van een element). */
  burst(x, y, { count = 28, colors = ['--c-volt', '--c-violet', '--c-cyan', '--c-amber'] } = {}) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (x instanceof Element) { const b = x.getBoundingClientRect(); y = b.top + b.height / 2; x = b.left + b.width / 2; }
    const layer = document.createElement('div');
    layer.className = 'burst';
    for (let i = 0; i < count; i++) {
      const p = document.createElement('i');
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const d = 60 + Math.random() * 90;
      p.style.cssText = `left:${x}px;top:${y}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;background:var(${colors[i % colors.length]});`;
      layer.append(p);
    }
    document.body.append(layer);
    setTimeout(() => layer.remove(), 900);
  },
};
