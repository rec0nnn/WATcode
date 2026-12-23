/**
 * Courses, their topics and the points scale. One typed module, so the loader, the database
 * sync, the API and the UI all agree on what exists.
 *
 * Topic ids are unique within a course (not across courses). `target` is how many problems
 * should have that topic as their primary one; each course's targets add up to 150.
 */
import type { Difficulty } from './problems.ts';
import type { LanguageLevel } from './languages.ts';

/** Which toolchain a course's problems use. Each family has its own sandbox image. */
export type LanguageFamily = 'racket' | 'c' | 'cpp';

export interface CourseTopic {
  id: string;
  label: string;
  target: number;
}

export interface Course {
  id: string;
  /** As students write it: "CS 135". */
  code: string;
  title: string;
  family: LanguageFamily;
  /**
   * Build C and C++ with AddressSanitizer, LeakSanitizer and UBSan, so a leak or a
   * use-after-free fails the test. Off where speed is the point (plain -O2).
   */
  memoryChecks: boolean;
  topics: readonly CourseTopic[];
}

export const COURSE_IDS = ['cs135', 'cs136', 'cs246', 'cs240', 'cs341'] as const;
export type CourseId = (typeof COURSE_IDS)[number];

const t = (id: string, label: string, target: number): CourseTopic => ({ id, label, target });

/** In the order students take them. Topics are in teaching order. */
export const COURSES: readonly (Course & { id: CourseId })[] = [
  {
    id: 'cs135',
    code: 'CS 135',
    title: 'Designing Functional Programs',
    family: 'racket',
    memoryChecks: false,
    topics: [
      t('functions', 'Functions and conditionals', 12),
      t('lists', 'Lists', 16),
      t('natural-numbers', 'Natural numbers', 12),
      t('nested-lists', 'Nested lists', 14),
      t('recursion-patterns', 'Recursion patterns', 14),
      t('structures', 'Structures', 12),
      t('binary-trees', 'Binary trees', 14),
      t('general-trees', 'General trees', 12),
      t('local', 'Local definitions', 10),
      t('functional-abstraction', 'Functional abstraction', 18),
      t('generative-recursion', 'Generative recursion', 9),
      t('graphs', 'Graphs', 7),
    ],
  },
  {
    id: 'cs136',
    code: 'CS 136',
    title: 'Elementary Algorithm Design and Data Abstraction',
    family: 'c',
    memoryChecks: true,
    topics: [
      t('c-basics', 'C basics', 14),
      t('imperative-c', 'Imperative C', 16),
      t('memory-model', 'Memory model', 8),
      t('pointers', 'Pointers', 14),
      t('modularization', 'Modularization', 8),
      t('arrays', 'Arrays', 20),
      t('efficiency', 'Efficiency', 12),
      t('strings', 'Strings', 14),
      t('dynamic-memory', 'Dynamic memory', 14),
      t('linked-lists', 'Linked lists', 14),
      t('trees', 'Trees', 8),
      t('adts', 'Abstract data types', 8),
    ],
  },
  {
    id: 'cs246',
    code: 'CS 246',
    title: 'Object-Oriented Software Development',
    family: 'cpp',
    memoryChecks: true,
    topics: [
      t('cpp-basics', 'C++ basics', 16),
      t('classes', 'Classes', 16),
      t('big-five', 'The Big Five', 14),
      t('operator-overloading', 'Operator overloading', 10),
      t('encapsulation', 'Encapsulation', 10),
      t('inheritance', 'Inheritance', 18),
      t('templates', 'Templates', 10),
      t('stl', 'The STL', 14),
      t('exceptions', 'Exceptions', 10),
      t('raii', 'RAII and smart pointers', 12),
      t('design-patterns', 'Design patterns', 14),
      t('coupling', 'Coupling and cohesion', 6),
    ],
  },
  {
    id: 'cs240',
    code: 'CS 240',
    title: 'Data Structures and Data Management',
    family: 'cpp',
    memoryChecks: false,
    topics: [
      t('asymptotic-analysis', 'Asymptotic analysis', 8),
      t('priority-queues', 'Priority queues', 14),
      t('sorting-selection', 'Sorting and selection', 20),
      t('bst-avl', 'BSTs and AVL trees', 18),
      t('skip-lists', 'Skip lists', 10),
      t('tries', 'Tries', 14),
      t('hashing', 'Hashing', 16),
      t('range-search', 'Range search', 14),
      t('string-matching', 'String matching', 16),
      t('compression', 'Compression', 14),
      t('external-memory', 'External memory', 6),
    ],
  },
  {
    id: 'cs341',
    code: 'CS 341',
    title: 'Algorithms',
    family: 'cpp',
    memoryChecks: false,
    topics: [
      t('recurrences', 'Recurrences', 8),
      t('divide-and-conquer', 'Divide and conquer', 20),
      t('graph-traversal', 'Graph traversal', 18),
      t('directed-graphs', 'Directed graphs', 14),
      t('greedy', 'Greedy algorithms', 16),
      t('shortest-paths', 'Shortest paths', 14),
      t('spanning-trees', 'Spanning trees', 10),
      t('dynamic-programming', 'Dynamic programming', 22),
      t('dp-trees-graphs', 'DP on trees and graphs', 10),
      t('network-flow', 'Network flow', 12),
      t('np-completeness', 'NP-completeness', 6),
    ],
  },
];

export function isCourseId(value: string): value is CourseId {
  return (COURSE_IDS as readonly string[]).includes(value);
}

export function courseById(id: CourseId): Course {
  const course = COURSES.find((c) => c.id === id);
  if (!course) throw new Error(`unknown course ${id}`);
  return course;
}

export function isCourseTopic(course: CourseId, topic: string): boolean {
  return courseById(course).topics.some((t) => t.id === topic);
}

/** The topic's label, or the id itself for a topic the course doesn't have (never throws in UI). */
export function topicLabel(course: CourseId, topic: string): string {
  return courseById(course).topics.find((t) => t.id === topic)?.label ?? topic;
}

/** Where a topic sits in its course's teaching order; unknown topics sort last. */
export function topicIndex(course: CourseId, topic: string): number {
  const i = courseById(course).topics.findIndex((t) => t.id === topic);
  return i === -1 ? Number.MAX_SAFE_INTEGER : i;
}

/**
 * Points per problem, by difficulty. Within a band, more points mean more steps, more edge cases
 * or a tighter efficiency requirement.
 */
export const POINT_BANDS: Record<Difficulty, { min: number; max: number }> = {
  easy: { min: 10, max: 20 },
  medium: { min: 25, max: 45 },
  hard: { min: 50, max: 100 },
};

/** How many problems of each difficulty a finished course has (out of 150). */
export const DIFFICULTY_TARGETS: Record<Difficulty, number> = {
  easy: 50,
  medium: 65,
  hard: 35,
};

/** The size of a finished course. */
export const COURSE_SIZE = 150;

/** Points must be a multiple of 5 inside the band for the difficulty. */
export function pointsAllowed(difficulty: Difficulty, points: number): boolean {
  const band = POINT_BANDS[difficulty];
  return Number.isInteger(points) && points % 5 === 0 && points >= band.min && points <= band.max;
}

/** The toolchain a language level belongs to. */
export function languageFamily(language: LanguageLevel): LanguageFamily {
  switch (language) {
    case 'bsl':
    case 'bsl+':
    case 'isl':
    case 'isl+':
      return 'racket';
    case 'c':
      return 'c';
    case 'cpp':
      return 'cpp';
  }
}

/**
 * How C and C++ are built: "checked" (sanitizers) or "fast" (-O2). Playground runs have no
 * course and are always checked, so beginners see memory errors explained.
 */
export type BuildProfile = 'checked' | 'fast';

export function buildProfile(course: CourseId | null): BuildProfile {
  return course === null || courseById(course).memoryChecks ? 'checked' : 'fast';
}
