// The sticker drawings in the basic style: one plain flat shape per id in stickerList.ts (the Record type makes a
// missing one a compile error). Each draws centred on (0, 0), about `s` across, with a thin dark outline.
import type { StickerId } from './stickerList.ts';

type Ctx = CanvasRenderingContext2D;
const OUT = '#333333';

function fillShape(ctx: Ctx, s: number, fill: string): void {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = Math.max(1, s * 0.03);
  ctx.strokeStyle = OUT;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function circle(ctx: Ctx, x: number, y: number, r: number): void {
  ctx.moveTo(x + r, y);
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

/** A regular polygon (or star when `inner` is given), pointing up. */
function polygon(ctx: Ctx, n: number, r: number, inner?: number): void {
  const pts = n * (inner === undefined ? 1 : 2);
  for (let i = 0; i < pts; i++) {
    const rad = i % 2 === 0 || inner === undefined ? r : inner;
    const a = -Math.PI / 2 + (i * Math.PI * 2) / pts;
    const x = Math.cos(a) * rad;
    const y = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

const star = (ctx: Ctx, s: number, fill: string) => {
  ctx.beginPath();
  polygon(ctx, 5, s * 0.5, s * 0.22);
  fillShape(ctx, s, fill);
};

const blob = (ctx: Ctx, s: number, fill: string, rx: number, ry: number) => {
  ctx.beginPath();
  ctx.ellipse(0, 0, s * rx, s * ry, 0, 0, Math.PI * 2);
  fillShape(ctx, s, fill);
};

const dot = (ctx: Ctx, s: number, fill: string, x: number, y: number, r: number) => {
  ctx.beginPath();
  circle(ctx, x * s, y * s, r * s);
  fillShape(ctx, s, fill);
};

/** Two overlapping circles in one colour: flower petals, clouds, a cherry pair. */
const pair = (ctx: Ctx, s: number, fill: string, dx: number, r: number) => {
  ctx.beginPath();
  circle(ctx, -s * dx, 0, s * r);
  circle(ctx, s * dx, 0, s * r);
  fillShape(ctx, s, fill);
};

const heart = (ctx: Ctx, s: number, fill: string) => {
  ctx.beginPath();
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(-s * 0.6, -s * 0.05, -s * 0.3, -s * 0.5, 0, -s * 0.2);
  ctx.bezierCurveTo(s * 0.3, -s * 0.5, s * 0.6, -s * 0.05, 0, s * 0.35);
  fillShape(ctx, s, fill);
};

const crescent = (ctx: Ctx, s: number, fill: string) => {
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.45, Math.PI * 0.25, Math.PI * 1.75);
  ctx.arc(s * 0.15, 0, s * 0.36, Math.PI * 1.7, Math.PI * 0.3, true);
  fillShape(ctx, s, fill);
};

const bolt = (ctx: Ctx, s: number, fill: string) => {
  ctx.beginPath();
  ctx.moveTo(s * 0.1, -s * 0.5);
  ctx.lineTo(-s * 0.3, s * 0.05);
  ctx.lineTo(0, s * 0.05);
  ctx.lineTo(-s * 0.1, s * 0.5);
  ctx.lineTo(s * 0.3, -s * 0.05);
  ctx.lineTo(0, -s * 0.05);
  ctx.closePath();
  fillShape(ctx, s, fill);
};

const diamond = (ctx: Ctx, s: number, fill: string) => {
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.45);
  ctx.lineTo(s * 0.4, 0);
  ctx.lineTo(0, s * 0.45);
  ctx.lineTo(-s * 0.4, 0);
  ctx.closePath();
  fillShape(ctx, s, fill);
};

export const STICKER_ART: Record<StickerId, (ctx: Ctx, s: number) => void> = {
  star: (ctx, s) => star(ctx, s, '#ffd84d'),
  heart: (ctx, s) => heart(ctx, s, '#ff6f9c'),
  flower: (ctx, s) => {
    pair(ctx, s, '#ffb3d9', 0.2, 0.2);
    dot(ctx, s, '#ffd84d', 0, 0, 0.12);
  },
  rainbow: (ctx, s) => {
    ctx.beginPath();
    ctx.arc(0, s * 0.2, s * 0.42, Math.PI, 0);
    ctx.lineWidth = s * 0.14;
    ctx.strokeStyle = '#ff6f9c';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, s * 0.2, s * 0.28, Math.PI, 0);
    ctx.strokeStyle = '#ffd84d';
    ctx.stroke();
  },
  moon: (ctx, s) => crescent(ctx, s, '#ffe98a'),
  sun: (ctx, s) => {
    ctx.beginPath();
    polygon(ctx, 8, s * 0.48, s * 0.36);
    fillShape(ctx, s, '#ffb347');
    dot(ctx, s, '#ffd84d', 0, 0, 0.26);
  },
  cloud: (ctx, s) => pair(ctx, s, '#ffffff', 0.18, 0.22),
  butterfly: (ctx, s) => {
    pair(ctx, s, '#b58cff', 0.22, 0.2);
    dot(ctx, s, OUT, 0, 0, 0.05);
  },
  paw: (ctx, s) => {
    blob(ctx, s, '#f2b880', 0.3, 0.26);
    dot(ctx, s, '#f2b880', -0.2, -0.24, 0.1);
    dot(ctx, s, '#f2b880', 0, -0.32, 0.1);
    dot(ctx, s, '#f2b880', 0.2, -0.24, 0.1);
  },
  crown: (ctx, s) => {
    ctx.beginPath();
    ctx.moveTo(-s * 0.4, s * 0.25);
    ctx.lineTo(-s * 0.4, -s * 0.2);
    ctx.lineTo(-s * 0.2, 0);
    ctx.lineTo(0, -s * 0.35);
    ctx.lineTo(s * 0.2, 0);
    ctx.lineTo(s * 0.4, -s * 0.2);
    ctx.lineTo(s * 0.4, s * 0.25);
    ctx.closePath();
    fillShape(ctx, s, '#ffd84d');
  },
  cherry: (ctx, s) => pair(ctx, s, '#e0344f', 0.2, 0.2),
  strawberry: (ctx, s) => {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.42);
    ctx.lineTo(-s * 0.35, -s * 0.15);
    ctx.lineTo(s * 0.35, -s * 0.15);
    ctx.closePath();
    fillShape(ctx, s, '#e0344f');
  },
  smile: (ctx, s) => {
    blob(ctx, s, '#ffd84d', 0.42, 0.42);
    dot(ctx, s, OUT, -0.15, -0.1, 0.04);
    dot(ctx, s, OUT, 0.15, -0.1, 0.04);
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.22, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.lineWidth = s * 0.05;
    ctx.strokeStyle = OUT;
    ctx.stroke();
  },
  lightning: (ctx, s) => bolt(ctx, s, '#ffd84d'),
  music: (ctx, s) => {
    dot(ctx, s, OUT, -0.12, 0.25, 0.12);
    dot(ctx, s, OUT, 0.18, 0.18, 0.12);
    ctx.beginPath();
    ctx.moveTo(-s * 0.0, s * 0.25);
    ctx.lineTo(-s * 0.0, -s * 0.35);
    ctx.lineTo(s * 0.3, -s * 0.25);
    ctx.lineWidth = s * 0.05;
    ctx.strokeStyle = OUT;
    ctx.stroke();
  },
  diamond: (ctx, s) => diamond(ctx, s, '#5ec8ff'),
  sparkle: (ctx, s) => star(ctx, s * 0.8, '#ffffff'),
  bow: (ctx, s) => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-s * 0.4, -s * 0.25);
    ctx.lineTo(-s * 0.4, s * 0.25);
    ctx.closePath();
    ctx.moveTo(0, 0);
    ctx.lineTo(s * 0.4, -s * 0.25);
    ctx.lineTo(s * 0.4, s * 0.25);
    ctx.closePath();
    fillShape(ctx, s, '#ff6f9c');
  },
  leaf: (ctx, s) => {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.45);
    ctx.quadraticCurveTo(s * 0.4, 0, 0, s * 0.45);
    ctx.quadraticCurveTo(-s * 0.4, 0, 0, -s * 0.45);
    fillShape(ctx, s, '#7ed957');
  },
  mushroom: (ctx, s) => {
    blob(ctx, s, '#ff6f6f', 0.42, 0.3);
    ctx.beginPath();
    ctx.rect(-s * 0.1, 0, s * 0.2, s * 0.35);
    fillShape(ctx, s, '#fff1e6');
  },
  cat: (ctx, s) => {
    blob(ctx, s, '#ffb36b', 0.36, 0.3);
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, -s * 0.12);
    ctx.lineTo(-s * 0.3, -s * 0.4);
    ctx.lineTo(-s * 0.08, -s * 0.22);
    ctx.lineTo(s * 0.08, -s * 0.22);
    ctx.lineTo(s * 0.3, -s * 0.4);
    ctx.lineTo(s * 0.3, -s * 0.12);
    ctx.closePath();
    fillShape(ctx, s, '#ffb36b');
  },
  ladybird: (ctx, s) => {
    blob(ctx, s, '#e0344f', 0.4, 0.34);
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.34);
    ctx.lineTo(0, s * 0.34);
    ctx.lineWidth = s * 0.03;
    ctx.strokeStyle = OUT;
    ctx.stroke();
    dot(ctx, s, OUT, -0.15, -0.1, 0.06);
    dot(ctx, s, OUT, 0.15, 0.08, 0.06);
  },
  shell: (ctx, s) => {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.4);
    ctx.lineTo(-s * 0.4, -s * 0.2);
    ctx.quadraticCurveTo(0, -s * 0.5, s * 0.4, -s * 0.2);
    ctx.closePath();
    fillShape(ctx, s, '#ffc2d9');
  },
  rocket: (ctx, s) => {
    blob(ctx, s, '#e6e6e6', 0.16, 0.4);
    ctx.beginPath();
    ctx.moveTo(-s * 0.16, s * 0.1);
    ctx.lineTo(-s * 0.32, s * 0.32);
    ctx.lineTo(-s * 0.16, s * 0.3);
    ctx.closePath();
    ctx.moveTo(s * 0.16, s * 0.1);
    ctx.lineTo(s * 0.32, s * 0.32);
    ctx.lineTo(s * 0.16, s * 0.3);
    ctx.closePath();
    fillShape(ctx, s, '#ff6f6f');
  },
};

export function drawStickerArt(ctx: Ctx, id: StickerId, x: number, y: number, size: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  STICKER_ART[id](ctx, size);
  ctx.restore();
}
