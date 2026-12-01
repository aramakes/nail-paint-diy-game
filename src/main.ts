// Step 3: pick a colour, tap the nail with the bucket to fill it, or drag on it with the pen.
import { bucketFill, drawNailOutline, penSegment, starSticker } from './nail.ts';

const canvas = document.getElementById('nail') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const colour = document.getElementById('colour') as HTMLInputElement;
const tool = document.getElementById('tool') as HTMLSelectElement;

ctx.clearRect(0, 0, canvas.width, canvas.height);
drawNailOutline(ctx);

/** Pointer position in canvas pixels. */
function at(e: PointerEvent): [number, number] {
  const r = canvas.getBoundingClientRect();
  return [((e.clientX - r.left) * canvas.width) / r.width, ((e.clientY - r.top) * canvas.height) / r.height];
}

let last: [number, number] | null = null;
let moved = false;

canvas.addEventListener('pointerdown', (e) => {
  last = at(e);
  moved = false;
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (last === null) return;
  const now = at(e);
  penSegment(ctx, last, now, colour.value);
  last = now;
  moved = true;
});
canvas.addEventListener('pointerup', () => {
  // a tap that did not drag: the star tool places a star, otherwise the bucket fills; a drag was the pen
  if (!moved && tool.value === 'star' && last) starSticker(ctx, last[0], last[1], 34, colour.value);
  else if (!moved) bucketFill(ctx, colour.value);
  last = null;
});
