// Saved colours stay on this device between visits. Anything unreadable is ignored, never an error.
import { SAVED_LIMIT } from './colourWheel.ts';
import { isHex } from './colour.ts';

export const KEY = 'nail-paint-diy:saved-colours';

export function loadSaved(store: Pick<Storage, 'getItem'>): string[] {
  try {
    const raw = store.getItem(KEY);
    if (raw === null) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((c): c is string => typeof c === 'string' && isHex(c))
      .map((c) => c.toLowerCase())
      .slice(0, SAVED_LIMIT);
  } catch {
    return [];
  }
}

export function saveSaved(store: Pick<Storage, 'setItem'>, saved: readonly string[]): void {
  try {
    store.setItem(KEY, JSON.stringify(saved));
  } catch {
    // storage full or blocked: the colours just are not kept this time
  }
}
