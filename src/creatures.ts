// Where each creature's nails sit on its drawing (creatureArt.ts draws the body around these).
// Drawings are CREATURE_SIZE square. A slot is the centre of a nail, its width, and its tilt in radians.
// A test checks every creature in the spec has exactly one slot per nail.
import type { SubjectKind } from '../schemas/spec.ts';

export const CREATURE_SIZE = 400;

export interface NailSlot {
  x: number;
  y: number;
  w: number;
  angle: number;
}

export const NAIL_SLOTS: Record<SubjectKind, NailSlot[]> = {
  // a hand, fingers up: thumb, index, middle, ring, little finger
  human: [
    { x: 92, y: 212, w: 40, angle: -0.75 },
    { x: 148, y: 92, w: 34, angle: -0.14 },
    { x: 202, y: 70, w: 35, angle: 0 },
    { x: 256, y: 90, w: 34, angle: 0.14 },
    { x: 304, y: 140, w: 29, angle: 0.32 },
  ],
  // a paw: four toes over the big pad
  animal: [
    { x: 104, y: 172, w: 54, angle: -0.45 },
    { x: 168, y: 110, w: 56, angle: -0.15 },
    { x: 236, y: 110, w: 56, angle: 0.15 },
    { x: 298, y: 172, w: 54, angle: 0.45 },
  ],
  // a beetle seen from above: three legs each side, a nail on each foot
  insect: [
    { x: 64, y: 112, w: 32, angle: -0.6 },
    { x: 46, y: 212, w: 32, angle: -1.4 },
    { x: 68, y: 318, w: 32, angle: -2.4 },
    { x: 336, y: 112, w: 32, angle: 0.6 },
    { x: 354, y: 212, w: 32, angle: 1.4 },
    { x: 332, y: 318, w: 32, angle: 2.4 },
  ],
  // a dragon's foot: three big talons
  mythical: [
    { x: 112, y: 112, w: 50, angle: -0.42 },
    { x: 200, y: 78, w: 54, angle: 0 },
    { x: 288, y: 112, w: 50, angle: 0.42 },
  ],
};

/** The nail under (x, y) in drawing coordinates, or null. */
export function slotAt(kind: SubjectKind, x: number, y: number): number | null {
  let best: number | null = null;
  let bestD = Infinity;
  NAIL_SLOTS[kind].forEach((s, i) => {
    const d = Math.hypot(x - s.x, y - s.y);
    if (d <= s.w * 0.9 && d < bestD) {
      best = i;
      bestD = d;
    }
  });
  return best;
}
