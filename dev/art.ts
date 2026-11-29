// Dev only: draws every sticker, creature and nail shape on one page, for the headless review screenshots.
import { STICKERS } from '../src/stickerList.ts';
import { drawStickerArt } from '../src/stickerArt.ts';
import { drawCreature } from '../src/creatureArt.ts';
import { drawNail } from '../src/paintRender.ts';
import { SUBJECT_KINDS } from '../schemas/spec.ts';
import { NAIL_SLOTS } from '../src/creatures.ts';
import {
  SHAPES,
  addGlitter,
  addSticker,
  blendAt,
  emptyCanvas,
  fillBase,
  paintStroke,
  setShape,
  type NailCanvas,
} from '../src/paintTools.ts';

function fig(parent: string, label: string, w: number, h: number): CanvasRenderingContext2D {
  const f = document.createElement('figure');
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f.append(c, label);
  document.getElementById(parent)!.append(f);
  return c.getContext('2d')!;
}

for (const id of STICKERS) {
  drawStickerArt(fig('white', id, 72, 72), id, 36, 36, 56);
  const ctx = fig('pink', id, 72, 72);
  drawStickerArt(ctx, id, 20, 20, 22);
  drawStickerArt(ctx, id, 44, 44, 44);
}

function sample(i: number): NailCanvas {
  let c = fillBase(emptyCanvas(), ['#ff8fc7', '#7ed957', '#5ec8ff', '#c77dff', '#ffd166', '#ff5c5c'][i % 6]);
  c = paintStroke(c, 'pens', '#ffffff', [{ x: 60, y: 120 }, { x: 150, y: 80 }, { x: 240, y: 120 }], 'marker');
  c = paintStroke(c, 'pens', '#3f2a18', [{ x: 60, y: 200 }, { x: 240, y: 200 }], 'dotter');
  c = addGlitter(c, Array.from({ length: 14 }, (_, k) => ({ x: 70 + k * 12, y: 270 + (k % 3) * 10 })));
  return addSticker(c, STICKERS[i % STICKERS.length], { x: 150, y: 160 }, 80);
}

for (const kind of SUBJECT_KINDS) {
  drawCreature(fig('creatures', `${kind} (bare)`, 260, 260), kind, null, 260);
  const nails = NAIL_SLOTS[kind].map((_, i) => sample(i));
  drawCreature(fig('creatures', `${kind} (painted, nail 1 picked)`, 260, 260), kind, nails, 260, { current: 0 });
}

SHAPES.forEach((shape, i) => {
  let c = setShape(fillBase(emptyCanvas(), '#ffe4f1'), shape);
  c = paintStroke(c, 'spray_paint', '#c77dff', [{ x: 40, y: 80 }, { x: 260, y: 140 }]);
  c = paintStroke(c, 'pens', '#ff5c5c', [{ x: 60, y: 200 }, { x: 240, y: 220 }]);
  c = paintStroke(c, 'pens', '#5ec8ff', [{ x: 70, y: 205 }, { x: 230, y: 230 }]);
  c = blendAt(c, { x: 150, y: 215 }, 40);
  c = addSticker(c, STICKERS[i * 5], { x: 150, y: 290 }, 60);
  const wet = i % 2 === 0;
  if (!wet) c = { ...c, dryness: 1 };
  drawNail(fig('nails', `${shape} ${wet ? '(wet)' : '(dry)'}`, 150, 180), c, 150, 180);
});
