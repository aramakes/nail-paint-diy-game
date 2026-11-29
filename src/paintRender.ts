// Draws a NailCanvas onto a 2D canvas context. Not unit tested: it only paints what paintTools.ts decided.
// Its look is checked by the headless playtest screenshots.
import type { Mark, NailCanvas, NailShape } from './paintTools.ts';
import { drawStickerArt } from './stickerArt.ts';

export const NAIL_W = 300;
export const NAIL_H = 360;

export function nailPath(ctx: CanvasRenderingContext2D, shape: NailShape, w: number, h: number): void {
  ctx.beginPath();
  if (shape === 'round') {
    // a real nail: straight-ish sides, a round tip at the top, a gentle curve at the cuticle
    ctx.moveTo(w * 0.08, h * 0.45);
    ctx.bezierCurveTo(w * 0.08, h * 0.02, w * 0.92, h * 0.02, w * 0.92, h * 0.45);
    ctx.lineTo(w * 0.92, h * 0.9);
    ctx.quadraticCurveTo(w * 0.5, h * 1.0, w * 0.08, h * 0.9);
  } else if (shape === 'square') {
    ctx.moveTo(w * 0.08, h * 0.12);
    ctx.quadraticCurveTo(w * 0.08, h * 0.04, w * 0.18, h * 0.04);
    ctx.lineTo(w * 0.82, h * 0.04);
    ctx.quadraticCurveTo(w * 0.92, h * 0.04, w * 0.92, h * 0.12);
    ctx.lineTo(w * 0.92, h * 0.9);
    ctx.quadraticCurveTo(w * 0.5, h * 1.0, w * 0.08, h * 0.9);
  } else if (shape === 'almond') {
    ctx.moveTo(w * 0.5, h * 0.02);
    ctx.bezierCurveTo(w * 0.78, h * 0.12, w * 0.92, h * 0.35, w * 0.92, h * 0.6);
    ctx.lineTo(w * 0.92, h * 0.9);
    ctx.quadraticCurveTo(w * 0.5, h * 1.0, w * 0.08, h * 0.9);
    ctx.lineTo(w * 0.08, h * 0.6);
    ctx.bezierCurveTo(w * 0.08, h * 0.35, w * 0.22, h * 0.12, w * 0.5, h * 0.02);
  } else {
    // coffin: a flat tip and sides that taper towards it
    ctx.moveTo(w * 0.3, h * 0.03);
    ctx.lineTo(w * 0.7, h * 0.03);
    ctx.lineTo(w * 0.92, h * 0.5);
    ctx.lineTo(w * 0.92, h * 0.9);
    ctx.quadraticCurveTo(w * 0.5, h * 1.0, w * 0.08, h * 0.9);
    ctx.lineTo(w * 0.08, h * 0.5);
  }
  ctx.closePath();
}

/** A small seeded random generator, so spray speckles look the same every time they are drawn. */
function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function polyline(ctx: CanvasRenderingContext2D, m: Mark): void {
  ctx.beginPath();
  m.points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  if (m.points.length === 1) ctx.lineTo(m.points[0].x + 0.01, m.points[0].y);
}

/** Every `gap` pixels along the stroke, call `at` with the position. */
function along(m: Mark, gap: number, at: (x: number, y: number) => void): void {
  at(m.points[0].x, m.points[0].y);
  let carry = 0;
  for (let i = 1; i < m.points.length; i++) {
    const a = m.points[i - 1];
    const b = m.points[i];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    let t = gap - carry;
    while (t <= len) {
      at(a.x + ((b.x - a.x) * t) / len, a.y + ((b.y - a.y) * t) / len);
      t += gap;
    }
    carry = len - (t - gap);
  }
}

function drawMark(ctx: CanvasRenderingContext2D, m: Mark): void {
  ctx.save();
  if (m.kind === 'stroke' && m.soft) {
    // spray paint: a faint mist with speckles around the path
    ctx.globalAlpha = 0.22;
    ctx.strokeStyle = m.colour;
    ctx.lineWidth = m.size * 1.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    polyline(ctx, m);
    ctx.stroke();
    const rand = seeded(Math.round(m.points[0].x * 131 + m.points[0].y * 17) ^ parseInt(m.colour.slice(1), 16));
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = m.colour;
    along(m, 3, (x, y) => {
      for (let k = 0; k < 7; k++) {
        const a = rand() * Math.PI * 2;
        const d = Math.sqrt(rand()) * m.size;
        ctx.beginPath();
        ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.6 + rand() * 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  } else if (m.kind === 'stroke') {
    ctx.strokeStyle = m.colour;
    ctx.lineWidth = m.size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    polyline(ctx, m);
    ctx.stroke();
  } else if (m.kind === 'dots') {
    ctx.fillStyle = m.colour;
    along(m, m.size * 2.4, (x, y) => {
      ctx.beginPath();
      ctx.arc(x, y, m.size / 2, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (m.kind === 'glitter') {
    // sparkles in a few colours, each with a thin outline so they show on any base
    const SPARKLE = ['#ffd166', '#ffffff', '#c9b6ff', '#9be7ff', '#ffb3d9'];
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(120, 90, 40, 0.55)';
    for (const p of m.points) {
      const k = Math.abs(Math.floor(p.x * 7 + p.y * 13));
      ctx.fillStyle = SPARKLE[k % SPARKLE.length];
      ctx.beginPath();
      if (k % 3 === 0) {
        // a little four-point twinkle
        const r = m.size * 1.3;
        ctx.moveTo(p.x, p.y - r);
        ctx.lineTo(p.x + r * 0.3, p.y - r * 0.3);
        ctx.lineTo(p.x + r, p.y);
        ctx.lineTo(p.x + r * 0.3, p.y + r * 0.3);
        ctx.lineTo(p.x, p.y + r);
        ctx.lineTo(p.x - r * 0.3, p.y + r * 0.3);
        ctx.lineTo(p.x - r, p.y);
        ctx.lineTo(p.x - r * 0.3, p.y - r * 0.3);
        ctx.closePath();
      } else {
        ctx.arc(p.x, p.y, m.size * 0.8, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.stroke();
    }
  } else if (m.kind === 'sticker' && m.sticker) {
    drawStickerArt(ctx, m.sticker, m.points[0].x, m.points[0].y, m.size);
  } else if (m.kind === 'blend') {
    // blend: a soft smudge of the mixed colour, fading at the edge
    const p = m.points[0];
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, m.size);
    g.addColorStop(0, m.colour + 'dd');
    g.addColorStop(0.6, m.colour + '88');
    g.addColorStop(1, m.colour + '00');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, m.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Draws the nail. `clear` wipes the area first (off when drawing onto a creature).
 * Wet nails get a strong glossy shine that fades as they dry; dry nails keep a soft one.
 */
export function drawNail(
  ctx: CanvasRenderingContext2D,
  c: NailCanvas,
  w: number = NAIL_W,
  h: number = NAIL_H,
  opts: { clear?: boolean; outline?: number } = {},
): void {
  if (opts.clear ?? true) ctx.clearRect(0, 0, w, h);
  ctx.save();
  nailPath(ctx, c.shape, w, h);
  ctx.clip();
  ctx.fillStyle = c.base;
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.scale(w / NAIL_W, h / NAIL_H);
  for (const m of c.marks) drawMark(ctx, m);
  ctx.restore();
  // shine: always a little, a lot while wet
  const wet = 1 - c.dryness;
  ctx.fillStyle = `rgba(255, 255, 255, ${(0.18 + 0.4 * wet).toFixed(3)})`;
  ctx.beginPath();
  ctx.ellipse(w * 0.3, h * 0.3, w * 0.07, h * 0.18, -0.15, 0, Math.PI * 2);
  ctx.fill();
  if (wet > 0) {
    ctx.fillStyle = `rgba(255, 255, 255, ${(0.25 * wet).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(w * 0.68, h * 0.62, w * 0.04, h * 0.09, -0.15, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.save();
  nailPath(ctx, c.shape, w, h);
  ctx.strokeStyle = '#3f2a18';
  ctx.lineWidth = opts.outline ?? Math.max(1, w / 100);
  ctx.stroke();
  ctx.restore();
}
