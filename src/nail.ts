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

/** Bucket: fills the whole nail with one colour, then keeps the outline on top. */
export function bucketFill(ctx: CanvasRenderingContext2D, colour: string): void {
  nailPath(ctx);
  ctx.fillStyle = colour;
  ctx.fill();
  drawNailOutline(ctx);
}
