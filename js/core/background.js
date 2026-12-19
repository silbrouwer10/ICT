// Subtiele, interactieve canvas-achtergrond: een veld van "datapunten" dat zachtjes drijft
// en naar de muis toe oplicht. Pauzeert als het tabblad verborgen is en respecteert reduced motion.

export function startBackground(canvas) {
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = { x: -9999, y: -9999 };
  let w, h, dpr, points, raf;
  let tick = 0; let h1 = 255; let h2 = 190;

  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round((w * h) / 16000);
    points = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.15, vy: (Math.random() - 0.5) * 0.15,
      r: Math.random() * 1.4 + 0.4, alt: Math.random() >= 0.7,
    }));
  };

  const frame = () => {
    const light = document.documentElement.dataset.theme === 'light';
    if (!(tick++ % 30)) { const cs = getComputedStyle(document.documentElement); h1 = Number(cs.getPropertyValue('--bg-h1')) || 255; h2 = Number(cs.getPropertyValue('--bg-h2')) || 190; }
    ctx.clearRect(0, 0, w, h);
    for (const p of points) {
      if (!reduce) { p.x = (p.x + p.vx + w) % w; p.y = (p.y + p.vy + h) % h; }
      const d = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      const glow = Math.max(0, 1 - d / 180);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r + glow * 2, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${p.alt ? h2 : h1}, 90%, ${light ? 55 : 70}%, ${(light ? 0.18 : 0.25) + glow * 0.6})`;
      ctx.fill();
      if (glow > 0.15) {
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = `hsla(${p.alt ? h2 : h1}, 90%, 70%, ${glow * 0.18})`; ctx.lineWidth = 1; ctx.stroke();
      }
    }
    raf = requestAnimationFrame(frame);
  };

  addEventListener('resize', resize);
  addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf); else raf = requestAnimationFrame(frame);
  });
  resize();
  raf = requestAnimationFrame(frame);
}
