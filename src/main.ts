// The screens. All the rules live in the tested modules; this file wires them to the page.
import spec from '../content/spec.json';
import { validateSpec, type Spec, type Subject } from '../schemas/spec.ts';
import { addSavedColour, pickFromWheel } from './colourWheel.ts';
import {
  PAINT_TOOLS,
  PEN_TYPES,
  SHAPES,
  STICKERS,
  STICKER_SIZES,
  addGlitter,
  addSticker,
  blendAt,
  blowDry,
  fillBase,
  isDry,
  paintStroke,
  setShape,
  type NailCanvas,
  type PaintTool,
  type PenType,
  type Point,
  type StickerId,
} from './paintTools.ts';
import { NAIL_H, NAIL_W, drawNail, nailPath } from './paintRender.ts';
import { drawCreature } from './creatureArt.ts';
import { CREATURE_SIZE, slotAt } from './creatures.ts';
import { drawStickerArt } from './stickerArt.ts';
import {
  canFinish,
  canUndo,
  clearNail,
  copyToAll,
  isPainted,
  nextUnpainted,
  paintedCount,
  selectNail,
  startGame,
  undo,
  updateNail,
  type Game,
} from './game.ts';
import { loadSaved, saveSaved } from './storage.ts';
import { addToGallery, loadGallery, makeDesign, removeFromGallery, saveGallery, type Design } from './gallery.ts';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const dpr = Math.min(2, window.devicePixelRatio || 1);

/** Sharp canvases on tablets: the backing store is dpr times bigger, drawing stays in CSS pixels. */
function hiDpi(canvas: HTMLCanvasElement, w: number, h: number): CanvasRenderingContext2D {
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

function button(className: string, text = ''): HTMLButtonElement {
  const b = document.createElement('button');
  b.className = className;
  b.textContent = text;
  return b;
}

// ---- the spec, checked before anything starts ----
const checked = validateSpec(spec);
const SPEC = spec as Spec;
if (!checked.ok) $('problem').textContent = `The game's spec is not valid: ${checked.errors.join('; ')}`;

const PART: Record<Subject['nailType'], [string, string]> = {
  nails: ['Nail', 'nails'],
  paws: ['Paw', 'paws'],
  claws: ['Claw', 'claws'],
  whatever: ['Foot', 'feet'],
};

// ---- screens ----
const screens = ['choose', 'play', 'done', 'gallery'].map((id) => $<HTMLElement>(id));
function show(id: 'choose' | 'play' | 'done' | 'gallery'): void {
  for (const s of screens) s.hidden = s.id !== id;
  window.scrollTo({ top: 0 });
}

// ---- colour: wheel, lightness, starters, saved ----
const wheel = $<HTMLCanvasElement>('wheel');
const wctx = wheel.getContext('2d')!;
const WS = wheel.width;
const lightInput = $<HTMLInputElement>('lightness');
const currentSwatch = $<HTMLDivElement>('current');
const savedBox = $<HTMLDivElement>('saved');
const startersBox = $<HTMLDivElement>('starters');

const STARTER_COLOURS = ['#ff4fa3', '#ff8fc7', '#e63946', '#ffb454', '#ffe066', '#7ed957', '#5ec8ff', '#5e60ce', '#c77dff', '#ffffff', '#c0c0c0', '#3f2a18'];

let picked = '#ff4fa3';
let lightness = 0.5;
let wheelAt: Point | null = null;
let saved: string[] = loadSaved(localStorage);
let wheelImage: ImageData | null = null;

function paintWheelImage(): void {
  const image = wctx.createImageData(WS, WS);
  for (let y = 0; y < WS; y++) {
    for (let x = 0; x < WS; x++) {
      const p = pickFromWheel(x + 0.5, y + 0.5, WS, lightness);
      if (!p) continue;
      const i = (y * WS + x) * 4;
      image.data[i] = parseInt(p.hex.slice(1, 3), 16);
      image.data[i + 1] = parseInt(p.hex.slice(3, 5), 16);
      image.data[i + 2] = parseInt(p.hex.slice(5, 7), 16);
      image.data[i + 3] = 255;
    }
  }
  wheelImage = image;
}

function drawWheel(): void {
  if (!wheelImage) paintWheelImage();
  wctx.putImageData(wheelImage!, 0, 0);
  if (wheelAt) {
    wctx.beginPath();
    wctx.arc(wheelAt.x, wheelAt.y, 9, 0, Math.PI * 2);
    wctx.lineWidth = 3;
    wctx.strokeStyle = '#ffffff';
    wctx.stroke();
    wctx.beginPath();
    wctx.arc(wheelAt.x, wheelAt.y, 11, 0, Math.PI * 2);
    wctx.lineWidth = 1.5;
    wctx.strokeStyle = '#3f2a18';
    wctx.stroke();
  }
}

function setColour(hex: string): void {
  picked = hex;
  currentSwatch.style.background = hex;
  currentSwatch.title = hex;
  for (const b of document.querySelectorAll<HTMLButtonElement>('.swatch')) {
    b.setAttribute('aria-pressed', String(b.dataset.hex === hex));
  }
}

function swatchButton(hex: string): HTMLButtonElement {
  const b = button('swatch');
  b.style.background = hex;
  b.dataset.hex = hex;
  b.title = hex;
  b.setAttribute('aria-label', `Colour ${hex}`);
  b.addEventListener('click', () => {
    wheelAt = null;
    drawWheel();
    setColour(hex);
  });
  return b;
}

function renderSwatches(): void {
  startersBox.replaceChildren(...STARTER_COLOURS.map(swatchButton));
  savedBox.replaceChildren(...saved.map(swatchButton));
  setColour(picked);
}

function wheelPick(e: PointerEvent): void {
  const rect = wheel.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * WS;
  const y = ((e.clientY - rect.top) / rect.height) * WS;
  const p = pickFromWheel(x, y, WS, lightness);
  if (!p) return;
  wheelAt = { x, y };
  drawWheel();
  setColour(p.hex);
}
wheel.addEventListener('pointerdown', (e) => {
  wheel.setPointerCapture(e.pointerId);
  wheelPick(e);
});
wheel.addEventListener('pointermove', (e) => {
  if (e.buttons & 1) wheelPick(e);
});
// the slider runs from light (left) to dark (right)
lightInput.addEventListener('input', () => {
  lightness = 1 - Number(lightInput.value);
  wheelImage = null;
  if (wheelAt) {
    const p = pickFromWheel(wheelAt.x, wheelAt.y, WS, lightness);
    if (p) setColour(p.hex);
  }
  drawWheel();
});
$<HTMLButtonElement>('save').addEventListener('click', () => {
  saved = addSavedColour(saved, picked);
  saveSaved(localStorage, saved);
  renderSwatches();
  setStatus('Colour saved. It stays here next time too.');
});

// ---- tools ----
type Tool = PaintTool | 'hair_dryer';

const ICON = (paths: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

const TOOL_INFO: Record<Tool, { label: string; icon: string; hint: string }> = {
  pens: {
    label: 'Pens',
    icon: ICON('<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>'),
    hint: 'Drag on the nail to draw. Pick a fine pen, a marker or a dotting pen.',
  },
  spray_paint: {
    label: 'Spray',
    icon: ICON('<rect x="6" y="9" width="8" height="12" rx="2"/><path d="M8 9V6h4v3"/><circle cx="18" cy="5" r=".6"/><circle cx="20" cy="8" r=".6"/><circle cx="17" cy="9" r=".6"/>'),
    hint: 'Drag on the nail to spray a soft mist of colour.',
  },
  paint_buckets: {
    label: 'Bucket',
    icon: ICON('<path d="M5 9h12l-1.5 11h-9z"/><path d="M5 9c0-3 3-5 6-5s6 2 6 5"/><path d="M19 12c1 2 2 3 2 4a2 2 0 01-4 0c0-1 1-2 2-4z"/>'),
    hint: 'Tap the nail to fill it with your colour.',
  },
  stickers: {
    label: 'Stickers',
    icon: ICON('<path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.4 6.8 19l1-5.8L3.5 9.2l5.9-.8z"/>'),
    hint: 'Pick a sticker and a size, then tap the nail to stick it on.',
  },
  glitter: {
    label: 'Glitter',
    icon: ICON('<path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><path d="M6 6l1.5 1.5M16.5 16.5L18 18M18 6l-1.5 1.5M7.5 16.5L6 18"/>'),
    hint: 'Drag on the nail to sprinkle glitter.',
  },
  shape_cut: {
    label: 'Shape',
    icon: ICON('<circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8 16L19 4M16 16L5 4"/>'),
    hint: 'Pick a shape to cut the nail to.',
  },
  blend: {
    label: 'Blend',
    icon: ICON('<circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/>'),
    hint: 'Tap where two colours meet to mix them together.',
  },
  hair_dryer: {
    label: 'Dryer',
    icon: ICON('<path d="M4 8a5 5 0 015-5h6v10H9a5 5 0 01-5-5z"/><path d="M10 13l-1 8h3l1-8"/><path d="M18 5h3M18 8h3M18 11h3"/>'),
    hint: 'Hold the hair dryer on the nail until it is dry.',
  },
};
const TOOLS: Tool[] = ['pens', 'spray_paint', 'paint_buckets', 'stickers', 'glitter', 'blend', 'shape_cut', 'hair_dryer'];
if (TOOLS.length !== PAINT_TOOLS.length + 1) throw new Error('a paint tool is missing from the toolbar');

const PEN_LABELS: Record<PenType, string> = { fine: 'Fine pen', marker: 'Marker', dotter: 'Dotting pen' };
const SIZE_LABELS: Record<keyof typeof STICKER_SIZES, string> = { small: 'Small', medium: 'Medium', big: 'Big' };

let tool: Tool = 'pens';
let pen: PenType = 'fine';
let sticker: StickerId = 'star';
let stickerSize: keyof typeof STICKER_SIZES = 'medium';

const toolsBox = $<HTMLDivElement>('tools');
const optionsBox = $<HTMLDivElement>('options');
const statusLine = $<HTMLParagraphElement>('status');
function setStatus(text: string): void {
  statusLine.textContent = text;
}

function renderTools(): void {
  toolsBox.replaceChildren(
    ...TOOLS.map((t) => {
      const b = button('tool');
      b.innerHTML = `${TOOL_INFO[t].icon}<span>${TOOL_INFO[t].label}</span>`;
      b.setAttribute('aria-pressed', String(t === tool));
      b.addEventListener('click', () => {
        tool = t;
        renderTools();
        renderOptions();
        setStatus(TOOL_INFO[t].hint);
      });
      return b;
    }),
  );
}

function chip(text: string, pressed: boolean, onClick: () => void): HTMLButtonElement {
  const b = button('chip', text);
  b.setAttribute('aria-pressed', String(pressed));
  b.addEventListener('click', onClick);
  return b;
}

const stickerThumbs = new Map<StickerId, HTMLCanvasElement>();
function stickerThumb(id: StickerId): HTMLCanvasElement {
  let c = stickerThumbs.get(id);
  if (!c) {
    c = document.createElement('canvas');
    const ctx = hiDpi(c, 40, 40);
    drawStickerArt(ctx, id, 20, 20, 32);
    stickerThumbs.set(id, c);
  }
  return c;
}

function shapeThumb(shape: (typeof SHAPES)[number]): HTMLCanvasElement {
  const c = document.createElement('canvas');
  const ctx = hiDpi(c, 28, 34);
  nailPath(ctx, shape, 28, 34);
  ctx.fillStyle = '#ffe4f1';
  ctx.fill();
  ctx.strokeStyle = '#3f2a18';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  return c;
}

function renderOptions(): void {
  const kids: HTMLElement[] = [];
  if (tool === 'pens') {
    for (const p of PEN_TYPES) kids.push(chip(PEN_LABELS[p], p === pen, () => ((pen = p), renderOptions())));
  } else if (tool === 'stickers') {
    for (const size of Object.keys(STICKER_SIZES) as (keyof typeof STICKER_SIZES)[]) {
      kids.push(chip(SIZE_LABELS[size], size === stickerSize, () => ((stickerSize = size), renderOptions())));
    }
    const grid = document.createElement('div');
    grid.className = 'stickers';
    for (const id of STICKERS) {
      const b = button('sticker-btn');
      b.title = id;
      b.setAttribute('aria-label', `${id} sticker`);
      b.setAttribute('aria-pressed', String(id === sticker));
      b.append(stickerThumb(id));
      b.addEventListener('click', () => {
        sticker = id;
        for (const o of grid.children) o.setAttribute('aria-pressed', String(o === b));
      });
      grid.append(b);
    }
    kids.push(grid);
  } else if (tool === 'shape_cut' && game) {
    for (const s of SHAPES) {
      const b = chip('', cur().shape === s, () => {
        commit(setShape(cur(), s));
        renderOptions();
      });
      b.classList.add('shape-btn');
      b.append(shapeThumb(s), ` ${s}`);
      kids.push(b);
    }
  }
  optionsBox.replaceChildren(...kids);
}

// ---- the game ----
let subject: Subject | null = null;
let game: Game | null = null;

const nailCanvas = $<HTMLCanvasElement>('nail');
const nctx = hiDpi(nailCanvas, NAIL_W, NAIL_H);
const creatureCanvas = $<HTMLCanvasElement>('creature');
const CV = 260;
const cctx = hiDpi(creatureCanvas, CV, CV);
const strip = $<HTMLDivElement>('strip');
const progress = $<HTMLDivElement>('progress');
const finish = $<HTMLButtonElement>('finish');
const undoBtn = $<HTMLButtonElement>('undo');
const nextBtn = $<HTMLButtonElement>('next');
const dryFill = $<HTMLDivElement>('dry-fill');
const dryLabel = $<HTMLSpanElement>('dry-label');

let stroke: Point[] = [];
let dragging = false;
let blowing = false;
let airAt: Point | null = null;

function cur(): NailCanvas {
  return game!.nails[game!.current];
}
/** A change the player made: it goes in the Undo history. */
function commit(c: NailCanvas): void {
  game = updateNail(game!, c);
  refresh();
}

/** What the big nail shows right now, including a stroke still being dragged. */
function liveNail(): NailCanvas {
  if (!dragging || stroke.length === 0) return cur();
  if (tool === 'pens') return paintStroke(cur(), 'pens', picked, stroke, pen);
  if (tool === 'spray_paint') return paintStroke(cur(), 'spray_paint', picked, stroke);
  if (tool === 'glitter') return addGlitter(cur(), stroke);
  return cur();
}

function drawAir(ctx: CanvasRenderingContext2D, p: Point, t: number): void {
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const phase = (t / 700 + i / 3) % 1;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 12 + phase * 70, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(94, 200, 255, ${(0.7 * (1 - phase)).toFixed(3)})`;
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.restore();
}

/** Just the big nail and the dry meter: cheap enough for every frame while dragging or drying. */
function refreshNail(now = performance.now()): void {
  if (!game) return;
  const n = liveNail();
  drawNail(nctx, n, NAIL_W, NAIL_H);
  if (blowing && airAt) drawAir(nctx, airAt, now);
  const pct = Math.round(n.dryness * 100);
  dryFill.style.width = `${isPainted(n) ? pct : 0}%`;
  dryLabel.textContent = !isPainted(n) ? 'Nothing to dry yet' : isDry(n) ? 'Dry ✓' : `Wet · ${pct}% dry`;
}

function thumb(n: NailCanvas): HTMLCanvasElement {
  const c = document.createElement('canvas');
  drawNail(hiDpi(c, 34, 41), n, 34, 41, { outline: 1 });
  return c;
}

/** Everything on the play screen. */
function refresh(): void {
  if (!game || !subject) return;
  refreshNail();
  drawCreature(cctx, subject.kind, game.nails, CV, { current: game.current });
  const [one] = PART[subject.nailType];
  strip.replaceChildren(
    ...game.nails.map((n, i) => {
      const b = button('thumb');
      b.setAttribute('aria-pressed', String(i === game!.current));
      b.setAttribute('aria-label', `${one} ${i + 1}`);
      const state = document.createElement('span');
      state.className = 'state';
      state.textContent = !isPainted(n) ? 'bare' : isDry(n) ? 'dry ✓' : 'wet';
      b.append(thumb(n), `${one} ${i + 1}`, state);
      b.addEventListener('click', () => pickNail(i));
      return b;
    }),
  );
  const painted = paintedCount(game);
  const wet = game.nails.filter((n) => isPainted(n) && !isDry(n)).length;
  const plural = PART[subject.nailType][1];
  progress.textContent =
    `${painted} of ${game.nails.length} ${plural} painted` + (wet ? ` · ${wet} still wet` : '');
  finish.disabled = !canFinish(game);
  finish.title = finish.disabled ? `Paint every one of the ${plural} and dry them first` : '';
  undoBtn.disabled = !canUndo(game);
  const next = nextUnpainted(game);
  nextBtn.disabled = next === null || next === game.current;
}

function pickNail(i: number): void {
  game = selectNail(game!, i);
  refresh();
  renderOptions();
}

function nailPoint(e: PointerEvent): Point {
  const rect = nailCanvas.getBoundingClientRect();
  return { x: ((e.clientX - rect.left) / rect.width) * NAIL_W, y: ((e.clientY - rect.top) / rect.height) * NAIL_H };
}

function sprinkle(p: Point): Point[] {
  return Array.from({ length: 2 }, () => ({ x: p.x + (Math.random() - 0.5) * 26, y: p.y + (Math.random() - 0.5) * 26 }));
}

nailCanvas.addEventListener('pointerdown', (e) => {
  if (!game) return;
  e.preventDefault();
  nailCanvas.setPointerCapture(e.pointerId);
  const p = nailPoint(e);
  if (tool === 'hair_dryer') {
    if (!isPainted(cur())) setStatus('Paint the nail first, then dry it.');
    blowing = true;
    airAt = p;
    return;
  }
  if (tool === 'pens' || tool === 'spray_paint' || tool === 'glitter') {
    dragging = true;
    stroke = tool === 'glitter' ? sprinkle(p) : [p];
    refreshNail();
  } else if (tool === 'stickers') {
    commit(addSticker(cur(), sticker, p, STICKER_SIZES[stickerSize]));
  } else if (tool === 'paint_buckets') {
    commit(fillBase(cur(), picked));
  } else if (tool === 'blend') {
    const out = blendAt(cur(), p);
    if (out === cur()) setStatus('Nothing to mix here. Draw or spray two colours, then blend where they meet.');
    else commit(out);
  } else if (tool === 'shape_cut') {
    setStatus(TOOL_INFO.shape_cut.hint);
  }
});

nailCanvas.addEventListener('pointermove', (e) => {
  if (blowing) {
    airAt = nailPoint(e);
    return;
  }
  if (!dragging) return;
  const p = nailPoint(e);
  if (tool === 'glitter') stroke.push(...sprinkle(p));
  else stroke.push(p);
  refreshNail();
});

function endPointer(): void {
  if (blowing) {
    blowing = false;
    airAt = null;
    refresh();
  }
  if (!dragging) return;
  const done = liveNail(); // the stroke as dragged, before it is let go
  dragging = false;
  stroke = [];
  if (done !== cur()) commit(done);
  else refresh();
}
nailCanvas.addEventListener('pointerup', endPointer);
nailCanvas.addEventListener('pointercancel', endPointer);

creatureCanvas.addEventListener('click', (e) => {
  if (!game || !subject) return;
  const rect = creatureCanvas.getBoundingClientRect();
  const i = slotAt(
    subject.kind,
    ((e.clientX - rect.left) / rect.width) * CREATURE_SIZE,
    ((e.clientY - rect.top) / rect.height) * CREATURE_SIZE,
  );
  if (i !== null) pickNail(i);
});

undoBtn.addEventListener('click', () => {
  if (!game) return;
  game = undo(game);
  refresh();
  renderOptions();
});
$<HTMLButtonElement>('clear').addEventListener('click', () => {
  if (!game || !isPainted(cur())) return;
  game = clearNail(game);
  refresh();
  setStatus('Nail cleared. Undo brings it back.');
});
$<HTMLButtonElement>('copy-all').addEventListener('click', () => {
  if (!game || !isPainted(cur())) return setStatus('Paint this one first, then copy it to the others.');
  game = copyToAll(game);
  refresh();
  setStatus('Copied to every one. Undo takes it back.');
});
nextBtn.addEventListener('click', () => {
  const next = game && nextUnpainted(game);
  if (next !== null && next !== undefined) pickNail(next);
});
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && game && !$('play').hidden) {
    e.preventDefault();
    game = undo(game);
    refresh();
  }
});

// Hair dryer: while held, the nail dries at the rate set in paintTools.ts. Drying is not an Undo step.
let lastFrame = performance.now();
function frame(now: number): void {
  const dt = Math.min((now - lastFrame) / 1000, 0.1);
  lastFrame = now;
  if (game && blowing) {
    const before = cur();
    if (isPainted(before) && !isDry(before)) {
      game = updateNail(game, blowDry(before, dt), { record: false });
      if (isDry(cur())) {
        refresh();
        const next = nextUnpainted(game);
        setStatus(canFinish(game) ? 'All dry! Press Finish.' : next !== null ? 'Dry! On to the next one.' : 'Dry!');
      }
    }
    refreshNail(now);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---- choosing ----
function startShape(s: Subject) {
  return s.nailType === 'claws' ? ('almond' as const) : ('round' as const);
}

function start(s: Subject): void {
  subject = s;
  game = startGame(s.id, s.nailCount, startShape(s));
  $('who').textContent = `Painting: ${s.name}`;
  tool = 'paint_buckets';
  renderTools();
  renderOptions();
  setStatus(`Start with a colour: pick one, then tap the ${PART[s.nailType][0].toLowerCase()} with the bucket.`);
  show('play');
  refresh();
}

function buildCreatureCards(): void {
  const box = $<HTMLDivElement>('creatures');
  for (const id of SPEC.minigame.subjects) {
    const s = SPEC.subjects.find((x) => x.id === id);
    if (!s) continue;
    const b = button('card');
    const c = document.createElement('canvas');
    drawCreature(hiDpi(c, 220, 220), s.kind, null, 220);
    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = s.name;
    const sub = document.createElement('span');
    sub.className = 'sub';
    sub.textContent = `${s.nailCount} ${PART[s.nailType][1]} to paint`;
    b.append(c, name, sub);
    b.addEventListener('click', () => start(s));
    box.append(b);
  }
}

function leavePlay(to: 'choose' | 'gallery'): void {
  if (game && paintedCount(game) > 0 && !$('play').hidden && !confirm('Leave this design? It is not finished, so it will not be saved.')) return;
  game = null;
  if (to === 'gallery') renderGallery();
  show(to);
}
$<HTMLButtonElement>('back').addEventListener('click', () => leavePlay('choose'));
$<HTMLButtonElement>('home').addEventListener('click', () => leavePlay('choose'));
$<HTMLButtonElement>('open-gallery').addEventListener('click', () => leavePlay('gallery'));

// ---- finishing and the gallery ----
let gallery: Design[] = loadGallery(localStorage);
const galleryCount = $<HTMLSpanElement>('gallery-count');
function updateCount(): void {
  galleryCount.textContent = String(gallery.length);
}

finish.addEventListener('click', () => {
  if (!game || !subject || !canFinish(game)) return;
  const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  gallery = addToGallery(gallery, makeDesign(subject.id, game.nails, new Date(), id));
  const kept = saveGallery(localStorage, gallery);
  updateCount();
  drawCreature(hiDpi($<HTMLCanvasElement>('done-creature'), 380, 380), subject.kind, game.nails, 380);
  $('done-title').textContent = `${subject.name}: all done!`;
  $('done-note').textContent = kept
    ? 'Saved to your gallery.'
    : 'This device would not save it (it may be full). Delete some designs from the gallery to make room.';
  game = null;
  show('done');
  confetti();
});
$<HTMLButtonElement>('again').addEventListener('click', () => show('choose'));
$<HTMLButtonElement>('done-gallery').addEventListener('click', () => {
  renderGallery();
  show('gallery');
});
$<HTMLButtonElement>('gallery-back').addEventListener('click', () => show('choose'));

function renderGallery(): void {
  const grid = $<HTMLDivElement>('gallery-grid');
  const cards: HTMLElement[] = [];
  for (const d of gallery) {
    const s = SPEC.subjects.find((x) => x.id === d.subjectId);
    if (!s) continue;
    const card = document.createElement('div');
    card.className = 'card';
    const c = document.createElement('canvas');
    drawCreature(hiDpi(c, 220, 220), s.kind, d.nails, 220);
    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = s.name;
    const sub = document.createElement('span');
    sub.className = 'sub';
    sub.textContent = new Date(d.made).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
    const del = button('delete', '×');
    del.setAttribute('aria-label', `Delete this ${s.name} design`);
    del.addEventListener('click', () => {
      if (!confirm('Delete this design?')) return;
      gallery = removeFromGallery(gallery, d.id);
      saveGallery(localStorage, gallery);
      updateCount();
      renderGallery();
    });
    card.append(del, c, name, sub);
    cards.push(card);
  }
  grid.replaceChildren(...cards);
  $('gallery-empty').hidden = cards.length > 0;
}

// ---- confetti on finishing (skipped for people who prefer less motion) ----
function confetti(): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = $<HTMLCanvasElement>('confetti');
  const w = window.innerWidth;
  const h = window.innerHeight;
  const ctx = hiDpi(canvas, w, h);
  const colours = ['#ff4fa3', '#ffd166', '#7ed957', '#5ec8ff', '#c77dff', '#ff8fc7'];
  const bits = Array.from({ length: 140 }, () => ({
    x: Math.random() * w,
    y: -20 - Math.random() * h * 0.5,
    vx: (Math.random() - 0.5) * 2,
    vy: 2 + Math.random() * 3,
    r: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.3,
    c: colours[Math.floor(Math.random() * colours.length)],
    s: 6 + Math.random() * 6,
  }));
  const startAt = performance.now();
  function tick(now: number): void {
    ctx.clearRect(0, 0, w, h);
    if (now - startAt > 3200) return;
    for (const b of bits) {
      b.x += b.vx;
      b.y += b.vy;
      b.r += b.vr;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.r);
      ctx.fillStyle = b.c;
      ctx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2);
      ctx.restore();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// ---- go ----
lightInput.value = String(1 - lightness);
drawWheel();
renderSwatches();
renderTools();
updateCount();
if (checked.ok) buildCreatureCards();
show('choose');
