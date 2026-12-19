// Like Selah's LineageHero, project grains into a transparent canvas and
// let a damped spring pull each one back after the pointer moves away.
// The portrait sits above the canvas, outside the simulation.
const WIDTH = 960;
const HEIGHT = 768;
const TAU = Math.PI * 2;
const { sin, cos, sqrt } = Math;

const colors = ['#ff243b', '#ff5c57', '#ffd3c4', '#24cdbd', '#6cffe5', '#c5fffa', '#88baff'];

// The stars and the gas use the same soft falloff at different scales.
function makeGlow(color: string) {
  const stamp = document.createElement('canvas');
  stamp.width = stamp.height = 64;
  const context = stamp.getContext('2d')!;
  const fade = context.createRadialGradient(32, 32, 0, 32, 32, 32);
  fade.addColorStop(0, color);
  fade.addColorStop(.35, color + '66');
  fade.addColorStop(1, color + '00');
  context.fillStyle = fade;
  context.fillRect(0, 0, 64, 64);
  return stamp;
}

function cloud(count: number) {
  // Repeatable composition on resize, reduced-motion devices and social cards.
  let seed = 21611;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const normal = () => random() + random() + random() - 1.5;

  return Array.from({ length: count }, (_, i) => {
    // Concentrate the gas into folded, loosely wound arms. Vary their thickness
    // independently so that some areas resolve into stars, others into dust.
    const a = random() * TAU;
    const band = Math.floor(random() * 13);
    const scatter = random() ** 3;
    const phase = band * 2.4 + a * 3 + sin(5 * a + band) * .68;
    const breadth = 32 + 19 * sin(3 * a + .4) + 14 * cos(band * 7);
    const radius = 229 + 32 * sin(3 * a + .7) + 16 * cos(5 * a)
      + breadth * cos(phase) + normal() * (9 + scatter * 122);
    const x = cos(a) * radius + 9 * sin(phase * 2);
    const y = sin(a) * radius * .77 - x * .21 + 18 * sin(4 * a + .9) + 19 * cos(phase);
    const z = sin(phase) * breadth * 1.6 + 54 * cos(a * 2) + normal() * 50;
    const hot = x < -96 + sin(y * .026) * 53 + normal() * 64;
    const tone = random();
    const color = hot ? (tone < .78 ? 0 : tone < .96 ? 1 : 2)
      : tone < .42 ? 3 : tone < .7 ? 4 : tone < .87 ? 5 : 6;
    const star = random() < .036;
    return {
      x, y, z, color, star,
      size: star ? 1.7 + random() * 1.6 : .6 + random() * 1.1,
      light: star ? .92 : .21 + random() * .58,
      mist: i % 24 === 0 ? 46 + random() * 100 : 0,
      phase: random() * TAU, speed: .44 + random() * .53,
      // Local deflection is separate from the orbital motion.
      dx: 0, dy: 0, vx: 0, vy: 0,
    };
  }).sort((a, b) => a.color - b.color);
}

export function mountNebula(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const ctx = context;
  const layer = canvas.parentElement!;
  const hero = canvas.closest<HTMLElement>('.hero')!;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const glows = colors.map(makeGlow);
  let grains: ReturnType<typeof cloud> = [];
  let visible = true, frame = 0, previous = 0, elapsed = 0;
  let pointer: { x: number; y: number } | null = null;
  let wave: { x: number; y: number; start: number } | null = null;
  let tiltX = 0, tiltY = 0, compact = false;
  const active = () => visible && !document.hidden && !reduced.matches;

  function paint(dt: number) {
    const t = elapsed;
    if (wave && t - wave.start > 1.5) wave = null;
    const ease = 1 - Math.exp(-5 * dt);
    tiltX += ((pointer ? pointer.x / WIDTH - .5 : 0) - tiltX) * ease;
    tiltY += ((pointer ? pointer.y / HEIGHT - .5 : 0) - tiltY) * ease;
    const yaw = .24 * sin(t * .37) + tiltX * .73;
    const pitch = .18 * sin(t * .43 + .6) - tiltY * .65;
    const cy = cos(yaw), sy = sin(yaw), cp = cos(pitch), sp = sin(pitch);
    const step = dt * 60;
    const drag = Math.pow(.85, step);
    const scaleX = compact ? 1.15 : 1;
    const scaleY = compact ? .95 : .97;
    const centerY = HEIGHT / 2 + (compact ? 28 : 6);
    const influences = [];
    if (pointer) influences.push({ ...pointer, radius: 0, width: 128, pulse: false });
    if (wave) influences.push({ ...wave, radius: (t - wave.start) * 490, width: 66, pulse: true });
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    ctx.globalCompositeOperation = 'lighter';
    let last = -1;
    for (const p of grains) {
      const drift = t * p.speed + p.phase;
      const x = p.x + 15 * sin(t * .62 + p.y * .022) + 4 * cos(drift);
      const y = p.y + 16 * cos(t * .54 + p.x * .019) + 5 * sin(drift);
      const depth = p.z * cy - x * sy;
      const k = 1110 / (1110 + depth * cp + y * sp);
      const u = WIDTH / 2 + (x * cy + p.z * sy) * k * scaleX;
      const v = centerY + (y * cp - depth * sp) * k * scaleY;
      let force = 0;
      for (const source of influences) {
        const dx = u + p.dx - source.x, dy = v + p.dy - source.y;
        const d = sqrt(dx * dx + dy * dy) || 1;
        const { pulse, radius, width } = source;
        const strength = Math.max(0, 1 - Math.abs(d - radius) / width);
        if (!strength) continue;
        const push = pulse ? strength * 2.65 * (1 - radius / 760) : strength * strength * 4;
        p.vx += (dx - dy * .25) / d * push * step;
        p.vy += (dy + dx * .25) / d * push * step;
        force += strength;
      }
      p.vx = (p.vx - p.dx * .024 * step) * drag;
      p.vy = (p.vy - p.dy * .024 * step) * drag;
      p.dx += p.vx * step;
      p.dy += p.vy * step;
      const px = u + p.dx, py = v + p.dy;
      const light = Math.min(1, (p.light + force * .45) * k * (.85 + .15 * sin(drift * 2)));
      const size = p.size * k * (compact ? 1.64 : 1) * (1 + force * .42);
      if (last !== p.color) {
        ctx.fillStyle = colors[p.color];
        last = p.color;
      }
      if (p.mist || p.star) {
        const r = p.mist || size * 4;
        ctx.globalAlpha = p.mist ? light * .053 : light * .32;
        ctx.drawImage(glows[p.color], px - r, py - r, 2 * r, 2 * r);
      }
      ctx.globalAlpha = light;
      ctx.fillRect(px, py, size, size);
    }
    ctx.globalAlpha = 1;
  }

  function tick(now: number) {
    if (!active()) return;
    frame = requestAnimationFrame(tick);
    if (previous && now - previous < (compact ? 32 : 16)) return;
    const dt = previous ? Math.min(.04, (now - previous) / 1000) : 0;
    previous = now;
    elapsed += dt;
    paint(dt);
  }

  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    pointer = null;
    layer.classList.toggle('is-away', !visible || document.hidden);
    if (active()) frame = requestAnimationFrame(tick);
  }

  function fit() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.round(canvas.clientWidth * dpr);
    const height = Math.round(canvas.clientHeight * dpr);
    if (!width || !height || (grains.length && width === canvas.width && height === canvas.height)) return;
    canvas.width = width;
    canvas.height = height;
    ctx.setTransform(width / WIDTH, 0, 0, height / HEIGHT, 0, 0);
    compact = canvas.clientWidth < 660;
    const count = compact ? 4500 : 12600;
    if (grains.length !== count) grains = cloud(count);
    paint(0);
  }

  function locate(e: PointerEvent) {
    if (!active() || (e.target as Element).closest('a,button,input,label,[role="button"]')) return null;
    const area = canvas.getBoundingClientRect();
    const x = (e.clientX - area.left) / area.width;
    const y = (e.clientY - area.top) / area.height;
    return x >= 0 && x <= 1 && y >= 0 && y <= 1 ? { x: x * WIDTH, y: y * HEIGHT } : null;
  }
  const move = (e: PointerEvent) => { pointer = locate(e); };
  const leave = () => { pointer = null; };
  const release = (e: PointerEvent) => { if (e.pointerType !== 'mouse') leave(); };
  function interact(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return;
    pointer = locate(e);
    if (pointer) wave = { ...pointer, start: elapsed };
  }
  const resize = window.ResizeObserver ? new ResizeObserver(fit) : null;
  const viewport = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  if (resize) resize.observe(canvas);
  else window.addEventListener('resize', fit);
  viewport?.observe(layer);
  hero.addEventListener('pointermove', move, { passive: true });
  hero.addEventListener('pointerdown', interact, { passive: true });
  hero.addEventListener('pointerup', release);
  hero.addEventListener('pointercancel', leave);
  hero.addEventListener('pointerleave', leave);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  fit();
  sync();
  return {
    dispose() {
      cancelAnimationFrame(frame);
      if (resize) resize.disconnect();
      else window.removeEventListener('resize', fit);
      viewport?.disconnect();
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerdown', interact);
      hero.removeEventListener('pointerup', release);
      hero.removeEventListener('pointercancel', leave);
      hero.removeEventListener('pointerleave', leave);
      document.removeEventListener('visibilitychange', sync);
      reduced.removeEventListener('change', sync);
    },
  };
}
