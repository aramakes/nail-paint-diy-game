// The game flow: one creature, one canvas per nail, paint them all and dry them to finish.
// Pure logic; screens are in main.ts.
import { emptyCanvas, isDry, setShape, type NailCanvas, type NailShape } from './paintTools.ts';

/** How many steps Undo can go back. */
export const HISTORY_LIMIT = 40;

export interface Game {
  subjectId: string;
  nails: NailCanvas[];
  current: number;
  /** Earlier versions of `nails`, oldest first, for Undo. */
  history: NailCanvas[][];
}

/** A new game: one bare nail per `nailCount`, each cut to `shape` (claws start pointy, for example). */
export function startGame(subjectId: string, nailCount: number, shape: NailShape = 'round'): Game {
  if (!Number.isInteger(nailCount) || nailCount < 1 || nailCount > 10) {
    throw new Error(`nail count must be a whole number from 1 to 10: ${nailCount}`);
  }
  return {
    subjectId,
    nails: Array.from({ length: nailCount }, () => setShape(emptyCanvas(), shape)),
    current: 0,
    history: [],
  };
}

export function selectNail(game: Game, index: number): Game {
  if (!Number.isInteger(index) || index < 0 || index >= game.nails.length) {
    throw new Error(`no nail ${index}`);
  }
  return { ...game, current: index };
}

function withNails(game: Game, nails: NailCanvas[], record: boolean): Game {
  const history = record ? [...game.history, game.nails].slice(-HISTORY_LIMIT) : game.history;
  return { ...game, nails, history };
}

/** Replace the nail being painted. Drying passes `record: false` so Undo skips it. */
export function updateNail(game: Game, canvas: NailCanvas, opts: { record?: boolean } = {}): Game {
  return withNails(
    game,
    game.nails.map((n, i) => (i === game.current ? canvas : n)),
    opts.record ?? true,
  );
}

export function canUndo(game: Game): boolean {
  return game.history.length > 0;
}

/** Go back one step. The nail being painted stays selected. */
export function undo(game: Game): Game {
  if (!canUndo(game)) return game;
  return { ...game, nails: game.history[game.history.length - 1], history: game.history.slice(0, -1) };
}

/** Take all the paint off the nail being painted. Its shape stays. */
export function clearNail(game: Game): Game {
  return updateNail(game, { ...emptyCanvas(), shape: game.nails[game.current].shape });
}

/** Copy the nail being painted onto every nail, as one step. */
export function copyToAll(game: Game): Game {
  const src = game.nails[game.current];
  return withNails(game, game.nails.map(() => src), true);
}

/** A nail counts as painted once it has any mark or a colour other than the bare base. */
export function isPainted(canvas: NailCanvas): boolean {
  return canvas.marks.length > 0 || canvas.base !== emptyCanvas().base;
}

export function paintedCount(game: Game): number {
  return game.nails.filter(isPainted).length;
}

/** Done when every nail is painted and dry. */
export function canFinish(game: Game): boolean {
  return game.nails.every((n) => isPainted(n) && isDry(n));
}

/** The first nail with no paint yet, or null when all have some. */
export function nextUnpainted(game: Game): number | null {
  const i = game.nails.findIndex((n) => !isPainted(n));
  return i === -1 ? null : i;
}
