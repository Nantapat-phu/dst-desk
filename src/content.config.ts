import { glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';
import { chapterSchema, postSchema } from './lib/schema';

export const collections = {
  // one folder per course, one file per chapter: security/01.md
  chapters: defineCollection({ loader: glob({ base: './src/content/chapters', pattern: '*/*.md' }), schema: chapterSchema }),
  blog: defineCollection({ loader: glob({ base: './src/content/blog', pattern: '*.md' }), schema: postSchema }),
};
