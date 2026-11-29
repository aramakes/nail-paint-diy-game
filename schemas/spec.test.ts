import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { validateSpec, TOOL_IDS } from './spec.ts';
import { STICKERS } from '../src/stickerList.ts';

const spec = JSON.parse(
  readFileSync(fileURLToPath(new URL('../content/spec.json', import.meta.url)), 'utf8'),
);

describe('content/spec.json', () => {
  it('passes the schema', () => {
    expect(validateSpec(spec)).toEqual({ ok: true });
  });

  it('has every tool from the notebook page', () => {
    expect([...spec.tools].sort()).toEqual([...TOOL_IDS].sort());
  });

  it('lists the four creature kinds from the page, and no invented creatures', () => {
    expect(spec.subjects.map((s: { kind: string }) => s.kind).sort()).toEqual(
      ['animal', 'human', 'insect', 'mythical'],
    );
  });
});

describe('stickers', () => {
  it('the spec lists exactly the stickers that have art', () => {
    expect(spec.stickers).toEqual([...STICKERS]);
  });
});

describe('validateSpec', () => {
  const base = JSON.parse(JSON.stringify(spec));

  it('rejects a missing tool', () => {
    const r = validateSpec({ ...base, tools: base.tools.slice(1) });
    expect(r.ok).toBe(false);
  });

  it('rejects an unknown tool', () => {
    const r = validateSpec({ ...base, tools: [...base.tools, 'confetti'] });
    expect(r.ok).toBe(false);
  });

  it('rejects an unknown nail type', () => {
    const subjects = base.subjects.map((s: object, i: number) =>
      i === 0 ? { ...(s as object), nailType: 'legs' } : s,
    );
    expect(validateSpec({ ...base, subjects }).ok).toBe(false);
  });

  it('rejects a minigame pointing at a subject that does not exist', () => {
    const minigame = { ...base.minigame, subjects: ['dragons'] };
    expect(validateSpec({ ...base, minigame }).ok).toBe(false);
  });

  it('rejects duplicate subject ids', () => {
    const subjects = [base.subjects[0], base.subjects[0]];
    expect(validateSpec({ ...base, subjects }).ok).toBe(false);
  });

  it('rejects a nail count that is zero, too big or not whole', () => {
    for (const nailCount of [0, 11, 2.5]) {
      const subjects = base.subjects.map((s: object, i: number) => (i === 0 ? { ...(s as object), nailCount } : s));
      expect(validateSpec({ ...base, subjects }).ok).toBe(false);
    }
  });

  it('rejects a sticker list that is empty or has repeats', () => {
    expect(validateSpec({ ...base, stickers: [] }).ok).toBe(false);
    expect(validateSpec({ ...base, stickers: ['star', 'star'] }).ok).toBe(false);
    expect(validateSpec({ ...base, stickers: ['star', ''] }).ok).toBe(false);
  });

  it('rejects a non-object', () => {
    expect(validateSpec('nope').ok).toBe(false);
  });
});
