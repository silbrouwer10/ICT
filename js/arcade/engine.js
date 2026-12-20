// Kleine gereedschapskist voor arcade-games: een pauzeerbare game-loop, een klok,
// een canvas dat scherp blijft op elk scherm en een simpel partikelsysteem.

export const RONDE_SECONDEN = 60;
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const rand = (a, b) => a + Math.random() * (b - a);
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** requestAnimationFrame-loop met pauze. `tick(dt)` krijgt seconden; dt is begrensd tegen sprongen. */
export function loop(tick) {
  let raf = 0; let last = 0; let running = false;
  const frame = (t) => {
    if (!running) return;
    const dt = Math.min(0.05, (t - last) / 1000 || 0);
    last = t;
    tick(dt);
    raf = requestAnimationFrame(frame);
  };
  return {
    start() { if (running) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); },
    stop() { running = false; cancelAnimationFrame(raf); },
    get running() { return running; },
  };
}

/** Aftellende klok die alleen loopt als de game loopt. */
export function clock(seconds = RONDE_SECONDEN) {
  let left = seconds;
  return {
    tick(dt) { left = Math.max(0, left - dt); return left; },
    add(s) { left = Math.max(0, left + s); },
    get left() { return left; },
    get frac() { return left / seconds; },
  };
}

/** Canvas dat meeschaalt met zijn houder en scherp blijft (devicePixelRatio). */
export function fitCanvas(canvas, onResize) {
  const ctx = canvas.getContext('2d');
  const size = { w: 0, h: 0 };
  const resize = () => {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(2, devicePixelRatio || 1);
    size.w = r.width; size.h = r.height;
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    onResize?.(size);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  return { ctx, size, destroy: () => ro.disconnect() };
}

/** Partikels voor canvas-games. */
export function particles() {
  const list = [];
  return {
    burst(x, y, color, n = 18, speed = 220) {
      if (reducedMotion()) n = Math.min(n, 4);
      for (let i = 0; i < n; i++) {
        const a = rand(0, Math.PI * 2); const v = rand(speed * 0.3, speed);
        list.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.4, 0.8), max: 0.8, color, r: rand(1.5, 3.5) });
      }
    },
    text(x, y, txt, color) { list.push({ x, y, vx: 0, vy: -50, life: 0.9, max: 0.9, color, txt }); },
    update(dt) {
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.life -= dt; if (p.life <= 0) { list.splice(i, 1); continue; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96; p.vy *= 0.96;
      }
    },
    draw(ctx) {
      for (const p of list) {
        ctx.globalAlpha = Math.max(0, p.life / p.max);
        ctx.fillStyle = p.color;
        if (p.txt) { ctx.font = '800 18px Inter, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(p.txt, p.x, p.y); }
        else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
    },
  };
}

/** Leest een CSS-kleurvariabele uit (zodat canvas-games licht en donker thema volgen). */
export function cssColor(name, el = document.documentElement) {
  return getComputedStyle(el).getPropertyValue(name).trim() || '#fff';
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
