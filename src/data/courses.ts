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
  /** What the grade is made of, in percent. Adds up to 100. */
  grading?: [part: string, percent: number][];
  /** Slides, videos, reading. */
  links?: Link[];
  /** Chapter or lab titles from the course schedule, in order. One without a file is listed by its title. */
  outline?: string[];
}

// What is left out here stays hidden on the site until it is filled in.
export const courses: Course[] = [
  { slug: 'ml', code: 'ITDS251', name: 'Machine Learning', theme: 'ml', classes: [['Mon 14:00', 'IT304']],
    grading: [['Quizzes', 50], ['Midterm', 25], ['Final', 25]],
    outline: ['Introduction to Machine Learning', 'Machine Learning Problems', 'Regression Problems', 'Classification Problems 1', 'Classification Problems 2', 'Deep Learning 1', 'Deep Learning 2', 'Evaluation Methods', 'Dimensionality Reduction', 'Clustering Algorithms', 'Machine Learning System Deployment', 'Machine Learning for Imaging Tasks', 'Hyperparameter Tuning'],
  },
  { slug: 'ml-lab', code: 'ITDS252', name: 'Machine Learning Lab', theme: 'ml', classes: [['Mon 16:00', 'Lab104']],
    grading: [['Lab assignments', 50], ['Midterm', 25], ['Final', 25]],
  },
  { slug: 'iot', code: 'ITDS281', name: 'Internet of Things', theme: 'iot', classes: [['Tue 9:00', 'Lab211-212']],
  },
  { slug: 'iot-lab', code: 'ITDS282', name: 'Internet of Things Lab', theme: 'iot', classes: [['Tue 11:00', 'Lab211-212']],
  },
  { slug: 'security', code: 'ITDS271', name: 'Computer Security', theme: 'security', classes: [['Fri 9:00', 'IT322']],
    outline: ['Security Overview', 'Symmetric Key Encryption', 'AES and Modes of Operation', 'Public Key Encryption', 'Hash Functions, MAC and Digital Signatures', 'OS Security and Access Control', 'Software Security and Buffer Overflow', 'Web Security 1', 'Web Security 2', 'AI Security', 'Malicious Software', 'Network Security', 'Firewalls, IDS and IPS', 'Identification and Authentication', 'Email Security'],
  },
  { slug: 'security-lab', code: 'ITDS272', name: 'Security Lab', theme: 'security', classes: [['Fri 11:00', 'Lab106']],
    grading: [['Lab reports', 28], ['Quizzes', 10], ['Group project', 15], ['Midterm', 23], ['Final', 24]],
    outline: ['Security Overview', 'Symmetric Key Encryption 1', 'Symmetric Key Encryption 2', 'PKE and Asymmetric Key Encryption', 'Digital Certificates and Signatures', 'OS Security and Access Control', 'Software Security', 'Web Security 1', 'Web Security 2', 'AI Security', 'Malicious Software', 'Network Security', 'Firewalls, IDS and IPS', 'Identification and Authentication'],
  },
  { slug: 'mobile', code: 'ITDS283', name: 'Mobile App Development', theme: 'mobile', classes: [['Fri 14:00', 'IT304'], ['Lab 16:00', 'Lab105']],
  },
  { slug: 'industry', code: 'ITDS201', name: 'Industry Problems 2', theme: 'industry', classes: [['Wed 9:00', 'IT204']],
  },
];

export const isLab = (slug: string) => slug.endsWith('-lab');
export const findCourse = (slug: string) => courses.find((c) => c.slug === slug);
/** The lab of a lecture course, or the lecture course of a lab. */
export const partnerOf = (slug: string) => findCourse(isLab(slug) ? slug.slice(0, -4) : `${slug}-lab`);
