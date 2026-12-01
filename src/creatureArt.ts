// Draws each creature with its nails on it, in the basic style: one flat shape per body part, a thin outline,
// no details. Positions follow the slots in creatures.ts, so the nails sit where they did in rev-1.
import type { SubjectKind } from '../schemas/spec.ts';
import { CREATURE_SIZE, NAIL_SLOTS, type NailSlot } from './creatures.ts';
import { emptyCanvas, type NailCanvas } from './paintTools.ts';
import { drawNail } from './paintRender.ts';

type Ctx = CanvasRenderingContext2D;
const OUT = '#333333';

/** A flat filled shape with a thin outline. */
function flat(ctx: Ctx, fill: string, draw: () => void): void {
  ctx.beginPath();
  draw();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = OUT;
  ctx.stroke();
}

/** A thick straight stroke with an outline: a finger, a leg. */
function limb(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, w: number, fill: string): void {
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = OUT;
  ctx.lineWidth = w + 6;
  ctx.stroke();
  ctx.strokeStyle = fill;
  ctx.lineWidth = w;
  ctx.stroke();
}

/** A point past the slot, along the line from `from` through it: where a finger or toe ends. */
function beyond(from: [number, number], slot: NailSlot, by: number): [number, number] {
  const dx = slot.x - from[0];
  const dy = slot.y - from[1];
  const len = Math.hypot(dx, dy) || 1;
  return [slot.x + (dx / len) * by, slot.y + (dy / len) * by];
}

function drawHand(ctx: Ctx): void {
  const s = NAIL_SLOTS.human;
  const bases: [number, number][] = [[168, 300], [158, 230], [204, 218], [250, 230], [288, 252]];
  const widths = [50, 44, 46, 44, 38];
  s.forEach((slot, i) => {
    const tip = beyond(bases[i], slot, slot.w * 0.32);
    limb(ctx, bases[i][0], bases[i][1], tip[0], tip[1], widths[i], '#f3c6a5');
  });
  flat(ctx, '#f3c6a5', () => ctx.ellipse(218, 292, 92, 82, 0, 0, Math.PI * 2));
}

function drawPaw(ctx: Ctx): void {
  flat(ctx, '#f2b880', () => ctx.ellipse(200, 215, 160, 150, 0, 0, Math.PI * 2));
  flat(ctx, '#ff9eb5', () => ctx.ellipse(200, 282, 78, 60, 0, 0, Math.PI * 2));
}

function drawBeetle(ctx: Ctx): void {
  const s = NAIL_SLOTS.insect;
  const hips: [number, number][] = [[168, 160], [158, 215], [168, 270], [232, 160], [242, 215], [232, 270]];
  s.forEach((slot, i) => {
    const [hx, hy] = hips[i];
    const side = i < 3 ? -1 : 1;
    const knee: [number, number] = [hx + side * 55, (hy + slot.y) / 2 - 18];
    limb(ctx, hx, hy, knee[0], knee[1], 10, OUT);
    limb(ctx, knee[0], knee[1], slot.x, slot.y, 10, OUT);
  });
  flat(ctx, '#4cc38a', () => ctx.ellipse(200, 262, 88, 108, 0, 0, Math.PI * 2));
  flat(ctx, '#3a9a6a', () => ctx.ellipse(200, 150, 60, 40, 0, 0, Math.PI * 2));
  flat(ctx, '#3a9a6a', () => ctx.ellipse(200, 82, 36, 30, 0, 0, Math.PI * 2));
}

function drawDragonFoot(ctx: Ctx): void {
  const s = NAIL_SLOTS.mythical;
  const bases: [number, number][] = [[160, 250], [200, 235], [240, 250]];
  s.forEach((slot, i) => {
    const tip = beyond(bases[i], slot, -slot.w * 0.2);
    limb(ctx, bases[i][0], bases[i][1], tip[0], tip[1], 62, '#8e6bd8');
  });
  flat(ctx, '#8e6bd8', () => ctx.ellipse(200, 278, 120, 90, 0, 0, Math.PI * 2));
}

const BODIES: Record<SubjectKind, (ctx: Ctx) => void> = {
  human: drawHand,
  animal: drawPaw,
  insect: drawBeetle,
  mythical: drawDragonFoot,
};

/**
 * The creature, `size` pixels square, with its nails painted on.
 * `nails` null shows bare nails; `current` rings the nail being painted.
 */
export function drawCreature(
  ctx: Ctx,
  kind: SubjectKind,
  nails: readonly NailCanvas[] | null,
  size: number,
  opts: { current?: number; clear?: boolean } = {},
): void {
  if (opts.clear ?? true) ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.scale(size / CREATURE_SIZE, size / CREATURE_SIZE);
  BODIES[kind](ctx);
  const bare = emptyCanvas();
  NAIL_SLOTS[kind].forEach((slot, i) => {
    const w = slot.w;
    const h = w * 1.2;
    ctx.save();
    ctx.translate(slot.x, slot.y);
    ctx.rotate(slot.angle);
    if (opts.current === i) {
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.75, h * 0.7, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#ff4fa3';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.translate(-w / 2, -h / 2);
    drawNail(ctx, nails?.[i] ?? bare, w, h, { clear: false, outline: 2 });
    ctx.restore();
  });
  ctx.restore();
}
