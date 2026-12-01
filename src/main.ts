// Step 1: show the nail outline.
import { drawNailOutline } from './nail.ts';

const canvas = document.getElementById('nail') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;

ctx.clearRect(0, 0, canvas.width, canvas.height);
drawNailOutline(ctx);
