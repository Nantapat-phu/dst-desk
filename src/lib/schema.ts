// What a content file must hold. A mistake stops the build and names the file.
import { z } from 'astro/zod';

const question = z.strictObject({
  q: z.string(),
  /** Name of a drawing in question-pictures.ts, for a question that cannot be answered without seeing something. */
  picture: z.string().optional(),
  options: z.array(z.string()).min(2).max(4),
  answer: z.enum(['A', 'B', 'C', 'D']),
  why: z.string(),
  /** The ## heading in the same file that explains this question. */
  topic: z.string(),
}).refine((x) => 'ABCD'.indexOf(x.answer) < x.options.length, { message: 'answer points to an option that is not there', path: ['answer'] });
export type Question = z.infer<typeof question>;

const draft = z.boolean().default(false);

export const chapterSchema = z.strictObject({
  title: z.string(),
  draft,
  pretest: z.array(question).default([]),
  posttest: z.array(question).default([]),
  /** Labs only: the chapter of the lecture course this lab belongs to. */
  chapter: z.number().int().positive().optional(),
  /** Labs only: hand-in day. */
  due: z.coerce.date().transform((d) => d.toISOString().slice(0, 10)).optional(),
  links: z.array(z.strictObject({ title: z.string(), url: z.url() })).default([]),
});

export const postSchema = z.strictObject({ title: z.string(), course: z.string(), date: z.coerce.date(), description: z.string(), draft });

/** Topics named by questions that no heading of the chapter matches. */
export const unknownTopics = (headings: string[], questions: Question[]) => [...new Set(questions.map((x) => x.topic))].filter((t) => !headings.includes(t));
