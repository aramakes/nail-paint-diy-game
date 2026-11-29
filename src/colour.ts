// Colour helpers shared by the colour wheel and the paint tools.

const HEX = /^#[0-9a-fA-F]{6}$/;

export function isHex(value: string): boolean {
  return HEX.test(value);
}

/** "#rrggbb" to [r, g, b], each 0-255. */
export function hexToRgb(hex: string): [number, number, number] {
  if (!isHex(hex)) throw new Error(`not a hex colour: ${hex}`);
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

/** [r, g, b] (any numbers, rounded and clamped to 0-255) to "#rrggbb". */
export function rgbToHex(rgb: readonly [number, number, number]): string {
  return (
    '#' +
    rgb
      .map((v) => Math.min(255, Math.max(0, Math.round(v))).toString(16).padStart(2, '0'))
      .join('')
  );
}
