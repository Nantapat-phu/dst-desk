import { courses } from '../data/courses';
import { getChapters, getPosts } from '../lib/content';
import { sections, type Entry } from '../lib/search';
import { url } from '../lib/url';

/** Everything the search looks through, as a file it loads when it first opens. */
export async function GET() {
  const entries: Entry[] = courses.map((c) => ({ title: c.name, about: [c.code, ...c.classes.flat()].join(', '), lines: [], url: url(`${c.slug}/`), picture: c.slug, theme: c.theme }));
  for (const c of await getChapters()) {
    if (!c.ready) continue;
    const look = { picture: c.course.slug, theme: c.course.theme }, [intro, ...parts] = sections(c.body);
    entries.push({ title: c.name, about: intro[0] ?? c.course.name, lines: intro, near: c.course.name, url: c.href, ...look });
    parts.forEach((lines, i) => entries.push({ title: `${c.name.split(':')[0]}: ${c.topics[i].text}`, about: lines[0] ?? c.title, lines, near: `${c.course.name} ${c.title}`, url: `${c.href}#${c.topics[i].slug}`, ...look }));
  }
  for (const p of await getPosts()) entries.push({ title: p.title, about: p.description, lines: [p.description, ...p.entry.body?.split('\n').filter((l) => l.startsWith('## ')).map((l) => l.slice(3)) ?? [], ...sections(p.entry.body ?? '').flat()], near: p.course.name, url: p.href, picture: p.course.slug, theme: p.course.theme });
  return Response.json(entries);
}
