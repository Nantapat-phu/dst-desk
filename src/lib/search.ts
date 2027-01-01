import type { SpriteName } from './sprite';

/** Finding text in courses, summaries, labs and posts. Thai has no spaces between words, so a match can start anywhere. */
export interface Entry {
  title: string;
  /** Shown under the title, unless another line holds the match. */
  about: string;
  /** What can be read there, line by line. */
  lines: string[];
  /** Counts only together with a word found in the entry itself, so "security risk" works but "security" does not list every topic. */
  near?: string;
  url: string;
  picture: SpriteName;
  theme: string;
}

/** Same letters, same text: small case, and one way to write ำ. */
export const plain = (text: string) => text.normalize('NFKC').toLowerCase().replace(/[\u200b-\u200d\ufeff]/g, '');

/** Entries that hold every word, the ones with it in the title first. */
export function search(entries: Entry[], query: string) {
  const words = plain(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return entries.flatMap((entry) => {
    const title = plain(entry.title), own = plain([entry.title, entry.about, ...entry.lines].join('\n')), near = plain(entry.near ?? '');
    if (!words.every((w) => own.includes(w) || near.includes(w)) || !words.some((w) => own.includes(w))) return [];
    const inTitle = words.filter((w) => title.includes(w)).length, rest = words.filter((w) => !title.includes(w));
    const line = rest.length ? entry.lines.find((l) => rest.some((w) => plain(l).includes(w))) : undefined;
    return [{ ...entry, about: line ?? entry.about, rank: inTitle === words.length ? 0 : inTitle ? 1 : 2 }];
  }).sort((a, b) => a.rank - b.rank);
}

/** Markdown as plain lines, cut at every "## " heading. The first part is what comes before any heading. */
export function sections(markdown: string): string[][] {
  const parts: string[][] = [[]];
  let code = false;
  for (const raw of markdown.replace(/<!--[\s\S]*?-->/g, '').split('\n')) {
    if (/^\s*(```|~~~)/.test(raw)) { code = !code; continue; }
    if (!code && /^## /.test(raw)) { parts.push([]); continue; }
    const line = (code ? raw : raw
      .replace(/^\s*(>\s*|#{1,6}\s+|[-*+]\s+(\[[ xX]\]\s+)?|\d+\.\s+)+/, '')
      .replace(/^\s*\|?[\s:|-]+\|?\s*$/, '')
      .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/`([^`]*)`|<\/?[a-z][^>]*>|\*+/gi, (_, inCode?: string) => inCode ?? ' ')
      .replace(/\|/g, ' ')).replace(/\s+/g, ' ').trim();
    if (line) parts.at(-1)!.push(line);
  }
  return parts;
}
