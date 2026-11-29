// Draws each creature with its nails on it: a hand, a paw (the toe beans get painted), a beetle's feet,
// a dragon's talons. Bodies are built around the slots in creatures.ts.
import type { SubjectKind } from '../schemas/spec.ts';
import { CREATURE_SIZE, NAIL_SLOTS, type NailSlot } from './creatures.ts';
import { emptyCanvas, type NailCanvas } from './paintTools.ts';
import { drawNail } from './paintRender.ts';

type Ctx = CanvasRenderingContext2D;
const OUT = '#3f2a18';

/** Thick round-ended lines and circles that read as one outlined body: all outlines first, then all fills. */
function body(ctx: Ctx, fill: string, parts: { lines?: [number, number, number, number, number][]; blobs?: [number, number, number, number][] }): void {
  const lines = parts.lines ?? [];
  const blobs = parts.blobs ?? [];
  ctx.lineCap = 'round';
  for (const pass of ['out', 'fill'] as const) {
    ctx.strokeStyle = pass === 'out' ? OUT : fill;
    ctx.fillStyle = pass === 'out' ? OUT : fill;
    const grow = pass === 'out' ? 7 : 0;
    for (const [x1, y1, x2, y2, w] of lines) {
      ctx.lineWidth = w + grow;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    for (const [x, y, rx, ry] of blobs) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx + grow / 2, ry + grow / 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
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
  body(ctx, '#f3c6a5', {
    lines: [
      ...s.map((slot, i): [number, number, number, number, number] => {
        const tip = beyond(bases[i], slot, slot.w * 0.32);
        return [bases[i][0], bases[i][1], tip[0], tip[1], widths[i]];
      }),
      [215, 330, 215, 400, 120],
    ],
    blobs: [[218, 292, 92, 82]],
  });
  // knuckle creases
  ctx.strokeStyle = 'rgba(63, 42, 24, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (const [x, y] of [[155, 175], [204, 158], [252, 176], [294, 208]]) {
    ctx.moveTo(x - 10, y);
    ctx.quadraticCurveTo(x, y + 4, x + 10, y);
  }
  ctx.stroke();
}

function drawPaw(ctx: Ctx): void {
  body(ctx, '#f2b880', {
    lines: [[200, 300, 200, 400, 190]],
    blobs: [[200, 215, 160, 150]],
  });
  // fur tufts
  ctx.strokeStyle = 'rgba(63, 42, 24, 0.3)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (const [x, y] of [[80, 250], [320, 250], [110, 330], [290, 330]]) {
    ctx.moveTo(x, y);
    ctx.lineTo(x + (x < 200 ? -8 : 8), y + 12);
  }
  ctx.stroke();
  // the big pad stays pink (a rounded top, three soft lobes along the bottom);
  // the four toe beans are the "nails" you paint
  ctx.beginPath();
  ctx.moveTo(200, 212);
  ctx.bezierCurveTo(250, 212, 282, 250, 286, 290);
  ctx.quadraticCurveTo(290, 322, 258, 324);
  ctx.quadraticCurveTo(229, 338, 200, 326);
  ctx.quadraticCurveTo(171, 338, 142, 324);
  ctx.quadraticCurveTo(110, 322, 114, 290);
  ctx.bezierCurveTo(118, 250, 150, 212, 200, 212);
  ctx.closePath();
  ctx.fillStyle = '#ff9eb5';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = OUT;
  ctx.stroke();
}

function drawBeetle(ctx: Ctx): void {
  const s = NAIL_SLOTS.insect;
  const hips: [number, number][] = [[168, 160], [158, 215], [168, 270], [232, 160], [242, 215], [232, 270]];
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  s.forEach((slot, i) => {
    const [hx, hy] = hips[i];
    const side = i < 3 ? -1 : 1;
    const knee: [number, number] = [hx + side * 55, (hy + slot.y) / 2 - 18];
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(knee[0], knee[1]);
    ctx.lineTo(slot.x, slot.y);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 12;
    ctx.stroke();
  });
  // antennae
  ctx.beginPath();
  ctx.moveTo(185, 70);
  ctx.quadraticCurveTo(160, 30, 130, 34);
  ctx.moveTo(215, 70);
  ctx.quadraticCurveTo(240, 30, 270, 34);
  ctx.lineWidth = 5;
  ctx.stroke();
  body(ctx, '#3a9a6a', { blobs: [[200, 82, 36, 30], [200, 150, 60, 40]] });
  body(ctx, '#4cc38a', { blobs: [[200, 262, 88, 108]] });
  ctx.beginPath();
  ctx.moveTo(200, 160);
  ctx.lineTo(200, 368);
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.beginPath();
  ctx.ellipse(165, 220, 14, 36, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  for (const x of [186, 214]) {
    ctx.beginPath();
    ctx.arc(x, 76, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = OUT;
    ctx.beginPath();
    ctx.arc(x + 1, 77, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
  }
}

function drawDragonFoot(ctx: Ctx): void {
  const s = NAIL_SLOTS.mythical;
  const bases: [number, number][] = [[160, 250], [200, 235], [240, 250]];
  body(ctx, '#8e6bd8', {
    lines: [
      ...s.map((slot, i): [number, number, number, number, number] => {
        const tip = beyond(bases[i], slot, -slot.w * 0.2);
        return [bases[i][0], bases[i][1], tip[0], tip[1], 62];
      }),
      [200, 300, 200, 400, 150],
    ],
    blobs: [[200, 278, 120, 90]],
  });
  // scales, only where there is foot under them
  const inFoot = (x: number, y: number) =>
    ((x - 200) / 100) ** 2 + ((y - 278) / 74) ** 2 <= 1 || (x > 140 && x < 260 && y > 300 && y < 392);
  ctx.strokeStyle = 'rgba(63, 42, 24, 0.35)';
  ctx.lineWidth = 2.5;
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 6; col++) {
      const x = 112 + col * 35 + (row % 2) * 17;
      const y = 244 + row * 32;
      if (!inFoot(x, y)) continue;
      ctx.beginPath();
      ctx.arc(x, y, 14, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  }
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
      ctx.fillStyle = 'rgba(255, 143, 199, 0.35)';
      ctx.fill();
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ff4fa3';
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.translate(-w / 2, -h / 2);
    drawNail(ctx, nails?.[i] ?? bare, w, h, { clear: false, outline: 2 });
    ctx.restore();
  });
  ctx.restore();
}
