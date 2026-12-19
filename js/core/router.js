// Minimale hash-router: #/hub, #/module/<id>, #/login, enz. Werkt op GitHub Pages zonder serverconfig.

const routes = [];
let notFound = () => {};

export function route(pattern, handler) {
  const keys = [];
  const re = new RegExp(`^${pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; })}$`);
  routes.push({ re, keys, handler });
}
export function fallback(handler) { notFound = handler; }
export function go(path) { location.hash = `#${path}`; }
/** Query-parameters na het pad, bijv. #/module/x?niveau=pro. */
export const query = () => new URLSearchParams(location.hash.split('?')[1] || '');

export function startRouter() {
  const run = () => {
    const path = location.hash.slice(1).split('?')[0] || '/';
    for (const r of routes) {
      const m = path.match(r.re);
      if (m) return r.handler(Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])])));
    }
    return notFound(path);
  };
  addEventListener('hashchange', run);
  run();
}
