// Step 5: the pen, bucket and star tools on the nail, plus a dryer that fills up while held.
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

// Dryer: hold the button; the meter fills in DRY_MS, then the nail is dry.
const DRY_MS = 4000;
const dryer = document.getElementById('dryer') as HTMLButtonElement;
const fill = document.getElementById('fill') as HTMLDivElement;
const state = document.getElementById('state') as HTMLParagraphElement;
let progress = 0;
let holding = false;
let lastTime = 0;

function dryFrame(now: number): void {
  if (!holding) return;
  progress = Math.min(1, progress + (now - lastTime) / DRY_MS);
  lastTime = now;
  fill.style.width = `${progress * 100}%`;
  if (progress >= 1) {
    holding = false;
    state.textContent = 'Dry';
    return;
  }
  requestAnimationFrame(dryFrame);
}

dryer.addEventListener('pointerdown', () => {
  if (progress >= 1) return;
  holding = true;
  lastTime = performance.now();
  state.textContent = 'Drying…';
  requestAnimationFrame(dryFrame);
});
const stopDrying = () => {
  holding = false;
  if (progress < 1) state.textContent = 'Wet';
};
dryer.addEventListener('pointerup', stopDrying);
dryer.addEventListener('pointerleave', stopDrying);
