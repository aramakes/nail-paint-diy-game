// One nail, drawn on a 300 x 360 canvas: a rounded top and a flat bottom.

export const NAIL_W = 300;
export const NAIL_H = 360;

/** The outline of the nail as a path (no fill, no stroke). */
export function nailPath(ctx: CanvasRenderingContext2D): void {
  ctx.beginPath();
  ctx.moveTo(40, 340);
  ctx.lineTo(40, 150);
  ctx.arc(150, 150, 110, Math.PI, 0);
  ctx.lineTo(260, 330);
  ctx.quadraticCurveTo(150, 350, 40, 340);
  ctx.closePath();
}

/** Draws the empty nail: outline only. */
export function drawNailOutline(ctx: CanvasRenderingContext2D): void {
  nailPath(ctx);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#333';
  ctx.stroke();
}

/** Pen: one line segment, kept inside the nail, with the outline drawn back on top. */
export function penSegment(
  ctx: CanvasRenderingContext2D,
  from: [number, number],
  to: [number, number],
  colour: string,
): void {
  ctx.save();
  nailPath(ctx);
  ctx.clip();
  ctx.beginPath();
  ctx.moveTo(from[0], from[1]);
  ctx.lineTo(to[0], to[1]);
  ctx.lineCap = 'round';
  ctx.lineWidth = 14;
  ctx.strokeStyle = colour;
  ctx.stroke();
  ctx.restore();
  drawNailOutline(ctx);
}

/** Star sticker: a five-point star centred on (x, y), kept inside the nail, outline back on top. */
export function starSticker(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, colour: string): void {
  ctx.save();
  nailPath(ctx);
  ctx.clip();
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? size : size * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#333';
  ctx.stroke();
  ctx.restore();
  drawNailOutline(ctx);
}

/** Bucket: fills the whole nail with one colour, then keeps the outline on top. */
export function bucketFill(ctx: CanvasRenderingContext2D, colour: string): void {
  nailPath(ctx);
  ctx.fillStyle = colour;
  ctx.fill();
  drawNailOutline(ctx);
}
