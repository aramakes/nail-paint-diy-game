// Schema for the Nail Paint DIY Game spec, written from Ara's notebook page.
// The spec is data in content/spec.json; validateSpec() checks it before the game uses it.

export const TOOL_IDS = [
  'colour_wheel',
  'spray_paint',
  'pens',
  'paint_buckets',
  'stickers',
  'glitter',
  'shape_cut',
  'hair_dryer',
  'blend',
] as const;
export type ToolId = (typeof TOOL_IDS)[number];

export const NAIL_TYPES = ['nails', 'paws', 'claws', 'whatever'] as const;
export type NailType = (typeof NAIL_TYPES)[number];

export const SUBJECT_KINDS = ['animal', 'human', 'insect', 'mythical'] as const;
export type SubjectKind = (typeof SUBJECT_KINDS)[number];

export interface Subject {
  id: string;
  name: string;
  kind: SubjectKind;
  nailType: NailType;
  /** How many nails, paws, claws or whatever this creature has to paint (1 to 10). */
  nailCount: number;
}

export interface Spec {
  title: string;
  tools: ToolId[];
  saveColours: boolean;
  /** "Lots and lots of stickers": every id here needs art in src/stickerArt.ts. */
  stickers: string[];
  minigame: { id: string; name: string; subjects: string[] };
  subjects: Subject[];
}

export type Result = { ok: true } | { ok: false; errors: string[] };

export function validateSpec(value: unknown): Result {
  const errors: string[] = [];
  if (typeof value !== 'object' || value === null) {
    return { ok: false, errors: ['spec must be an object'] };
  }
  const s = value as Record<string, unknown>;

  if (typeof s.title !== 'string' || s.title.trim() === '') {
    errors.push('title must be a non-empty string');
  }

  if (!Array.isArray(s.tools)) {
    errors.push('tools must be an array');
  } else {
    for (const t of s.tools) {
      if (!(TOOL_IDS as readonly string[]).includes(t as string)) {
        errors.push(`unknown tool: ${String(t)}`);
      }
    }
    const tools = s.tools as unknown[];
    const missing = TOOL_IDS.filter((t) => !tools.includes(t));
    if (missing.length > 0) errors.push(`tools missing from spec: ${missing.join(', ')}`);
  }

  if (typeof s.saveColours !== 'boolean') {
    errors.push('saveColours must be a boolean');
  }

  if (!Array.isArray(s.stickers) || s.stickers.length === 0) {
    errors.push('stickers must be a non-empty array');
  } else {
    const seen = new Set<string>();
    for (const id of s.stickers) {
      if (typeof id !== 'string' || id === '') errors.push('sticker ids must be non-empty strings');
      else if (seen.has(id)) errors.push(`duplicate sticker: ${id}`);
      else seen.add(id);
    }
  }

  const mg = s.minigame as Record<string, unknown> | undefined;
  if (typeof mg !== 'object' || mg === null) {
    errors.push('minigame must be an object');
  } else {
    if (typeof mg.id !== 'string' || mg.id === '') errors.push('minigame.id must be a non-empty string');
    if (typeof mg.name !== 'string' || mg.name === '') errors.push('minigame.name must be a non-empty string');
    if (!Array.isArray(mg.subjects)) errors.push('minigame.subjects must be an array');
  }

  if (!Array.isArray(s.subjects) || s.subjects.length === 0) {
    errors.push('subjects must be a non-empty array');
  } else {
    const ids = new Set<string>();
    for (const sub of s.subjects as Subject[]) {
      if (typeof sub.id !== 'string' || sub.id === '') errors.push('subject.id must be a non-empty string');
      else if (ids.has(sub.id)) errors.push(`duplicate subject id: ${sub.id}`);
      else ids.add(sub.id);
      if (typeof sub.name !== 'string' || sub.name === '') errors.push(`subject ${sub.id}: name missing`);
      if (!(SUBJECT_KINDS as readonly string[]).includes(sub.kind)) {
        errors.push(`subject ${sub.id}: unknown kind ${String(sub.kind)}`);
      }
      if (!(NAIL_TYPES as readonly string[]).includes(sub.nailType)) {
        errors.push(`subject ${sub.id}: unknown nailType ${String(sub.nailType)}`);
      }
      if (!Number.isInteger(sub.nailCount) || sub.nailCount < 1 || sub.nailCount > 10) {
        errors.push(`subject ${sub.id}: nailCount must be a whole number from 1 to 10`);
      }
    }
    if (Array.isArray(mg?.subjects)) {
      for (const id of mg.subjects as string[]) {
        if (!ids.has(id)) errors.push(`minigame refers to unknown subject: ${id}`);
      }
    }
  }

  return errors.length === 0 ? { ok: true } : { ok: false, errors };
}
