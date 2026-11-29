import { describe, expect, it } from 'vitest';
import { TOOL_IDS } from '../schemas/spec.ts';
import {
  PAINT_TOOLS,
  PEN_TYPES,
  STICKERS,
  STICKER_SIZES,
  SHAPES,
  emptyCanvas,
  paintStroke,
  addGlitter,
  addSticker,
  fillBase,
  setShape,
  blendAt,
  canvasErrors,
} from './paintTools.ts';

describe('tool list', () => {
  it('is the spec tools minus the colour wheel and the hair dryer', () => {
    const expected = TOOL_IDS.filter((t) => t !== 'colour_wheel' && t !== 'hair_dryer').sort();
    expect([...PAINT_TOOLS].sort()).toEqual(expected);
  });
});

describe('emptyCanvas', () => {
  it('starts white with no marks and the round shape', () => {
    expect(emptyCanvas()).toEqual({ base: '#ffffff', shape: 'round', marks: [], dryness: 1 });
  });
});

describe('paintStroke', () => {
  const pts = [{ x: 10, y: 10 }, { x: 20, y: 12 }];

  it('pens draw a thin, hard stroke in the colour', () => {
    const c = paintStroke(emptyCanvas(), 'pens', '#ff0000', pts);
    expect(c.marks).toHaveLength(1);
    expect(c.marks[0]).toMatchObject({ kind: 'stroke', tool: 'pens', colour: '#ff0000', size: 3, soft: false });
  });

  it('spray paint is wider and soft', () => {
    const pens = paintStroke(emptyCanvas(), 'pens', '#ff0000', pts).marks[0];
    const spray = paintStroke(emptyCanvas(), 'spray_paint', '#ff0000', pts).marks[0];
    expect(spray.size).toBeGreaterThan(pens.size);
    expect(spray).toMatchObject({ tool: 'spray_paint', soft: true });
  });

  it('does nothing with no points', () => {
    const c = emptyCanvas();
    expect(paintStroke(c, 'pens', '#ff0000', [])).toEqual(c);
  });

  it('refuses a tool that is not a paint stroke', () => {
    expect(() => paintStroke(emptyCanvas(), 'stickers', '#ff0000', pts)).toThrow();
  });

  it('refuses a colour that is not hex', () => {
    expect(() => paintStroke(emptyCanvas(), 'pens', 'red', pts)).toThrow();
  });

  it('does not change the canvas it was given', () => {
    const c = emptyCanvas();
    paintStroke(c, 'pens', '#ff0000', pts);
    expect(c.marks).toEqual([]);
  });
});

describe('pen types ("different pen types" on her page)', () => {
  const pts = [{ x: 10, y: 10 }, { x: 40, y: 10 }];

  it('has a fine pen, a marker and a dotting pen', () => {
    expect([...PEN_TYPES]).toEqual(['fine', 'marker', 'dotter']);
  });

  it('the fine pen is the default', () => {
    expect(paintStroke(emptyCanvas(), 'pens', '#ff0000', pts).marks[0].pen).toBe('fine');
  });

  it('a marker is wider than a fine pen', () => {
    const fine = paintStroke(emptyCanvas(), 'pens', '#ff0000', pts, 'fine').marks[0];
    const marker = paintStroke(emptyCanvas(), 'pens', '#ff0000', pts, 'marker').marks[0];
    expect(marker.size).toBeGreaterThan(fine.size);
  });

  it('the dotting pen makes dots, not a line', () => {
    expect(paintStroke(emptyCanvas(), 'pens', '#ff0000', pts, 'dotter').marks[0].kind).toBe('dots');
  });

  it('refuses a pen type that does not exist', () => {
    expect(() => paintStroke(emptyCanvas(), 'pens', '#ff0000', pts, 'crayon' as never)).toThrow();
  });

  it('spray paint has no pen type', () => {
    expect(paintStroke(emptyCanvas(), 'spray_paint', '#ff0000', pts).marks[0].pen).toBeUndefined();
  });
});

describe('addGlitter', () => {
  it('adds a glitter mark at each point', () => {
    const c = addGlitter(emptyCanvas(), [{ x: 1, y: 2 }, { x: 3, y: 4 }]);
    expect(c.marks).toHaveLength(2);
    expect(c.marks.every((m) => m.kind === 'glitter' && m.tool === 'glitter')).toBe(true);
  });
});

describe('addSticker', () => {
  it('has lots and lots of stickers', () => {
    expect(STICKERS.length).toBeGreaterThanOrEqual(20);
    expect(new Set(STICKERS).size).toBe(STICKERS.length);
  });

  it('places a sticker from the list, medium by default', () => {
    const c = addSticker(emptyCanvas(), STICKERS[0], { x: 50, y: 60 });
    expect(c.marks[0]).toMatchObject({
      kind: 'sticker',
      tool: 'stickers',
      sticker: STICKERS[0],
      points: [{ x: 50, y: 60 }],
      size: STICKER_SIZES.medium,
    });
  });

  it('can be small or big', () => {
    expect(addSticker(emptyCanvas(), 'heart', { x: 0, y: 0 }, STICKER_SIZES.big).marks[0].size).toBe(STICKER_SIZES.big);
    expect(STICKER_SIZES.small).toBeLessThan(STICKER_SIZES.medium);
    expect(STICKER_SIZES.medium).toBeLessThan(STICKER_SIZES.big);
  });

  it('refuses a size that is too small or too big', () => {
    expect(() => addSticker(emptyCanvas(), 'heart', { x: 0, y: 0 }, 5)).toThrow();
    expect(() => addSticker(emptyCanvas(), 'heart', { x: 0, y: 0 }, 500)).toThrow();
  });

  it('refuses a sticker that is not in the list', () => {
    expect(() => addSticker(emptyCanvas(), 'not-a-sticker', { x: 0, y: 0 })).toThrow();
  });
});

describe('fillBase', () => {
  it('sets the base colour and keeps the marks', () => {
    const painted = paintStroke(emptyCanvas(), 'pens', '#ff0000', [{ x: 1, y: 1 }]);
    const c = fillBase(painted, '#00ff00');
    expect(c.base).toBe('#00ff00');
    expect(c.marks).toEqual(painted.marks);
  });

  it('refuses a colour that is not hex', () => {
    expect(() => fillBase(emptyCanvas(), 'green')).toThrow();
  });
});

describe('setShape', () => {
  it('sets the nail shape', () => {
    expect(setShape(emptyCanvas(), 'almond').shape).toBe('almond');
  });

  it('only accepts shapes in the list', () => {
    expect(SHAPES).toContain('round');
    expect(() => setShape(emptyCanvas(), 'hexagon' as never)).toThrow();
  });
});

describe('blendAt', () => {
  it('mixes the colours of marks near the point into one blended mark', () => {
    let c = paintStroke(emptyCanvas(), 'pens', '#ff0000', [{ x: 10, y: 10 }]);
    c = paintStroke(c, 'pens', '#0000ff', [{ x: 12, y: 10 }]);
    const out = blendAt(c, { x: 11, y: 10 }, 20);
    expect(out.marks.at(-1)).toMatchObject({ kind: 'blend', tool: 'blend', colour: '#800080' });
  });

  it('mixes dots from the dotting pen too', () => {
    let c = paintStroke(emptyCanvas(), 'pens', '#ff0000', [{ x: 10, y: 10 }], 'dotter');
    c = paintStroke(c, 'pens', '#0000ff', [{ x: 12, y: 10 }], 'dotter');
    expect(blendAt(c, { x: 11, y: 10 }, 20).marks.at(-1)?.colour).toBe('#800080');
  });

  it('does nothing when no marks are near', () => {
    const c = paintStroke(emptyCanvas(), 'pens', '#ff0000', [{ x: 10, y: 10 }]);
    expect(blendAt(c, { x: 200, y: 200 }, 20)).toEqual(c);
  });
});

describe('canvasErrors (used to check saved designs)', () => {
  it('accepts every kind of canvas the tools make', () => {
    let c = fillBase(emptyCanvas(), '#123456');
    c = paintStroke(c, 'pens', '#ff0000', [{ x: 1, y: 1 }], 'marker');
    c = paintStroke(c, 'pens', '#ff0000', [{ x: 1, y: 1 }], 'dotter');
    c = paintStroke(c, 'spray_paint', '#00ff00', [{ x: 2, y: 2 }]);
    c = addGlitter(c, [{ x: 3, y: 3 }]);
    c = addSticker(c, 'rocket', { x: 4, y: 4 });
    c = blendAt(c, { x: 1, y: 1 });
    c = setShape(c, 'coffin');
    expect(canvasErrors(c)).toEqual([]);
  });

  it('rejects things that are not canvases', () => {
    expect(canvasErrors(null)).not.toEqual([]);
    expect(canvasErrors({ ...emptyCanvas(), base: 'pink' })).not.toEqual([]);
    expect(canvasErrors({ ...emptyCanvas(), shape: 'blob' })).not.toEqual([]);
    expect(canvasErrors({ ...emptyCanvas(), dryness: 2 })).not.toEqual([]);
    expect(canvasErrors({ ...emptyCanvas(), marks: [{ kind: 'stroke' }] })).not.toEqual([]);
    const bad = addSticker(emptyCanvas(), 'star', { x: 0, y: 0 });
    expect(canvasErrors({ ...bad, marks: [{ ...bad.marks[0], sticker: 'nope' }] })).not.toEqual([]);
    expect(canvasErrors({ ...bad, marks: [{ ...bad.marks[0], points: [{ x: Number.NaN, y: 0 }] }] })).not.toEqual([]);
  });
});
