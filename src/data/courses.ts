import type { SpriteName } from '../lib/sprite';

export type Theme = 'ml' | 'iot' | 'security' | 'mobile' | 'industry';
export interface Link { title: string; url: string }
export interface Course {
  slug: SpriteName;
  code: string;
  name: string;
  theme: Theme;
  /** Weekly classes, the main one first. */
  classes: [when: string, room: string][];
  instructor?: string;
  /** Exam day of this course, year-month-day. */
  midterm?: string;
  /** Slides, videos, reading. */
  links?: Link[];
}

// What is left out here stays hidden on the site until it is filled in.
export const courses: Course[] = [
  { slug: 'ml', code: 'ITDS251', name: 'Machine Learning', theme: 'ml', classes: [['Mon 14:00', 'IT304']] },
  { slug: 'ml-lab', code: 'ITDS252', name: 'Machine Learning Lab', theme: 'ml', classes: [['Mon 16:00', 'Lab104']] },
  { slug: 'iot', code: 'ITDS281', name: 'Internet of Things', theme: 'iot', classes: [['Tue 9:00', 'Lab211-212']] },
  { slug: 'iot-lab', code: 'ITDS282', name: 'Internet of Things Lab', theme: 'iot', classes: [['Tue 11:00', 'Lab211-212']] },
  { slug: 'security', code: 'ITDS271', name: 'Computer Security', theme: 'security', classes: [['Fri 9:00', 'IT322']] },
  { slug: 'security-lab', code: 'ITDS272', name: 'Security Lab', theme: 'security', classes: [['Fri 11:00', 'Lab106']] },
  { slug: 'mobile', code: 'ITDS283', name: 'Mobile App Development', theme: 'mobile', classes: [['Fri 14:00', 'IT304'], ['Lab 16:00', 'Lab105']] },
  { slug: 'industry', code: 'ITDS201', name: 'Industry Problems 2', theme: 'industry', classes: [['Wed 9:00', 'IT204']] },
];

export const isLab = (slug: string) => slug.endsWith('-lab');
export const findCourse = (slug: string) => courses.find((c) => c.slug === slug);
/** The lab of a lecture course, or the lecture course of a lab. */
export const partnerOf = (slug: string) => findCourse(isLab(slug) ? slug.slice(0, -4) : `${slug}-lab`);
