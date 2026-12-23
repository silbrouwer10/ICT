// Kleurcontrast volgens WCAG 2: verhouding tussen 1 (niet te lezen) en 21 (zwart op wit).
export const isHex = (k) => /^#[0-9a-f]{6}$/i.test(String(k || '').trim());
function licht(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.trim().slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a, b) {
  const [x, y] = [licht(a), licht(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
