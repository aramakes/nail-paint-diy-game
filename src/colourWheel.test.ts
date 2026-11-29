import { describe, expect, it } from 'vitest';
import {
  hslToHex,
  pickFromWheel,
  addSavedColour,
  SAVED_LIMIT,
  isHex,
} from './colourWheel.ts';

describe('hslToHex', () => {
  it('gives the primary colours at full saturation and half lightness', () => {
    expect(hslToHex(0, 1, 0.5)).toBe('#ff0000');
    expect(hslToHex(120, 1, 0.5)).toBe('#00ff00');
    expect(hslToHex(240, 1, 0.5)).toBe('#0000ff');
  });

  it('gives white, black and grey when saturation is 0', () => {
    expect(hslToHex(0, 0, 1)).toBe('#ffffff');
    expect(hslToHex(200, 0, 0)).toBe('#000000');
    expect(hslToHex(50, 0, 0.5)).toBe('#808080');
  });

  it('wraps hue, so 360 is the same as 0', () => {
    expect(hslToHex(360, 1, 0.5)).toBe(hslToHex(0, 1, 0.5));
    expect(hslToHex(-120, 1, 0.5)).toBe(hslToHex(240, 1, 0.5));
  });

  it('always returns a valid hex colour', () => {
    for (let h = 0; h < 360; h += 17) {
      for (const s of [0, 0.3, 1]) {
        for (const l of [0, 0.5, 1]) {
          expect(isHex(hslToHex(h, s, l))).toBe(true);
        }
      }
    }
  });
});

describe('pickFromWheel', () => {
  const size = 200; // centre (100, 100), radius 100

  it('returns null outside the wheel', () => {
    expect(pickFromWheel(0, 0, size)).toBeNull();
    expect(pickFromWheel(199, 199, size)).toBeNull();
  });

  it('returns zero saturation at the centre', () => {
    const p = pickFromWheel(100, 100, size);
    expect(p).not.toBeNull();
    expect(p!.saturation).toBeCloseTo(0);
  });

  it('gives full saturation at the edge', () => {
    const p = pickFromWheel(200, 100, size); // right edge
    expect(p!.saturation).toBeCloseTo(1);
  });

  it('puts red on the right, and hue goes round anticlockwise on screen', () => {
    expect(pickFromWheel(195, 100, size)!.hue).toBeCloseTo(0, 0);
    // straight up on screen (y smaller) is 90 degrees
    expect(pickFromWheel(100, 5, size)!.hue).toBeCloseTo(90, 0);
    // straight left is 180 degrees
    expect(pickFromWheel(5, 100, size)!.hue).toBeCloseTo(180, 0);
  });

  it('gives a hex colour at the chosen saturation', () => {
    const p = pickFromWheel(195, 100, size)!;
    expect(p.hex).toBe(hslToHex(p.hue, p.saturation, 0.5));
  });
});

describe('addSavedColour', () => {
  it('puts a new colour at the front', () => {
    expect(addSavedColour([], '#ff0000')).toEqual(['#ff0000']);
    expect(addSavedColour(['#00ff00'], '#ff0000')).toEqual(['#ff0000', '#00ff00']);
  });

  it('moves a colour already saved to the front, without a duplicate', () => {
    expect(addSavedColour(['#00ff00', '#ff0000'], '#ff0000')).toEqual(['#ff0000', '#00ff00']);
  });

  it('keeps at most SAVED_LIMIT colours, dropping the oldest', () => {
    let list: string[] = [];
    for (let i = 0; i < SAVED_LIMIT + 5; i++) {
      list = addSavedColour(list, hslToHex(i * 7, 1, 0.5));
    }
    expect(list.length).toBe(SAVED_LIMIT);
    expect(list[0]).toBe(hslToHex((SAVED_LIMIT + 4) * 7, 1, 0.5));
  });

  it('does not change the list it was given', () => {
    const before = ['#00ff00'];
    addSavedColour(before, '#ff0000');
    expect(before).toEqual(['#00ff00']);
  });

  it('refuses something that is not a hex colour', () => {
    expect(() => addSavedColour([], 'red')).toThrow();
  });
});

describe('isHex', () => {
  it('accepts #rrggbb only', () => {
    expect(isHex('#a1B2c3')).toBe(true);
    expect(isHex('#abc')).toBe(false);
    expect(isHex('a1b2c3')).toBe(false);
  });
});

describe('lightness (pastels and darks)', () => {
  const size = 200;

  it('a wheel pick uses the lightness given', () => {
    const p = pickFromWheel(195, 100, size, 0.8)!;
    expect(p.hex).toBe(hslToHex(p.hue, p.saturation, 0.8));
  });

  it('lightness 1 is white and 0 is black, anywhere on the wheel', () => {
    expect(pickFromWheel(150, 60, size, 1)!.hex).toBe('#ffffff');
    expect(pickFromWheel(150, 60, size, 0)!.hex).toBe('#000000');
  });

  it('defaults to the middle', () => {
    const p = pickFromWheel(195, 100, size)!;
    expect(p.hex).toBe(hslToHex(p.hue, p.saturation, 0.5));
  });
});
