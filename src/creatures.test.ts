import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CREATURE_SIZE, NAIL_SLOTS, slotAt } from './creatures.ts';
import { SUBJECT_KINDS, type Spec } from '../schemas/spec.ts';

const spec = JSON.parse(
  readFileSync(fileURLToPath(new URL('../content/spec.json', import.meta.url)), 'utf8'),
) as Spec;

describe('creature nail slots', () => {
  it('every creature kind has a drawing with nail slots', () => {
    for (const kind of SUBJECT_KINDS) expect(NAIL_SLOTS[kind].length).toBeGreaterThan(0);
  });

  it('each creature in the spec has exactly one slot per nail', () => {
    for (const s of spec.subjects) expect(NAIL_SLOTS[s.kind], s.id).toHaveLength(s.nailCount);
  });

  it('every slot sits inside the drawing', () => {
    for (const kind of SUBJECT_KINDS) {
      for (const slot of NAIL_SLOTS[kind]) {
        expect(slot.x - slot.w / 2).toBeGreaterThanOrEqual(0);
        expect(slot.x + slot.w / 2).toBeLessThanOrEqual(CREATURE_SIZE);
        expect(slot.y).toBeGreaterThanOrEqual(0);
        expect(slot.y).toBeLessThanOrEqual(CREATURE_SIZE);
        expect(slot.w).toBeGreaterThan(8);
      }
    }
  });

  it('no two slots on a creature overlap much', () => {
    for (const kind of SUBJECT_KINDS) {
      const slots = NAIL_SLOTS[kind];
      for (let i = 0; i < slots.length; i++) {
        for (let j = i + 1; j < slots.length; j++) {
          const d = Math.hypot(slots[i].x - slots[j].x, slots[i].y - slots[j].y);
          expect(d, `${kind} ${i}/${j}`).toBeGreaterThan(Math.min(slots[i].w, slots[j].w) * 0.8);
        }
      }
    }
  });
});

describe('slotAt (tap a nail on the creature)', () => {
  it('finds the slot under a point at its centre', () => {
    for (const kind of SUBJECT_KINDS) {
      NAIL_SLOTS[kind].forEach((s, i) => expect(slotAt(kind, s.x, s.y)).toBe(i));
    }
  });

  it('finds nothing far from every nail', () => {
    for (const kind of SUBJECT_KINDS) expect(slotAt(kind, -100, -100)).toBeNull();
  });
});
