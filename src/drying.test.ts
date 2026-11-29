import { describe, expect, it } from 'vitest';
import {
  DRY_RATE_PER_SECOND,
  blowDry,
  isDry,
  emptyCanvas,
  paintStroke,
  addGlitter,
  addSticker,
  fillBase,
  blendAt,
} from './paintTools.ts';

const dab = [{ x: 10, y: 10 }];

describe('drying', () => {
  it('a bare nail is dry', () => {
    expect(emptyCanvas().dryness).toBe(1);
    expect(isDry(emptyCanvas())).toBe(true);
  });

  it('every kind of paint makes the nail wet', () => {
    const start = blowDry(emptyCanvas(), 0); // still dry
    expect(paintStroke(start, 'pens', '#ff0000', dab).dryness).toBe(0);
    expect(paintStroke(start, 'spray_paint', '#ff0000', dab).dryness).toBe(0);
    expect(addGlitter(start, dab).dryness).toBe(0);
    expect(addSticker(start, 'star', { x: 1, y: 1 }).dryness).toBe(0);
    expect(fillBase(start, '#00ff00').dryness).toBe(0);
  });

  it('blending near paint makes the nail wet', () => {
    const painted = blowDry(paintStroke(emptyCanvas(), 'pens', '#ff0000', dab), 10);
    expect(painted.dryness).toBe(1);
    expect(blendAt(painted, { x: 10, y: 10 }).dryness).toBe(0);
  });

  it('blending with no paint near does not make it wet', () => {
    const c = emptyCanvas();
    expect(blendAt(c, { x: 200, y: 200 }).dryness).toBe(1);
  });

  it('the hair dryer dries at a fixed rate, per second', () => {
    expect(DRY_RATE_PER_SECOND).toBeGreaterThan(0);
    const wet = paintStroke(emptyCanvas(), 'pens', '#ff0000', dab);
    const after = blowDry(wet, 2);
    expect(after.dryness).toBeCloseTo(2 * DRY_RATE_PER_SECOND);
  });

  it('stops at fully dry', () => {
    const wet = paintStroke(emptyCanvas(), 'pens', '#ff0000', dab);
    const dry = blowDry(wet, 1000);
    expect(dry.dryness).toBe(1);
    expect(isDry(dry)).toBe(true);
  });

  it('is not wet again by drying', () => {
    const wet = paintStroke(emptyCanvas(), 'pens', '#ff0000', dab);
    expect(isDry(blowDry(wet, 0.1))).toBe(false);
  });

  it('does not change the paint', () => {
    const wet = paintStroke(emptyCanvas(), 'pens', '#ff0000', dab);
    expect(blowDry(wet, 2).marks).toEqual(wet.marks);
  });

  it('refuses a time that is negative or not a number', () => {
    expect(() => blowDry(emptyCanvas(), -1)).toThrow();
    expect(() => blowDry(emptyCanvas(), Number.NaN)).toThrow();
  });
});
