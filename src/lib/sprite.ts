// One frame of each picture, and the box [left, top, right, bottom] its object fills, in pixels.
const frames = {
  ml: [468, 520, 28, 70, 445, 460],
  'ml-lab': [468, 520, 16, 109, 443, 438],
  iot: [468, 520, 61, 96, 402, 449],
  'iot-lab': [468, 520, 17, 193, 446, 408],
  security: [720, 800, 166, 150, 559, 678],
  'security-lab': [468, 520, 138, 47, 329, 467],
  mobile: [468, 520, 116, 35, 360, 476],
  industry: [468, 520, 37, 81, 429, 459],
  'industry-tall': [468, 936, 34, 2, 431, 918],
  exam: [144, 160, 26, 16, 119, 148],
  search: [200, 200, 42, 30, 171, 160],
} as const;

export type SpriteName = keyof typeof frames;

/** Sizes that fit the object into width x height, centred at `center` percent and standing `bottom` px above the tile's edge. --z scales it. */
export function place(name: SpriteName, width: number, height: number, center = 50, bottom = 30): string {
  const [w, h, left, top, right, low] = frames[name];
  const scale = Math.min(width / (right - left), height / (low - top));
  const px = (n: number) => `${(n * scale).toFixed(1)}px`;
  return `--w:${px(w)};--h:${px(h)};--x:${px((left + right) / 2)};--y:${px(h - low)};--c:${center}%;--b:${bottom}px`;
}

/** Every picture paints as a light still first. Its 20 frames load after the page has, and only then can it move.
    Pictures in a closed panel wait until it opens. */
export function loadFrames(): void {
  for (const el of document.querySelectorAll<HTMLElement>('.sprite:not(.ready, dialog:not([open]) *)')) {
    const src = /url\(["']?([^"')]+)/.exec(getComputedStyle(el).getPropertyValue('--frames'))?.[1].replace(/\\(.)/g, '$1'); // Safari puts a \ before every / and .
    if (!src) continue;
    const image = new Image();
    image.src = src;
    image.decode().then(() => el.classList.add('ready'), () => {}); // on failure the still stays
  }
}
