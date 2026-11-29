import { describe, expect, it } from 'vitest';
import {
  startGame,
  selectNail,
  updateNail,
  isPainted,
  paintedCount,
  canFinish,
  nextUnpainted,
  undo,
  canUndo,
  clearNail,
  copyToAll,
  HISTORY_LIMIT,
} from './game.ts';
import { blowDry, emptyCanvas, paintStroke, setShape } from './paintTools.ts';

const dab = [{ x: 5, y: 5 }];
const painted = () => paintStroke(emptyCanvas(), 'pens', '#ff0000', dab);
const paintedAndDry = () => blowDry(painted(), 100);

describe('startGame', () => {
  it('gives one bare nail for each the creature has, starting on the first', () => {
    const g = startGame('humans', 5);
    expect(g.subjectId).toBe('humans');
    expect(g.nails).toHaveLength(5);
    expect(g.current).toBe(0);
    expect(g.nails.every((n) => !isPainted(n))).toBe(true);
  });

  it('refuses a count outside 1 to 10', () => {
    expect(() => startGame('x', 0)).toThrow();
    expect(() => startGame('x', 11)).toThrow();
  });
});

describe('isPainted', () => {
  it('is false for a bare nail, true once painted or filled', () => {
    expect(isPainted(emptyCanvas())).toBe(false);
    expect(isPainted(painted())).toBe(true);
  });
});

describe('selectNail', () => {
  it('moves to another nail', () => {
    expect(selectNail(startGame('x', 3), 2).current).toBe(2);
  });

  it('refuses a nail that is not there', () => {
    expect(() => selectNail(startGame('x', 3), 3)).toThrow();
    expect(() => selectNail(startGame('x', 3), -1)).toThrow();
  });
});

describe('updateNail', () => {
  it('replaces the nail being painted and leaves the others', () => {
    const g = updateNail(selectNail(startGame('x', 3), 1), painted());
    expect(isPainted(g.nails[1])).toBe(true);
    expect(isPainted(g.nails[0])).toBe(false);
    expect(isPainted(g.nails[2])).toBe(false);
  });

  it('does not change the game it was given', () => {
    const g = startGame('x', 2);
    updateNail(g, painted());
    expect(isPainted(g.nails[0])).toBe(false);
  });
});

describe('finishing', () => {
  it('counts the painted nails', () => {
    let g = startGame('x', 3);
    expect(paintedCount(g)).toBe(0);
    g = updateNail(g, painted());
    expect(paintedCount(g)).toBe(1);
  });

  it('cannot finish while a nail is bare', () => {
    let g = startGame('x', 2);
    g = updateNail(g, paintedAndDry());
    expect(canFinish(g)).toBe(false);
  });

  it('cannot finish while a nail is wet', () => {
    let g = startGame('x', 1);
    g = updateNail(g, painted());
    expect(canFinish(g)).toBe(false);
  });

  it('can finish once every nail is painted and dry', () => {
    let g = startGame('x', 2);
    g = updateNail(g, paintedAndDry());
    g = updateNail(selectNail(g, 1), paintedAndDry());
    expect(canFinish(g)).toBe(true);
  });
});

describe('nextUnpainted', () => {
  it('is the first nail with no paint, or null when all are painted', () => {
    let g = startGame('x', 2);
    expect(nextUnpainted(g)).toBe(0);
    g = updateNail(g, painted());
    expect(nextUnpainted(g)).toBe(1);
    g = updateNail(selectNail(g, 1), painted());
    expect(nextUnpainted(g)).toBeNull();
  });
});

describe('undo', () => {
  it('starts with nothing to undo', () => {
    expect(canUndo(startGame('x', 2))).toBe(false);
  });

  it('takes back the last change', () => {
    let g = startGame('x', 2);
    g = updateNail(g, painted());
    expect(canUndo(g)).toBe(true);
    g = undo(g);
    expect(isPainted(g.nails[0])).toBe(false);
    expect(canUndo(g)).toBe(false);
  });

  it('takes back changes one at a time, newest first', () => {
    let g = startGame('x', 1);
    const one = painted();
    const two = paintStroke(one, 'pens', '#00ff00', dab);
    g = updateNail(g, one);
    g = updateNail(g, two);
    expect(undo(g).nails[0]).toEqual(one);
  });

  it('does not keep drying in the history', () => {
    let g = startGame('x', 1);
    g = updateNail(g, painted());
    g = updateNail(g, blowDry(g.nails[0], 1), { record: false });
    g = undo(g);
    expect(isPainted(g.nails[0])).toBe(false);
  });

  it('does nothing with nothing to undo', () => {
    const g = startGame('x', 1);
    expect(undo(g)).toEqual(g);
  });

  it('keeps at most HISTORY_LIMIT steps', () => {
    let g = startGame('x', 1);
    for (let i = 0; i < HISTORY_LIMIT + 10; i++) g = updateNail(g, painted());
    expect(g.history.length).toBe(HISTORY_LIMIT);
  });
});

describe('clearNail', () => {
  it('takes all the paint off the nail being painted but keeps its shape', () => {
    let g = startGame('x', 2);
    g = updateNail(g, setShape(painted(), 'almond'));
    g = clearNail(g);
    expect(isPainted(g.nails[0])).toBe(false);
    expect(g.nails[0].shape).toBe('almond');
  });

  it('can be undone', () => {
    let g = startGame('x', 1);
    g = updateNail(g, painted());
    g = undo(clearNail(g));
    expect(isPainted(g.nails[0])).toBe(true);
  });
});

describe('copyToAll', () => {
  it('copies the nail being painted onto every nail', () => {
    let g = startGame('x', 3);
    g = updateNail(g, paintedAndDry());
    g = copyToAll(g);
    expect(g.nails.every((n) => isPainted(n))).toBe(true);
    expect(g.nails[2]).toEqual(g.nails[0]);
  });

  it('is undone in one step', () => {
    let g = startGame('x', 3);
    g = updateNail(g, painted());
    g = undo(copyToAll(g));
    expect(paintedCount(g)).toBe(1);
  });
});

describe('starting shape', () => {
  it('nails start round unless a shape is given', () => {
    expect(startGame('x', 2).nails.every((n) => n.shape === 'round')).toBe(true);
    expect(startGame('x', 2, 'almond').nails.every((n) => n.shape === 'almond')).toBe(true);
  });

  it('clearing a nail keeps the starting shape', () => {
    let g = startGame('x', 1, 'almond');
    g = clearNail(updateNail(g, paintStroke(g.nails[0], 'pens', '#ff0000', dab)));
    expect(g.nails[0].shape).toBe('almond');
  });
});
