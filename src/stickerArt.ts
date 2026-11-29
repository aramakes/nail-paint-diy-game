// The sticker drawings: one per id in stickerList.ts (the Record type makes a missing one a compile error).
// Each draws centred on (0, 0), about `s` across, with a dark outline so it shows on any nail colour.
import type { StickerId } from './stickerList.ts';

type Ctx = CanvasRenderingContext2D;
const OUT = '#3f2a18';

function ink(ctx: Ctx, s: number, fill: string): void {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = Math.max(1, s * 0.045);
  ctx.strokeStyle = OUT;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

function circle(ctx: Ctx, x: number, y: number, r: number): void {
  ctx.moveTo(x + r, y);
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

function starPath(ctx: Ctx, points: number, outer: number, inner: number): void {
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI / points) * i - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
}

/** Outline every circle first, then fill them all, so overlapping circles read as one shape. */
function blob(ctx: Ctx, s: number, fill: string, circles: [number, number, number][]): void {
  ctx.lineWidth = Math.max(1, s * 0.09);
  ctx.strokeStyle = OUT;
  for (const [x, y, r] of circles) {
    ctx.beginPath();
    circle(ctx, x, y, r);
    ctx.stroke();
  }
  ctx.fillStyle = fill;
  for (const [x, y, r] of circles) {
    ctx.beginPath();
    circle(ctx, x, y, r);
    ctx.fill();
  }
}

function heartPath(ctx: Ctx, r: number): void {
  ctx.moveTo(0, r * 0.85);
  ctx.bezierCurveTo(-r * 1.15, r * 0.05, -r * 0.65, -r * 1.0, 0, -r * 0.4);
  ctx.bezierCurveTo(r * 0.65, -r * 1.0, r * 1.15, r * 0.05, 0, r * 0.85);
  ctx.closePath();
}

export const STICKER_ART: Record<StickerId, (ctx: Ctx, s: number) => void> = {
  star(ctx, s) {
    ctx.beginPath();
    starPath(ctx, 5, s / 2, s * 0.22);
    ink(ctx, s, '#ffd166');
  },

  heart(ctx, s) {
    ctx.beginPath();
    heartPath(ctx, s / 2);
    ink(ctx, s, '#ff5c8a');
  },

  flower(ctx, s) {
    const r = s / 2;
    const petals: [number, number, number][] = [];
    for (let i = 0; i < 5; i++) {
      const a = (Math.PI * 2 * i) / 5 - Math.PI / 2;
      petals.push([Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52, r * 0.42]);
    }
    blob(ctx, s, '#ff9ecb', petals);
    ctx.beginPath();
    circle(ctx, 0, 0, r * 0.3);
    ink(ctx, s, '#ffd166');
  },

  rainbow(ctx, s) {
    const r = s / 2;
    const bands = ['#ff5c5c', '#ffb454', '#ffe066', '#7ed957', '#5ec8ff', '#a78bfa'];
    const w = r * 0.13;
    ctx.lineCap = 'butt';
    bands.forEach((c, i) => {
      ctx.beginPath();
      ctx.arc(0, r * 0.35, r * 0.95 - i * w, Math.PI, 0);
      ctx.lineWidth = w;
      ctx.strokeStyle = c;
      ctx.stroke();
    });
    blob(ctx, s * 0.6, '#ffffff', [
      [-r * 0.72, r * 0.38, r * 0.2],
      [-r * 0.5, r * 0.42, r * 0.17],
    ]);
    blob(ctx, s * 0.6, '#ffffff', [
      [r * 0.72, r * 0.38, r * 0.2],
      [r * 0.5, r * 0.42, r * 0.17],
    ]);
  },

  moon(ctx, s) {
    const R = s * 0.46;
    const d = R * 0.62;
    const h = Math.sqrt(R * R - (d * d) / 4);
    ctx.beginPath();
    ctx.arc(0, 0, R, Math.atan2(-h, d / 2), Math.atan2(h, d / 2), true);
    ctx.arc(d, 0, R, Math.atan2(h, -d / 2), Math.atan2(-h, -d / 2), false);
    ctx.closePath();
    ink(ctx, s, '#ffe9a8');
  },

  sun(ctx, s) {
    const r = s / 2;
    ctx.strokeStyle = '#ffb454';
    ctx.lineWidth = r * 0.14;
    ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62);
      ctx.lineTo(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95);
      ctx.stroke();
    }
    ctx.beginPath();
    circle(ctx, 0, 0, r * 0.48);
    ink(ctx, s, '#ffd166');
  },

  cloud(ctx, s) {
    const r = s / 2;
    blob(ctx, s, '#ffffff', [
      [-r * 0.45, r * 0.12, r * 0.38],
      [0, -r * 0.15, r * 0.5],
      [r * 0.48, r * 0.1, r * 0.4],
      [0, r * 0.25, r * 0.36],
    ]);
  },

  butterfly(ctx, s) {
    const r = s / 2;
    const wing = (x: number, y: number, rx: number, ry: number, a: number, c: string) => {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, a, 0, Math.PI * 2);
      ink(ctx, s, c);
    };
    wing(-r * 0.45, -r * 0.3, r * 0.45, r * 0.36, -0.5, '#c77dff');
    wing(r * 0.45, -r * 0.3, r * 0.45, r * 0.36, 0.5, '#c77dff');
    wing(-r * 0.38, r * 0.38, r * 0.32, r * 0.26, 0.5, '#5ec8ff');
    wing(r * 0.38, r * 0.38, r * 0.32, r * 0.26, -0.5, '#5ec8ff');
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.1, r * 0.6, 0, 0, Math.PI * 2);
    ink(ctx, s, OUT);
    ctx.beginPath();
    ctx.moveTo(-r * 0.04, -r * 0.55);
    ctx.quadraticCurveTo(-r * 0.2, -r * 0.95, -r * 0.35, -r * 0.92);
    ctx.moveTo(r * 0.04, -r * 0.55);
    ctx.quadraticCurveTo(r * 0.2, -r * 0.95, r * 0.35, -r * 0.92);
    ctx.lineWidth = Math.max(1, s * 0.04);
    ctx.stroke();
  },

  paw(ctx, s) {
    const r = s / 2;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.3, r * 0.42, r * 0.36, 0, 0, Math.PI * 2);
    ink(ctx, s, '#8a5a3c');
    for (const [x, y] of [[-r * 0.6, -r * 0.12], [-r * 0.22, -r * 0.5], [r * 0.22, -r * 0.5], [r * 0.6, -r * 0.12]]) {
      ctx.beginPath();
      ctx.ellipse(x, y, r * 0.18, r * 0.23, 0, 0, Math.PI * 2);
      ink(ctx, s, '#8a5a3c');
    }
  },

  crown(ctx, s) {
    const r = s / 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.85, r * 0.5);
    ctx.lineTo(-r * 0.9, -r * 0.45);
    ctx.lineTo(-r * 0.45, -r * 0.05);
    ctx.lineTo(0, -r * 0.7);
    ctx.lineTo(r * 0.45, -r * 0.05);
    ctx.lineTo(r * 0.9, -r * 0.45);
    ctx.lineTo(r * 0.85, r * 0.5);
    ctx.closePath();
    ink(ctx, s, '#ffd166');
    for (const [x, y, c] of [[-r * 0.45, r * 0.22, '#ff5c8a'], [0, r * 0.22, '#5ec8ff'], [r * 0.45, r * 0.22, '#7ed957']] as const) {
      ctx.beginPath();
      circle(ctx, x, y, r * 0.12);
      ink(ctx, s * 0.6, c);
    }
  },

  cherry(ctx, s) {
    const r = s / 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.38, r * 0.25);
    ctx.quadraticCurveTo(-r * 0.2, -r * 0.4, r * 0.1, -r * 0.8);
    ctx.moveTo(r * 0.4, r * 0.3);
    ctx.quadraticCurveTo(r * 0.3, -r * 0.3, r * 0.1, -r * 0.8);
    ctx.strokeStyle = '#3c8d3c';
    ctx.lineWidth = Math.max(1, s * 0.06);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(r * 0.35, -r * 0.72, r * 0.32, r * 0.14, -0.4, 0, Math.PI * 2);
    ink(ctx, s, '#7ed957');
    ctx.beginPath();
    circle(ctx, -r * 0.4, r * 0.48, r * 0.33);
    ink(ctx, s, '#e63946');
    ctx.beginPath();
    circle(ctx, r * 0.42, r * 0.52, r * 0.33);
    ink(ctx, s, '#e63946');
  },

  strawberry(ctx, s) {
    const r = s / 2;
    ctx.beginPath();
    ctx.moveTo(0, r * 0.95);
    ctx.bezierCurveTo(-r * 0.95, r * 0.3, -r * 0.85, -r * 0.6, 0, -r * 0.5);
    ctx.bezierCurveTo(r * 0.85, -r * 0.6, r * 0.95, r * 0.3, 0, r * 0.95);
    ctx.closePath();
    ink(ctx, s, '#ff4d5e');
    ctx.fillStyle = '#ffe066';
    for (const [x, y] of [[-0.35, -0.15], [0, -0.1], [0.35, -0.15], [-0.25, 0.25], [0.25, 0.25], [0, 0.55]]) {
      ctx.beginPath();
      ctx.ellipse(x * r, y * r, r * 0.05, r * 0.08, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // the green top: a squashed star
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 === 0 ? r * 0.42 : r * 0.16;
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const px = Math.cos(a) * rr;
      const py = -r * 0.55 + Math.sin(a) * rr * 0.55;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ink(ctx, s, '#7ed957');
  },

  smile(ctx, s) {
    const r = s / 2;
    ctx.beginPath();
    circle(ctx, 0, 0, r * 0.92);
    ink(ctx, s, '#ffe066');
    ctx.fillStyle = OUT;
    ctx.beginPath();
    ctx.ellipse(-r * 0.32, -r * 0.2, r * 0.1, r * 0.16, 0, 0, Math.PI * 2);
    ctx.ellipse(r * 0.32, -r * 0.2, r * 0.1, r * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, r * 0.05, r * 0.5, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.lineWidth = Math.max(1, s * 0.07);
    ctx.strokeStyle = OUT;
    ctx.lineCap = 'round';
    ctx.stroke();
  },

  lightning(ctx, s) {
    const r = s / 2;
    ctx.beginPath();
    ctx.moveTo(r * 0.15, -r * 0.95);
    ctx.lineTo(-r * 0.55, r * 0.12);
    ctx.lineTo(-r * 0.05, r * 0.12);
    ctx.lineTo(-r * 0.25, r * 0.95);
    ctx.lineTo(r * 0.55, -r * 0.18);
    ctx.lineTo(r * 0.05, -r * 0.18);
    ctx.closePath();
    ink(ctx, s, '#ffd166');
  },

  music(ctx, s) {
    const r = s / 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.2, r * 0.55);
    ctx.lineTo(-r * 0.2, -r * 0.7);
    ctx.lineTo(r * 0.55, -r * 0.88);
    ctx.lineTo(r * 0.55, r * 0.35);
    ctx.lineWidth = Math.max(1.5, s * 0.09);
    ctx.strokeStyle = '#5e60ce';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-r * 0.42, r * 0.58, r * 0.25, r * 0.19, -0.4, 0, Math.PI * 2);
    ink(ctx, s, '#5e60ce');
    ctx.beginPath();
    ctx.ellipse(r * 0.33, r * 0.38, r * 0.25, r * 0.19, -0.4, 0, Math.PI * 2);
    ink(ctx, s, '#5e60ce');
  },

  diamond(ctx, s) {
    const r = s / 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.45, -r * 0.6);
    ctx.lineTo(r * 0.45, -r * 0.6);
    ctx.lineTo(r * 0.9, -r * 0.15);
    ctx.lineTo(0, r * 0.9);
    ctx.lineTo(-r * 0.9, -r * 0.15);
    ctx.closePath();
    ink(ctx, s, '#9be7ff');
    ctx.beginPath();
    ctx.moveTo(-r * 0.9, -r * 0.15);
    ctx.lineTo(r * 0.9, -r * 0.15);
    ctx.moveTo(-r * 0.2, -r * 0.6);
    ctx.lineTo(-r * 0.35, -r * 0.15);
    ctx.lineTo(0, r * 0.9);
    ctx.lineTo(r * 0.35, -r * 0.15);
    ctx.lineTo(r * 0.2, -r * 0.6);
    ctx.lineWidth = Math.max(0.8, s * 0.03);
    ctx.stroke();
  },

  sparkle(ctx, s) {
    const r = s / 2;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.12, -r * 0.12, r, 0);
    ctx.quadraticCurveTo(r * 0.12, r * 0.12, 0, r);
    ctx.quadraticCurveTo(-r * 0.12, r * 0.12, -r, 0);
    ctx.quadraticCurveTo(-r * 0.12, -r * 0.12, 0, -r);
    ctx.closePath();
    ink(ctx, s, '#fff6a8');
  },

  bow(ctx, s) {
    const r = s / 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-r * 0.4, -r * 0.7, -r * 1.0, -r * 0.5, -r * 0.9, 0);
    ctx.bezierCurveTo(-r * 1.0, r * 0.5, -r * 0.4, r * 0.7, 0, 0);
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(r * 0.4, -r * 0.7, r * 1.0, -r * 0.5, r * 0.9, 0);
    ctx.bezierCurveTo(r * 1.0, r * 0.5, r * 0.4, r * 0.7, 0, 0);
    ink(ctx, s, '#ff5c8a');
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.18, r * 0.24, 0, 0, Math.PI * 2);
    ink(ctx, s, '#ff8fb8');
  },

  leaf(ctx, s) {
    const r = s / 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.8, r * 0.8);
    ctx.quadraticCurveTo(-r * 0.9, -r * 0.7, r * 0.85, -r * 0.85);
    ctx.quadraticCurveTo(r * 0.7, r * 0.9, -r * 0.8, r * 0.8);
    ctx.closePath();
    ink(ctx, s, '#7ed957');
    ctx.beginPath();
    ctx.moveTo(-r * 0.8, r * 0.8);
    ctx.lineTo(r * 0.5, -r * 0.5);
    ctx.lineWidth = Math.max(0.8, s * 0.035);
    ctx.stroke();
  },

  mushroom(ctx, s) {
    const r = s / 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.28, 0);
    ctx.lineTo(-r * 0.32, r * 0.85);
    ctx.quadraticCurveTo(0, r * 0.98, r * 0.32, r * 0.85);
    ctx.lineTo(r * 0.28, 0);
    ctx.closePath();
    ink(ctx, s, '#fff1d6');
    ctx.beginPath();
    ctx.moveTo(-r * 0.95, r * 0.12);
    ctx.bezierCurveTo(-r * 0.95, -r * 0.95, r * 0.95, -r * 0.95, r * 0.95, r * 0.12);
    ctx.closePath();
    ink(ctx, s, '#e63946');
    ctx.fillStyle = '#ffffff';
    for (const [x, y, rr] of [[-0.45, -0.2, 0.15], [0.1, -0.5, 0.13], [0.5, -0.12, 0.12]]) {
      ctx.beginPath();
      circle(ctx, x * r, y * r, rr * r);
      ctx.fill();
    }
  },

  cat(ctx, s) {
    const r = s / 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.8, -r * 0.1);
    ctx.lineTo(-r * 0.7, -r * 0.92);
    ctx.lineTo(-r * 0.2, -r * 0.55);
    ctx.lineTo(r * 0.2, -r * 0.55);
    ctx.lineTo(r * 0.7, -r * 0.92);
    ctx.lineTo(r * 0.8, -r * 0.1);
    ctx.bezierCurveTo(r * 0.9, r * 0.9, -r * 0.9, r * 0.9, -r * 0.8, -r * 0.1);
    ctx.closePath();
    ink(ctx, s, '#ffb454');
    ctx.fillStyle = OUT;
    ctx.beginPath();
    ctx.ellipse(-r * 0.3, 0, r * 0.08, r * 0.14, 0, 0, Math.PI * 2);
    ctx.ellipse(r * 0.3, 0, r * 0.08, r * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-r * 0.08, r * 0.2);
    ctx.lineTo(r * 0.08, r * 0.2);
    ctx.lineTo(0, r * 0.3);
    ctx.closePath();
    ctx.fillStyle = '#ff8fb8';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-r * 0.25, r * 0.28);
    ctx.lineTo(-r * 0.75, r * 0.2);
    ctx.moveTo(-r * 0.25, r * 0.35);
    ctx.lineTo(-r * 0.72, r * 0.42);
    ctx.moveTo(r * 0.25, r * 0.28);
    ctx.lineTo(r * 0.75, r * 0.2);
    ctx.moveTo(r * 0.25, r * 0.35);
    ctx.lineTo(r * 0.72, r * 0.42);
    ctx.lineWidth = Math.max(0.6, s * 0.025);
    ctx.strokeStyle = OUT;
    ctx.stroke();
  },

  ladybird(ctx, s) {
    const r = s / 2;
    ctx.beginPath();
    circle(ctx, 0, -r * 0.62, r * 0.3);
    ink(ctx, s, OUT);
    ctx.beginPath();
    circle(ctx, 0, r * 0.1, r * 0.78);
    ink(ctx, s, '#e63946');
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.68);
    ctx.lineTo(0, r * 0.88);
    ctx.lineWidth = Math.max(1, s * 0.04);
    ctx.stroke();
    ctx.fillStyle = OUT;
    for (const [x, y, rr] of [[-0.38, -0.15, 0.14], [0.38, -0.15, 0.14], [-0.42, 0.35, 0.12], [0.42, 0.35, 0.12], [-0.15, 0.6, 0.1], [0.15, 0.6, 0.1]]) {
      ctx.beginPath();
      circle(ctx, x * r, y * r, rr * r);
      ctx.fill();
    }
  },

  shell(ctx, s) {
    const r = s / 2;
    ctx.beginPath();
    ctx.moveTo(0, r * 0.8);
    for (let i = 0; i <= 6; i++) {
      const a = Math.PI + (Math.PI * i) / 6;
      const x = Math.cos(a) * r * 0.92;
      const y = Math.sin(a) * r * 0.92 + r * 0.15;
      if (i === 0) ctx.lineTo(x, y);
      else {
        const pa = Math.PI + (Math.PI * (i - 0.5)) / 6;
        ctx.quadraticCurveTo(Math.cos(pa) * r * 1.08, Math.sin(pa) * r * 1.08 + r * 0.15, x, y);
      }
    }
    ctx.closePath();
    ink(ctx, s, '#ffc4a8');
    ctx.beginPath();
    for (let i = 1; i < 6; i++) {
      const a = Math.PI + (Math.PI * i) / 6;
      ctx.moveTo(0, r * 0.8);
      ctx.lineTo(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85 + r * 0.15);
    }
    ctx.lineWidth = Math.max(0.6, s * 0.03);
    ctx.stroke();
  },

  rocket(ctx, s) {
    const r = s / 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.22, r * 0.55);
    ctx.lineTo(0, r * 0.98);
    ctx.lineTo(r * 0.22, r * 0.55);
    ctx.closePath();
    ink(ctx, s, '#ffb454');
    ctx.beginPath();
    ctx.moveTo(-r * 0.3, r * 0.2);
    ctx.lineTo(-r * 0.62, r * 0.65);
    ctx.lineTo(-r * 0.3, r * 0.55);
    ctx.moveTo(r * 0.3, r * 0.2);
    ctx.lineTo(r * 0.62, r * 0.65);
    ctx.lineTo(r * 0.3, r * 0.55);
    ink(ctx, s, '#e63946');
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.98);
    ctx.bezierCurveTo(r * 0.5, -r * 0.6, r * 0.38, r * 0.3, r * 0.3, r * 0.58);
    ctx.lineTo(-r * 0.3, r * 0.58);
    ctx.bezierCurveTo(-r * 0.38, r * 0.3, -r * 0.5, -r * 0.6, 0, -r * 0.98);
    ctx.closePath();
    ink(ctx, s, '#f4f1ff');
    ctx.beginPath();
    circle(ctx, 0, -r * 0.2, r * 0.17);
    ink(ctx, s, '#5ec8ff');
  },
};

export function drawStickerArt(ctx: Ctx, id: StickerId, x: number, y: number, size: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  STICKER_ART[id](ctx, size);
  ctx.restore();
}
