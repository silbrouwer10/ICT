// Laadt een module pas als hij gestart wordt (dynamic import), zodat de hub snel blijft.
import { moduleById } from '../data/module-register.js';
import { assertModule } from './module-contract.js';

let active = null;

export async function mountModule(id, { root, level, ctx = {} }) {
  const meta = moduleById.get(id);
  if (!meta) throw new Error(`Onbekende module: ${id}`);
  if (meta.status === 'gepland') throw new Error(`Module "${meta.titel}" is nog in aanbouw.`);
  await unmountActive();

  const { default: mod } = await import(`../modules/${meta.bestand || `${id}.js`}`);
  assertModule(mod, id);
  root.replaceChildren();
  await mod.init({ root, level, meta, ...ctx });
  active = mod;
  return mod;
}

export async function unmountActive() {
  if (!active) return;
  try { await active.destroy(); } finally { active = null; }
}

export function activeModule() {
  return active;
}
