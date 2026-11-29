import { describe, expect, it } from 'vitest';
import { KEY, loadSaved, saveSaved } from './storage.ts';
import { SAVED_LIMIT } from './colourWheel.ts';

function fakeStore(initial?: string) {
  const data = new Map<string, string>();
  if (initial !== undefined) data.set(KEY, initial);
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  };
}

describe('saved colours storage', () => {
  it('loads nothing when nothing was saved', () => {
    expect(loadSaved(fakeStore())).toEqual([]);
  });

  it('round-trips a list', () => {
    const s = fakeStore();
    saveSaved(s, ['#ff0000', '#00ff00']);
    expect(loadSaved(s)).toEqual(['#ff0000', '#00ff00']);
  });

  it('survives broken JSON', () => {
    expect(loadSaved(fakeStore('{nope'))).toEqual([]);
  });

  it('survives JSON that is not a list', () => {
    expect(loadSaved(fakeStore('{"a":1}'))).toEqual([]);
  });

  it('drops entries that are not hex colours', () => {
    expect(loadSaved(fakeStore(JSON.stringify(['#ff0000', 'red', 5, '#00ff00'])))).toEqual(['#ff0000', '#00ff00']);
  });

  it('never loads more than the limit', () => {
    const many = Array.from({ length: SAVED_LIMIT + 4 }, (_, i) => `#${String(i).padStart(6, '0')}`);
    expect(loadSaved(fakeStore(JSON.stringify(many)))).toHaveLength(SAVED_LIMIT);
  });

  it('does not throw when the store refuses to save', () => {
    const full = { setItem: () => { throw new Error('quota'); } };
    expect(() => saveSaved(full, ['#ff0000'])).not.toThrow();
  });

  it('does not throw when the store refuses to read', () => {
    const blocked = { getItem: () => { throw new Error('denied'); } };
    expect(loadSaved(blocked)).toEqual([]);
  });
});
