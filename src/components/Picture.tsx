import type { CSSProperties } from 'react';
import { place, type SpriteName } from '../lib/sprite';

type Fit = [number, number, number?, number?];

/** React takes styles as an object, place() writes them as text. */
const asObject = (css: string) => Object.fromEntries(css.split(';').map((part) => part.split(':'))) as CSSProperties;

/** Sprite.astro for React. `progress` from 0 to 1 holds the picture at that point of its movement. */
export function Picture({ name, fit, class: extra = '', progress }: { name: SpriteName; fit?: Fit; class?: string; progress?: number }) {
  return (
    <svg className={`sprite sprite-${name} ${fit ? 'placed' : ''} ${extra}`} style={{ ...(fit && asObject(place(name, ...fit))), ...(progress !== undefined && { '--t': progress }) }} aria-hidden="true">
      <use href={`#pic-${name}`} />
    </svg>
  );
}

/** The dial is one hour: the wedge runs from the time used to the time set, and the hand turns once a minute. Without a limit the wedge is the time used. */
export function Stopwatch({ fit, minutes, seconds }: { fit: Fit; minutes: number; seconds: number }) {
  const used = seconds / 10;
  return (
    <svg className="sprite stopwatch placed" style={{ ...asObject(place('exam', ...fit)), '--from': minutes ? used : 0, '--to': minutes ? minutes * 6 : used, '--hand': seconds * 6 } as CSSProperties} aria-hidden="true">
      <use href="#pic-exam" />
    </svg>
  );
}
