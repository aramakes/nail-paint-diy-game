import { describe, expect, it } from 'vitest';
import { GALLERY_KEY, GALLERY_LIMIT, addToGallery, designErrors, loadGallery, makeDesign, removeFromGallery, saveGallery } from './gallery.ts';
import { addGlitter, emptyCanvas, paintStroke } from './paintTools.ts';

function fakeStore(initial?: string) {
  const data = new Map<string, string>();
  if (initial !== undefined) data.set(GALLERY_KEY, initial);
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  };
}

const nail = () => paintStroke(emptyCanvas(), 'pens', '#ff0000', [{ x: 10.123456, y: 20.987654 }]);

describe('makeDesign', () => {
  it('keeps the creature, the nails and when it was made', () => {
    const d = makeDesign('humans', [nail(), nail()], new Date('2026-11-29T20:00:00Z'), 'abc');
    expect(d).toMatchObject({ id: 'abc', subjectId: 'humans', made: '2026-11-29T20:00:00.000Z' });
    expect(d.nails).toHaveLength(2);
    expect(designErrors(d)).toEqual([]);
  });

  it('rounds points so designs stay small', () => {
    const d = makeDesign('humans', [nail()], new Date(), 'abc');
    expect(d.nails[0].marks[0].points[0]).toEqual({ x: 10.1, y: 21 });
  });

  it('saves every design dry', () => {
    const d = makeDesign('humans', [nail()], new Date(), 'abc');
    expect(d.nails[0].dryness).toBe(1);
  });
});

describe('designErrors', () => {
  const good = makeDesign('humans', [nail()], new Date(), 'abc');

  it('rejects a design with no nails, or too many', () => {
    expect(designErrors({ ...good, nails: [] })).not.toEqual([]);
    expect(designErrors({ ...good, nails: Array.from({ length: 11 }, nail) })).not.toEqual([]);
  });

  it('rejects a design with a broken nail', () => {
    expect(designErrors({ ...good, nails: [{ base: 'pink' }] })).not.toEqual([]);
  });

  it('rejects a missing id, creature or date', () => {
    expect(designErrors({ ...good, id: '' })).not.toEqual([]);
    expect(designErrors({ ...good, subjectId: 5 })).not.toEqual([]);
    expect(designErrors({ ...good, made: 'yesterday' })).not.toEqual([]);
  });
});

describe('gallery storage', () => {
  it('is empty when nothing is saved, or the save is broken', () => {
    expect(loadGallery(fakeStore())).toEqual([]);
    expect(loadGallery(fakeStore('{nope'))).toEqual([]);
    expect(loadGallery(fakeStore('{"a":1}'))).toEqual([]);
  });

  it('round-trips designs', () => {
    const s = fakeStore();
    const d = makeDesign('humans', [nail()], new Date(), 'abc');
    saveGallery(s, [d]);
    expect(loadGallery(s)).toEqual([d]);
  });

  it('drops broken designs and keeps good ones', () => {
    const d = makeDesign('humans', [nail()], new Date(), 'abc');
    expect(loadGallery(fakeStore(JSON.stringify([{ junk: true }, d])))).toEqual([d]);
  });

  it('puts the newest first and keeps at most GALLERY_LIMIT', () => {
    let list: ReturnType<typeof loadGallery> = [];
    for (let i = 0; i < GALLERY_LIMIT + 3; i++) list = addToGallery(list, makeDesign('humans', [nail()], new Date(), `d${i}`));
    expect(list).toHaveLength(GALLERY_LIMIT);
    expect(list[0].id).toBe(`d${GALLERY_LIMIT + 2}`);
  });

  it('removes a design by id', () => {
    const a = makeDesign('humans', [nail()], new Date(), 'a');
    const b = makeDesign('humans', [nail()], new Date(), 'b');
    expect(removeFromGallery([a, b], 'a')).toEqual([b]);
  });

  it('does not throw when storage is full, and says so', () => {
    const full = { setItem: () => { throw new Error('quota'); } };
    expect(saveGallery(full, [])).toBe(false);
    expect(saveGallery(fakeStore(), [])).toBe(true);
  });

  it('a design with a lot of glitter still fits easily', () => {
    let c = emptyCanvas();
    c = addGlitter(c, Array.from({ length: 400 }, (_, i) => ({ x: i % 300, y: i % 360 })));
    const s = fakeStore();
    saveGallery(s, [makeDesign('humans', [c, c, c, c, c], new Date(), 'big')]);
    expect(s.data.get(GALLERY_KEY)!.length).toBeLessThan(400_000);
  });
});
