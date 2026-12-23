/**
 * Courses, their topics and the points scale. One typed module, so the loader, the database
 * sync, the API and the UI all agree on what exists.
 *
 * Topic ids are unique within a course (not across courses). `target` is how many problems
 * should have that topic as their primary one; each course's targets add up to COURSE_SIZE (60).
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
      t('functions', 'Functions and conditionals', 4),
      t('lists', 'Lists', 5),
      t('natural-numbers', 'Natural numbers', 4),
      t('nested-lists', 'Nested lists', 5),
      t('recursion-patterns', 'Recursion patterns', 5),
      t('structures', 'Structures', 6),
      t('binary-trees', 'Binary trees', 5),
      t('general-trees', 'General trees', 4),
      t('local', 'Local definitions', 5),
      t('functional-abstraction', 'Functional abstraction', 11),
      t('generative-recursion', 'Generative recursion', 3),
      t('graphs', 'Graphs', 3),
    ],
  },
  {
    id: 'cs136',
    code: 'CS 136',
    title: 'Elementary Algorithm Design and Data Abstraction',
    family: 'c',
    memoryChecks: true,
    topics: [
      t('c-basics', 'C basics', 6),
      t('imperative-c', 'Imperative C', 6),
      t('memory-model', 'Memory model', 3),
      t('pointers', 'Pointers', 6),
      t('modularization', 'Modularization', 3),
      t('arrays', 'Arrays', 8),
      t('efficiency', 'Efficiency', 5),
      t('strings', 'Strings', 5),
      t('dynamic-memory', 'Dynamic memory', 5),
      t('linked-lists', 'Linked lists', 5),
      t('trees', 'Trees', 4),
      t('adts', 'Abstract data types', 4),
    ],
  },
  {
    id: 'cs246',
    code: 'CS 246',
    title: 'Object-Oriented Software Development',
    family: 'cpp',
    memoryChecks: true,
    topics: [
      t('cpp-basics', 'C++ basics', 6),
      t('classes', 'Classes', 6),
      t('big-five', 'The Big Five', 6),
      t('operator-overloading', 'Operator overloading', 4),
      t('encapsulation', 'Encapsulation', 4),
      t('inheritance', 'Inheritance', 7),
      t('templates', 'Templates', 4),
      t('stl', 'The STL', 5),
      t('exceptions', 'Exceptions', 4),
      t('raii', 'RAII and smart pointers', 5),
      t('design-patterns', 'Design patterns', 6),
      t('coupling', 'Coupling and cohesion', 3),
    ],
  },
  {
    id: 'cs240',
    code: 'CS 240',
    title: 'Data Structures and Data Management',
    family: 'cpp',
    memoryChecks: false,
    topics: [
      t('asymptotic-analysis', 'Asymptotic analysis', 3),
      t('priority-queues', 'Priority queues', 6),
      t('sorting-selection', 'Sorting and selection', 8),
      t('bst-avl', 'BSTs and AVL trees', 7),
      t('skip-lists', 'Skip lists', 4),
      t('tries', 'Tries', 5),
      t('hashing', 'Hashing', 6),
      t('range-search', 'Range search', 6),
      t('string-matching', 'String matching', 6),
      t('compression', 'Compression', 6),
      t('external-memory', 'External memory', 3),
    ],
  },
  {
    id: 'cs341',
    code: 'CS 341',
    title: 'Algorithms',
    family: 'cpp',
    memoryChecks: false,
    topics: [
      t('recurrences', 'Recurrences', 3),
      t('divide-and-conquer', 'Divide and conquer', 8),
      t('graph-traversal', 'Graph traversal', 7),
      t('directed-graphs', 'Directed graphs', 6),
      t('greedy', 'Greedy algorithms', 6),
      t('shortest-paths', 'Shortest paths', 6),
      t('spanning-trees', 'Spanning trees', 4),
      t('dynamic-programming', 'Dynamic programming', 9),
      t('dp-trees-graphs', 'DP on trees and graphs', 4),
      t('network-flow', 'Network flow', 4),
      t('np-completeness', 'NP-completeness', 3),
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

/** How many problems of each difficulty a finished course has (out of COURSE_SIZE). */
export const DIFFICULTY_TARGETS: Record<Difficulty, number> = {
  easy: 20,
  medium: 26,
  hard: 14,
};

/**
 * The size of a finished course: five or six problems per topic, enough to learn each idea, its
 * edge cases and one problem that needs real insight, without padding.
 */
export const COURSE_SIZE = 60;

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
