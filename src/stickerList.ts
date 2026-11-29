// The sticker ids. Her page asks for "lots and lots of stickers" (circled). The art for each is in stickerArt.ts,
// and content/spec.json lists the same ids (a test checks they match).
export const STICKERS = [
  'star',
  'heart',
  'flower',
  'rainbow',
  'moon',
  'sun',
  'cloud',
  'butterfly',
  'paw',
  'crown',
  'cherry',
  'strawberry',
  'smile',
  'lightning',
  'music',
  'diamond',
  'sparkle',
  'bow',
  'leaf',
  'mushroom',
  'cat',
  'ladybird',
  'shell',
  'rocket',
] as const;
export type StickerId = (typeof STICKERS)[number];

export function isSticker(value: unknown): value is StickerId {
  return typeof value === 'string' && (STICKERS as readonly string[]).includes(value);
}
