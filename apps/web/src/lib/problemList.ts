/**
 * Filtering, sorting and progress for problem lists. Pure functions, so they're unit-tested
 * apart from React. The options live in the URL's query string, which makes a filtered list
 * shareable and keeps it on the back button.
 *
 * A list is either one course (its page, with topic filters) or every course (search across the
 * whole bank, with a course filter instead).
 */
import {
  COURSE_IDS,
  COURSES,
  courseById,
  DIFFICULTIES,
  topicIndex,
  type CourseId,
  type Difficulty,
  type ProblemSummary,
} from '@rp/shared';

export const SORT_KEYS = ['number', 'title', 'topic', 'difficulty', 'points', 'course'] as const;
export type SortKey = (typeof SORT_KEYS)[number];
export type SortDir = 'asc' | 'desc';
export const STATUS_FILTERS = ['all', 'solved', 'todo'] as const;
export type StatusFilter = (typeof STATUS_FILTERS)[number];

export interface ListOptions {
  search: string;
  /** Topic ids of the list's course. A problem must have every one of them. */
  topics: string[];
  /** Only on the all-courses list. */
  course: CourseId | 'all';
  difficulty: Difficulty | 'all';
  status: StatusFilter;
  sort: SortKey;
  dir: SortDir;
}

export const DEFAULT_OPTIONS: ListOptions = {
  search: '',
  topics: [],
  course: 'all',
  difficulty: 'all',
  status: 'all',
  sort: 'number',
  dir: 'asc',
};

/** A problem with its number: its position in its course's teaching order, from 1. */
export type NumberedProblem = ProblemSummary & { number: number };

/** The API lists problems by course, then in teaching order; number them within each course. */
export function numberProblems(problems: ProblemSummary[]): NumberedProblem[] {
  const next = new Map<CourseId, number>();
  return problems.map((p) => {
    const number = (next.get(p.course) ?? 0) + 1;
    next.set(p.course, number);
    return { ...p, number };
  });
}

const oneOf = <T extends string>(values: readonly T[], value: string | null, fallback: T): T =>
  values.includes(value as T) ? (value as T) : fallback;

/**
 * Read options from a query string, for one course's list or (course null) the whole bank.
 * Unknown or malformed values fall back to defaults; topics of other courses are dropped.
 */
export function parseOptions(params: URLSearchParams, course: CourseId | null): ListOptions {
  const known = course ? courseById(course).topics.map((t) => t.id) : [];
  // `topic` is the single-topic form from before multi-topic filters; links to it still work.
  const raw = [...(params.get('topics') ?? '').split(','), params.get('topic') ?? ''];
  const topics = known.filter((id) => raw.includes(id));
  return {
    search: (params.get('q') ?? '').slice(0, 100),
    topics,
    course: course ? 'all' : oneOf<CourseId | 'all'>(COURSE_IDS, params.get('course'), 'all'),
    difficulty: oneOf<Difficulty | 'all'>(DIFFICULTIES, params.get('difficulty'), 'all'),
    status: oneOf(STATUS_FILTERS, params.get('status'), 'all'),
    sort: oneOf(SORT_KEYS, params.get('sort'), 'number'),
    dir: params.get('dir') === 'desc' ? 'desc' : 'asc',
  };
}

/** Write options to a query string, leaving out defaults so plain URLs stay plain. */
export function toParams(options: ListOptions): URLSearchParams {
  const params = new URLSearchParams();
  if (options.search) params.set('q', options.search);
  if (options.topics.length > 0) params.set('topics', options.topics.join(','));
  if (options.course !== 'all') params.set('course', options.course);
  if (options.difficulty !== 'all') params.set('difficulty', options.difficulty);
  if (options.status !== 'all') params.set('status', options.status);
  if (options.sort !== 'number') params.set('sort', options.sort);
  if (options.dir !== 'asc') params.set('dir', options.dir);
  return params;
}

export const hasFilters = (o: ListOptions) =>
  o.search !== '' ||
  o.topics.length > 0 ||
  o.course !== 'all' ||
  o.difficulty !== 'all' ||
  o.status !== 'all';

/** Add a topic to the filter, or take it out if it's there. */
export const toggleTopic = (topics: string[], id: string): string[] =>
  topics.includes(id) ? topics.filter((t) => t !== id) : [...topics, id];

const courseIndex = (c: CourseId) => COURSES.findIndex((course) => course.id === c);

/** Topics (by the primary one), difficulties and courses sort in teaching order. */
const RANK: Record<Exclude<SortKey, 'number'>, (p: NumberedProblem) => number | string> = {
  title: (p) => p.title.toLowerCase(),
  topic: (p) => topicIndex(p.course, p.topics[0] ?? ''),
  difficulty: (p) => DIFFICULTIES.indexOf(p.difficulty),
  points: (p) => p.points,
  course: (p) => courseIndex(p.course),
};

function compare(a: NumberedProblem, b: NumberedProblem, key: SortKey): number {
  if (key !== 'number') {
    const [x, y] = [RANK[key](a), RANK[key](b)];
    if (x < y) return -1;
    if (x > y) return 1;
  }
  // Ties (and the default sort) fall back to course order, then the problem number.
  return courseIndex(a.course) - courseIndex(b.course) || a.number - b.number;
}

/** The problems to show, in order. `solved` is ignored unless filtering by status. */
export function filterAndSort(
  problems: NumberedProblem[],
  options: ListOptions,
  solved: ReadonlySet<string>,
): NumberedProblem[] {
  const needle = options.search.trim().toLowerCase();
  const shown = problems.filter(
    (p) =>
      (needle === '' || p.title.toLowerCase().includes(needle)) &&
      options.topics.every((t) => p.topics.includes(t)) &&
      (options.course === 'all' || p.course === options.course) &&
      (options.difficulty === 'all' || p.difficulty === options.difficulty) &&
      (options.status === 'all' || (options.status === 'solved') === solved.has(p.slug)),
  );
  const sign = options.dir === 'asc' ? 1 : -1;
  return shown.sort((a, b) => sign * compare(a, b, options.sort));
}

export interface CourseProgress {
  course: CourseId;
  problems: number;
  solved: number;
  points: number;
  earned: number;
}

/** For each course, in order: how many problems and points it has, and how many you've got. */
export function courseProgress(
  problems: ProblemSummary[],
  solved: ReadonlySet<string>,
): CourseProgress[] {
  return COURSES.map(({ id }) => {
    const inCourse = problems.filter((p) => p.course === id);
    const done = inCourse.filter((p) => solved.has(p.slug));
    return {
      course: id,
      problems: inCourse.length,
      solved: done.length,
      points: inCourse.reduce((sum, p) => sum + p.points, 0),
      earned: done.reduce((sum, p) => sum + p.points, 0),
    };
  });
}
