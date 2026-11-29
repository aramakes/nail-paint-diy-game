// Finished designs, kept on this device. Anything unreadable is dropped, never an error.
import { canvasErrors, type NailCanvas } from './paintTools.ts';

export const GALLERY_KEY = 'nail-paint-diy:gallery';
export const GALLERY_LIMIT = 24;

export interface Design {
  id: string;
  subjectId: string;
  nails: NailCanvas[];
  /** ISO date and time it was finished. */
  made: string;
}

const round1 = (v: number) => Math.round(v * 10) / 10;

/** A design to keep: points rounded to one decimal (small to store), and every nail dry. */
export function makeDesign(subjectId: string, nails: NailCanvas[], when: Date, id: string): Design {
  return {
    id,
    subjectId,
    made: when.toISOString(),
    nails: nails.map((n) => ({
      ...n,
      dryness: 1,
      marks: n.marks.map((m) => ({ ...m, points: m.points.map((p) => ({ x: round1(p.x), y: round1(p.y) })) })),
    })),
  };
}

export function designErrors(value: unknown): string[] {
  if (typeof value !== 'object' || value === null) return ['design is not an object'];
  const d = value as Record<string, unknown>;
  const errors: string[] = [];
  if (typeof d.id !== 'string' || d.id === '') errors.push('id missing');
  if (typeof d.subjectId !== 'string' || d.subjectId === '') errors.push('creature missing');
  if (typeof d.made !== 'string' || Number.isNaN(Date.parse(d.made))) errors.push('date missing');
  if (!Array.isArray(d.nails) || d.nails.length < 1 || d.nails.length > 10) errors.push('needs 1 to 10 nails');
  else d.nails.forEach((n, i) => canvasErrors(n).forEach((e) => errors.push(`nail ${i}: ${e}`)));
  return errors;
}

export function loadGallery(store: Pick<Storage, 'getItem'>): Design[] {
  try {
    const raw = store.getItem(GALLERY_KEY);
    if (raw === null) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((d): d is Design => designErrors(d).length === 0).slice(0, GALLERY_LIMIT);
  } catch {
    return [];
  }
}

/** Returns false when the device would not keep it (storage full or blocked). */
export function saveGallery(store: Pick<Storage, 'setItem'>, designs: readonly Design[]): boolean {
  try {
    store.setItem(GALLERY_KEY, JSON.stringify(designs));
    return true;
  } catch {
    return false;
  }
}

/** Newest first, at most GALLERY_LIMIT. */
export function addToGallery(designs: readonly Design[], design: Design): Design[] {
  return [design, ...designs.filter((d) => d.id !== design.id)].slice(0, GALLERY_LIMIT);
}

export function removeFromGallery(designs: readonly Design[], id: string): Design[] {
  return designs.filter((d) => d.id !== id);
}
