import type { LanguageLevel } from './languages.ts';

/** Topics, in the order a course would teach them. */
export const TOPICS = [
  'recursion',
  'lists',
  'structures',
  'trees',
  'higher-order-functions',
  'local',
  'lambda',
] as const;
export type Topic = (typeof TOPICS)[number];

export const TOPIC_LABELS: Record<Topic, string> = {
  recursion: 'Recursion',
  lists: 'Lists',
  structures: 'Structures',
  trees: 'Trees',
  'higher-order-functions': 'Higher-order functions',
  local: 'Local definitions',
  lambda: 'Lambda',
};

export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

/** What the problem list shows. */
export interface ProblemSummary {
  slug: string;
  title: string;
  topic: Topic;
  difficulty: Difficulty;
  language: LanguageLevel;
}

/** A public test, shown on the problem page as a worked example. */
export interface ProblemExample {
  name: string;
  check: string;
}

/** What the problem page shows. Never includes hidden tests or the reference solution. */
export interface ProblemDetail extends ProblemSummary {
  descriptionMd: string;
  starterCode: string;
  examples: ProblemExample[];
  hiddenTestCount: number;
}
