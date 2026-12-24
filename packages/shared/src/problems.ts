import type { CourseId } from './courses.ts';
import type { LanguageLevel } from './languages.ts';

export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

/** What the problem list shows. */
export interface ProblemSummary {
  slug: string;
  title: string;
  course: CourseId;
  /** One to three topic ids from the course; the first is the primary topic. */
  topics: string[];
  difficulty: Difficulty;
  points: number;
  language: LanguageLevel;
}

/**
 * A public test, shown on the problem page as a worked example: a Racket check form, or for C
 * and C++ the code that runs and what it must print.
 */
export type ProblemExample =
  | { name: string; check: string }
  | { name: string; call: string; expected: string; stdin?: string };

/** What the problem page shows. Never includes hidden tests or the reference solution. */
export interface ProblemDetail extends ProblemSummary {
  descriptionMd: string;
  starterCode: string;
  /** C and C++: the problem's support.h (given types, helpers and prototypes), if it has one. */
  supportCode?: string;
  examples: ProblemExample[];
  hiddenTestCount: number;
}
