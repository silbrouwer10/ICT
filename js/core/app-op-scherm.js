// De site als app op het startscherm. De browser bepaalt of dat kan; pas dan tonen we de knop.
let aanbod = null; const wie = new Set();
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); aanbod = e; wie.forEach((cb) => cb()); });
addEventListener('appinstalled', () => { aanbod = null; wie.forEach((cb) => cb()); });
export const kanInstalleren = () => Boolean(aanbod);
export const onInstalleren = (cb) => { wie.add(cb); return () => wie.delete(cb); };
export async function installeer() { const a = aanbod; aanbod = null; await a?.prompt(); wie.forEach((cb) => cb()); }

export function startApp() {
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { /* zonder werkt de site ook */ }));
}
