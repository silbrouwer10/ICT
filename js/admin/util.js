// Gedeelde helpers voor het beheerderspaneel.
// De twee adapters leveren soms camelCase (demo) en soms snake_case (Supabase); `f` leest beide.
export const f = (row, camel) => row?.[camel] ?? row?.[camel.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`)];

export function toCSV(rows, columns) {
  const cell = (v) => {
    const s = v == null ? '' : Array.isArray(v) ? v.join(' ') : typeof v === 'object' ? JSON.stringify(v) : String(v);
    // Voorkom formule-injectie in Excel en escape aanhalingstekens.
    const safe = /^[\s]*[=+\-@\t\r]/.test(s) ? `'${s}` : s;
    return /[",\n\r;]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  return [columns.map((c) => c.label).join(';'), ...rows.map((r) => columns.map((c) => cell(c.get(r))).join(';'))].join('\n');
}

export const fmtDate = (iso) => (iso ? new Date(iso).toLocaleString('nl-NL', { dateStyle: 'short', timeStyle: 'short' }) : '');
