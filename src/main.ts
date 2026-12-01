// Step 2: pick a colour, then tap the nail with the bucket to fill it.
import { bucketFill, drawNailOutline } from './nail.ts';

const canvas = document.getElementById('nail') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const colour = document.getElementById('colour') as HTMLInputElement;

ctx.clearRect(0, 0, canvas.width, canvas.height);
drawNailOutline(ctx);

canvas.addEventListener('click', () => {
  bucketFill(ctx, colour.value);
});
