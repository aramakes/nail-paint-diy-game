// The colour wheel: pick a hue and saturation by pointing at the wheel, and keep a list of saved colours.
// Pure logic only; drawing and clicks are in main.ts.

export const SAVED_LIMIT = 12;

import { isHex } from './colour.ts';

export { isHex };

/** Hue in degrees (any value, wrapped to 0-359), saturation and lightness 0-1. Returns "#rrggbb". */
export function hslToHex(hue: number, saturation: number, lightness: number): string {
  const h = ((hue % 360) + 360) % 360;
  const s = Math.min(1, Math.max(0, saturation));
  const l = Math.min(1, Math.max(0, lightness));
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const to = (v: number) => Math.round((v + m) * 255).toString(16).padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`;
}

export interface WheelPick {
  hue: number;
  saturation: number;
  hex: string;
}

/**
 * A point (x, y) in a square wheel of the given size, with the centre at its middle.
 * Returns null outside the circle. Hue is the angle on screen (red at 3 o'clock, going anticlockwise).
 * Saturation is 0 at the centre and 1 at the edge. Lightness comes from the slider: 0 black, 0.5 full colour, 1 white.
 */
export function pickFromWheel(x: number, y: number, size: number, lightness = 0.5): WheelPick | null {
  const r = size / 2;
  const dx = x - r;
  const dy = y - r;
  const dist = Math.hypot(dx, dy);
  if (dist > r) return null;
  const hue = ((Math.atan2(-dy, dx) * 180) / Math.PI + 360) % 360;
  const saturation = dist / r;
  return { hue, saturation, hex: hslToHex(hue, saturation, lightness) };
}

/** Add a colour to the front of the saved list. No duplicates, at most SAVED_LIMIT. Returns a new list. */
export function addSavedColour(saved: readonly string[], hex: string): string[] {
  if (!isHex(hex)) throw new Error(`not a hex colour: ${hex}`);
  const normal = hex.toLowerCase();
  return [normal, ...saved.filter((c) => c.toLowerCase() !== normal)].slice(0, SAVED_LIMIT);
}
