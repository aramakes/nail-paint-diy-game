# Nail Paint DIY Game

Made from Ara's notebook page. Pick a creature (animals, humans, insects or mythical creatures), paint every one of
its nails, paws or claws, dry them with the hair dryer, and finish. Finished designs go in a gallery on the device.

```
npm install
npm run dev      # play it at the address Vite prints; dev/art.html shows every sticker and creature
npm run check    # type-check and run the tests
npm run build    # a build for hosting, in dist/ (relative paths, works from any folder)
```

## What her page asked for, and where it is

| Her page | In the game |
|---|---|
| colour wheel | Wheel with a light/dark slider, starter colours |
| can save colours | "Save colour": kept on the device between visits |
| different nail types | Shape: round, square, almond, coffin (claws start almond) |
| spray paint | Spray: a soft speckled mist |
| different pen types | Fine pen, marker, dotting pen |
| paint buckets | Bucket fills the whole nail |
| lots and lots of stickers | 24 stickers in three sizes |
| glitter | Glitter: sparkles in five colours |
| can shape/cut | Shape tool |
| hair dryer | Hold it on the nail; the meter fills; wet paint is glossy |
| blends colours | Blend mixes the colours where you tap |
| animals, humans, insects, mythical creatures ... nails, paws, claws, whatever ... inside a minigame | Four drawn creatures; tap a nail on the creature to paint it |

Also: undo (Ctrl+Z), clear nail, copy one nail to every nail, a next-nail button, a gallery with delete,
and layouts for desktop, tablet and phone.

## Where things are

| File | What it does |
|---|---|
| `content/spec.json` | The spec from her page: tools, stickers, creatures and how many nails each has |
| `schemas/spec.ts` | Checks the spec (the game shows a message if it is invalid) |
| `src/paintTools.ts` | Every tool, drying, and the check for saved canvases |
| `src/game.ts` | One creature, one canvas per nail, undo, clear, copy, when you can finish |
| `src/gallery.ts`, `src/storage.ts` | Finished designs and saved colours, kept on the device |
| `src/colourWheel.ts`, `src/colour.ts` | Colour wheel picking and colour helpers |
| `src/creatures.ts` | Where each creature's nails sit (one slot per nail, checked against the spec) |
| `src/stickerList.ts` | The sticker ids (checked against the spec) |
| `src/stickerArt.ts`, `src/creatureArt.ts`, `src/paintRender.ts` | Drawing |
| `src/main.ts`, `src/style.css`, `index.html` | The screens |

Every rule has tests beside it (`*.test.ts`). The drawing is checked by headless screenshots instead.

## Not decided by her page (my guesses, easy to change)

- Nails per creature: animals 4, humans 5, insects 6, mythical 3 (`content/spec.json`).
- The 24 sticker designs, the three sticker sizes, and the starter colours.
- Drying time: 4 seconds of hair dryer (`DRY_RATE_PER_SECOND`).
- Nail shapes beyond round, and claws starting almond.
- No coins: finishing does not pay into the shared ARA Games profile yet.
