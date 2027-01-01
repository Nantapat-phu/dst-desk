import { getCollection, render } from 'astro:content';
import { courses, findCourse, isLab, type Course } from '../data/courses';
import { pictures } from './question-pictures';
import type { Question } from './quiz';
import { chapterSchema, unknownTopics } from './schema';
import { url } from './url';

/** Drafts show on this computer only. The published build leaves them out. */
const visible = ({ data }: { data: { draft: boolean } }) => import.meta.env.MODE !== 'production' || !data.draft;

function courseOf(slug: string, file: string): Course {
  const course = findCourse(slug);
  if (!course) throw new Error(`src/content/${file}.md: there is no course called "${slug}"`);
  return course;
}

const named = (slug: string, number: number, title: string) => ({ name: `${isLab(slug) ? 'Lab' : 'Chapter'} ${number}: ${title}`, href: url(`${slug}/${number}/`) });

/** Every chapter and lab in order. One without text is listed but not ready to open. */
export async function getChapters() {
  const chapters = await Promise.all((await getCollection('chapters', visible)).map(async (entry) => {
    const [slug, file] = entry.id.split('/'), number = Number(file), where = `src/content/chapters/${entry.id}.md`;
    const course = courseOf(slug, `chapters/${entry.id}`);
    if (!Number.isInteger(number) || number < 1) throw new Error(`${where}: the file name must be the chapter number, such as 01.md`);
    const { Content, headings } = await render(entry), topics = headings.filter((h) => h.depth === 2), { title, pretest, posttest } = entry.data;
    const lost = unknownTopics(topics.map((t) => t.text), [...pretest, ...posttest]);
    if (lost.length) throw new Error(`${where}: no "## ${lost[0]}" heading, but a question has it as its topic`);
    const undrawn = [...pretest, ...posttest].find((x) => x.picture && !pictures[x.picture]);
    if (undrawn) throw new Error(`${where}: there is no picture called "${undrawn.picture}" in src/lib/question-pictures.ts`);
    return { ...entry.data, course, number, topics, Content, body: entry.body ?? '', ready: !!entry.body?.trim(), ...named(slug, number, title) };
  }));
  for (const course of courses) course.outline?.forEach((title, i) => {
    if (chapters.some((c) => c.course === course && c.number === i + 1)) return;
    // Content is only read from chapters that are ready
    chapters.push({ ...chapterSchema.parse({ title }), course, number: i + 1, topics: [], Content: undefined as never, body: '', ready: false, ...named(course.slug, i + 1, title) });
  });
  return chapters.sort((a, b) => a.number - b.number);
}
export type Chapter = Awaited<ReturnType<typeof getChapters>>[number];

/** The questions of one test, each with the address of its topic in the summary. */
export function questionsIn(chapter: Chapter, kind: 'pre' | 'post'): Question[] {
  return chapter.ready ? (kind === 'pre' ? chapter.pretest : chapter.posttest).map(({ answer, picture, ...x }, i) => ({
    ...x, picture: picture && pictures[picture], id: `${chapter.href}${kind}${i}`, answer: 'ABCD'.indexOf(answer), read: `${chapter.href}#${chapter.topics.find((t) => t.text === x.topic)!.slug}`, chapter: chapter.title, course: chapter.course.name,
  })) : [];
}

/** Blog posts, newest first. */
export async function getPosts() {
  const posts = (await getCollection('blog', visible)).map((entry) => ({ ...entry.data, entry, course: courseOf(entry.data.course, `blog/${entry.id}`), href: url(`blog/${entry.id}/`) }));
  return posts.sort((a, b) => b.date.valueOf() - a.date.valueOf());
}
