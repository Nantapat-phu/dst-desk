/** Width and height of each drawing in assets/pictures.svg. */
export const sizes = {
  ml: [231, 231],
  'ml-lab': [254, 239],
  iot: [224, 256],
  'iot-lab': [208, 164],
  security: [266, 233],
  'security-lab': [261, 221],
  mobile: [218, 197],
  industry: [213, 248],
  'industry-tall': [213, 456],
  exam: [114, 194],
  search: [177, 118],
} as const;

export type SpriteName = keyof typeof sizes;

/** Sizes that fit the drawing into width x height, centred at `center` percent and standing `bottom` px above the tile's edge. --z scales it. */
export function place(name: SpriteName, width: number, height: number, center = 50, bottom = 18): string {
  const [w, h] = sizes[name], scale = Math.min(width / w, height / h), px = (n: number) => `${(n * scale).toFixed(1)}px`;
  return `--w:${px(w)};--h:${px(h)};--c:${center}%;--b:${bottom}px`;
}
