import { useEffect, type CSSProperties } from 'react';
import { loadFrames, place, type SpriteName } from '../lib/sprite';

/** React takes styles as an object, place() writes them as text. */
const asObject = (css: string) => Object.fromEntries(css.split(';').map((part) => part.split(':'))) as CSSProperties;

/** Sprite.astro for React. `progress` from 0 to 1 holds the picture at that point of its movement. */
export function Picture({ name, fit, progress }: { name: SpriteName; fit: [number, number, number?, number?]; progress?: number }) {
  useEffect(() => { if (document.readyState === 'complete') loadFrames(); }, [name]); // drawn after the page loaded
  return <i className={`sprite sprite-${name} placed`} style={{ ...asObject(place(name, ...fit)), ...(progress !== undefined && { '--frame': Math.round(progress * 19) }) }} aria-hidden="true" />;
}

/** The dial is one hour: the wedge runs from the time used to the time set, and the hand turns once a minute. */
export function Stopwatch({ fit, minutes, seconds }: { fit: [number, number, number?, number?]; minutes: number; seconds: number }) {
  const box = asObject(place('exam', ...fit)) as Record<string, string>;
  const style = { ...box, '--k': parseFloat(box['--w']) / 468, '--limit': `${minutes * 6}deg`, '--used': `${seconds / 10}deg`, '--hand': `${seconds * 6}deg` } as CSSProperties;
  return <i className="stopwatch placed" style={style} aria-hidden="true"><i className={minutes ? 'dial' : 'dial open'} /></i>;
}
