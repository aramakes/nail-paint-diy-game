// The paint tools for one nail: pens, spray paint, paint buckets, stickers, glitter, shape/cut and blend.
// Pure logic. Every function returns a new canvas and never changes the one it was given.
import { hexToRgb, isHex, rgbToHex } from './colour.ts';
import { STICKERS, isSticker, type StickerId } from './stickerList.ts';

export { STICKERS, type StickerId };

export const PAINT_TOOLS = [
  'spray_paint',
  'pens',
  'paint_buckets',
  'stickers',
  'glitter',
  'shape_cut',
  'blend',
] as const;
export type PaintTool = (typeof PAINT_TOOLS)[number];

/** "Different pen types" on her page: a fine pen, a fat marker and a dotting pen. */
export const PEN_TYPES = ['fine', 'marker', 'dotter'] as const;
export type PenType = (typeof PEN_TYPES)[number];
const PEN_SIZES: Record<PenType, number> = { fine: 3, marker: 10, dotter: 7 };

export const SHAPES = ['round', 'square', 'almond', 'coffin'] as const;
export type NailShape = (typeof SHAPES)[number];

// sizes on the 300 x 360 nail: big is about a third of its width
export const STICKER_SIZES = { small: 36, medium: 60, big: 96 } as const;
const STICKER_MIN = 10;
const STICKER_MAX = 140;

export interface Point {
  x: number;
  y: number;
}

export const MARK_KINDS = ['stroke', 'dots', 'glitter', 'sticker', 'blend'] as const;
export type MarkKind = (typeof MARK_KINDS)[number];

export interface Mark {
  kind: MarkKind;
  tool: PaintTool;
  colour: string;
  points: Point[];
  size: number;
  soft: boolean;
  pen?: PenType;
  sticker?: StickerId;
}

export interface NailCanvas {
  base: string;
  shape: NailShape;
  marks: Mark[];
  /** 0 = freshly painted and wet, 1 = dry. Any paint makes it wet; the hair dryer dries it. */
  dryness: number;
}

const SPRAY_SIZE = 16;
const GLITTER_SIZE = 4;
const BLEND_RADIUS_DEFAULT = 24;

export function emptyCanvas(): NailCanvas {
  return { base: '#ffffff', shape: 'round', marks: [], dryness: 1 };
}

function requireHex(colour: string): void {
  if (!isHex(colour)) throw new Error(`not a hex colour: ${colour}`);
}

function withMarks(canvas: NailCanvas, marks: Mark[]): NailCanvas {
  return { ...canvas, marks: [...canvas.marks, ...marks], dryness: 0 };
}

/**
 * Pens and spray paint: a stroke through the points. Spray is wider and soft.
 * Pens come in types: a fine line, a fat marker, or a row of dots.
 */
export function paintStroke(
  canvas: NailCanvas,
  tool: PaintTool,
  colour: string,
  points: Point[],
  pen: PenType = 'fine',
): NailCanvas {
  if (tool !== 'pens' && tool !== 'spray_paint') throw new Error(`${tool} is not a stroke tool`);
  if (!(PEN_TYPES as readonly string[]).includes(pen)) throw new Error(`unknown pen type: ${pen}`);
  requireHex(colour);
  if (points.length === 0) return canvas;
  const copy = points.map((p) => ({ ...p }));
  if (tool === 'spray_paint') {
    return withMarks(canvas, [{ kind: 'stroke', tool, colour, points: copy, size: SPRAY_SIZE, soft: true }]);
  }
  return withMarks(canvas, [
    { kind: pen === 'dotter' ? 'dots' : 'stroke', tool, colour, points: copy, size: PEN_SIZES[pen], soft: false, pen },
  ]);
}

/** Glitter: one sparkle mark at each point. */
export function addGlitter(canvas: NailCanvas, points: Point[]): NailCanvas {
  return withMarks(
    canvas,
    points.map((p) => ({ kind: 'glitter', tool: 'glitter', colour: '#ffffff', points: [{ ...p }], size: GLITTER_SIZE, soft: false })),
  );
}

/** Stickers: one sticker from the list, placed at a point, at a size (medium unless given). */
export function addSticker(canvas: NailCanvas, sticker: string, at: Point, size: number = STICKER_SIZES.medium): NailCanvas {
  if (!isSticker(sticker)) throw new Error(`unknown sticker: ${sticker}`);
  if (!Number.isFinite(size) || size < STICKER_MIN || size > STICKER_MAX) throw new Error(`sticker size out of range: ${size}`);
  return withMarks(canvas, [
    { kind: 'sticker', tool: 'stickers', colour: '#ffffff', points: [{ ...at }], size, soft: false, sticker },
  ]);
}

/** Paint buckets: the whole nail takes the colour. Existing marks stay on top. */
export function fillBase(canvas: NailCanvas, colour: string): NailCanvas {
  requireHex(colour);
  return { ...canvas, base: colour, dryness: 0 };
}

/** Shape/cut: which nail shape the canvas is cut to. */
export function setShape(canvas: NailCanvas, shape: NailShape): NailCanvas {
  if (!(SHAPES as readonly string[]).includes(shape)) throw new Error(`unknown shape: ${shape}`);
  return { ...canvas, shape };
}

/**
 * Blend: strokes and dots with a point within `radius` of `at` are mixed into one blend mark,
 * whose colour is their average. If none are near, nothing changes.
 */
export function blendAt(canvas: NailCanvas, at: Point, radius = BLEND_RADIUS_DEFAULT): NailCanvas {
  const near = canvas.marks.filter(
    (m) => (m.kind === 'stroke' || m.kind === 'dots') && m.points.some((p) => Math.hypot(p.x - at.x, p.y - at.y) <= radius),
  );
  if (near.length === 0) return canvas;
  const sum = near.reduce(
    (acc, m) => {
      const [r, g, b] = hexToRgb(m.colour);
      return [acc[0] + r, acc[1] + g, acc[2] + b];
    },
    [0, 0, 0],
  );
  const avg = sum.map((v) => v / near.length) as [number, number, number];
  return withMarks(canvas, [
    { kind: 'blend', tool: 'blend', colour: rgbToHex(avg), points: [{ ...at }], size: radius, soft: true },
  ]);
}

// ---- drying ----

/** How much the hair dryer dries in one second: a full blow takes 4 seconds. */
export const DRY_RATE_PER_SECOND = 0.25;

export function isDry(canvas: NailCanvas): boolean {
  return canvas.dryness >= 1;
}

/** Hair dryer for `seconds` of blowing. Dries the nail, never past dry. Paint is not changed. */
export function blowDry(canvas: NailCanvas, seconds: number): NailCanvas {
  if (!Number.isFinite(seconds) || seconds < 0) throw new Error(`not a time: ${seconds}`);
  return { ...canvas, dryness: Math.min(1, canvas.dryness + seconds * DRY_RATE_PER_SECOND) };
}

// ---- checking a canvas that came from storage ----

const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** Everything wrong with something that should be a NailCanvas; empty when it is a good one. */
export function canvasErrors(value: unknown): string[] {
  if (typeof value !== 'object' || value === null) return ['canvas is not an object'];
  const c = value as Record<string, unknown>;
  const errors: string[] = [];
  if (typeof c.base !== 'string' || !isHex(c.base)) errors.push('base is not a hex colour');
  if (!(SHAPES as readonly unknown[]).includes(c.shape)) errors.push('unknown shape');
  if (!finite(c.dryness) || c.dryness < 0 || c.dryness > 1) errors.push('dryness must be 0 to 1');
  if (!Array.isArray(c.marks)) return [...errors, 'marks is not a list'];
  c.marks.forEach((raw, i) => {
    const m = raw as Record<string, unknown>;
    if (typeof m !== 'object' || m === null) return void errors.push(`mark ${i} is not an object`);
    if (!(MARK_KINDS as readonly unknown[]).includes(m.kind)) errors.push(`mark ${i}: unknown kind`);
    if (!(PAINT_TOOLS as readonly unknown[]).includes(m.tool)) errors.push(`mark ${i}: unknown tool`);
    if (typeof m.colour !== 'string' || !isHex(m.colour)) errors.push(`mark ${i}: colour is not hex`);
    if (!finite(m.size) || m.size <= 0) errors.push(`mark ${i}: bad size`);
    if (typeof m.soft !== 'boolean') errors.push(`mark ${i}: soft must be true or false`);
    if (m.pen !== undefined && !(PEN_TYPES as readonly unknown[]).includes(m.pen)) errors.push(`mark ${i}: unknown pen`);
    if (m.kind === 'sticker' && !isSticker(m.sticker)) errors.push(`mark ${i}: unknown sticker`);
    if (!Array.isArray(m.points) || m.points.length === 0) errors.push(`mark ${i}: no points`);
    else if (!m.points.every((p: { x?: unknown; y?: unknown }) => p && finite(p.x) && finite(p.y))) errors.push(`mark ${i}: bad point`);
  });
  return errors;
}
