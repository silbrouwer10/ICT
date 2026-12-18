// Kleine UI-helpers die overal terugkomen.

/** Escape tekst voor gebruik in innerHTML. Gebruik dit voor ALLE tekst die van gebruikers komt. */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

/**
 * Hufterproof klik: voert fn één keer tegelijk uit en zet de knop solang op aria-busy.
 * Extra klikken tijdens het wachten worden genegeerd.
 */
export function guard(button, fn) {
  button.addEventListener('click', async (e) => {
    if (button.getAttribute('aria-busy') === 'true') return;
    button.setAttribute('aria-busy', 'true');
    try { await fn(e, button); } finally { button.removeAttribute('aria-busy'); }
  });
}

/** Wacht een aantal milliseconden. */
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Maak een element van een HTML-string (één root). */
export function el(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

/** Download een bestand in de browser. */
export function download(filename, text, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
