/**
 * Filtering and sorting for the problem list. Pure functions, so they're unit-tested apart
 * from React. The options live in the URL's query string, which makes a filtered list
 * shareable and keeps it on the back button.
 */
import {
  courseById,
  DIFFICULTIES,
  topicIndex,
  type CourseId,
  type Difficulty,
  type ProblemSummary,
} from '@rp/shared';

/** Every problem so far is CS 135. Course pages replace this single list later. */
export const LIST_COURSE: CourseId = 'cs135';
const TOPIC_IDS = courseById(LIST_COURSE).topics.map((t) => t.id);

export const SORT_KEYS = ['number', 'title', 'topic', 'difficulty'] as const;
export type SortKey = (typeof SORT_KEYS)[number];
export type SortDir = 'asc' | 'desc';
export const STATUS_FILTERS = ['all', 'solved', 'todo'] as const;
export type StatusFilter = (typeof STATUS_FILTERS)[number];

export interface ListOptions {
  search: string;
  /** A topic id from LIST_COURSE. Matches a problem with that topic anywhere in its list. */
  topic: string;
  difficulty: Difficulty | 'all';
  status: StatusFilter;
  sort: SortKey;
  dir: SortDir;
}

export const DEFAULT_OPTIONS: ListOptions = {
  search: '',
  topic: 'all',
  difficulty: 'all',
  status: 'all',
  sort: 'number',
  dir: 'asc',
};

/** A problem with its number: its position in teaching order, from 1. */
export type NumberedProblem = ProblemSummary & { number: number };

/** The API lists problems in teaching order, so the index is the problem's number. */
export const numberProblems = (problems: ProblemSummary[]): NumberedProblem[] =>
  problems.map((p, i) => ({ ...p, number: i + 1 }));

const oneOf = <T extends string>(values: readonly T[], value: string | null, fallback: T): T =>
  values.includes(value as T) ? (value as T) : fallback;

/** Read options from a query string. Unknown or malformed values fall back to defaults. */
export function parseOptions(params: URLSearchParams): ListOptions {
  return {
    search: (params.get('q') ?? '').slice(0, 100),
    topic: oneOf<string>(TOPIC_IDS, params.get('topic'), 'all'),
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
  if (options.topic !== 'all') params.set('topic', options.topic);
  if (options.difficulty !== 'all') params.set('difficulty', options.difficulty);
  if (options.status !== 'all') params.set('status', options.status);
  if (options.sort !== 'number') params.set('sort', options.sort);
  if (options.dir !== 'asc') params.set('dir', options.dir);
  return params;
}

export const hasFilters = (o: ListOptions) =>
  o.search !== '' || o.topic !== 'all' || o.difficulty !== 'all' || o.status !== 'all';

/** Topics (by the primary one) and difficulties sort in teaching order, not alphabetically. */
const RANK: Record<Exclude<SortKey, 'number'>, (p: NumberedProblem) => number | string> = {
  title: (p) => p.title.toLowerCase(),
  topic: (p) => topicIndex(p.course, p.topics[0] ?? ''),
  difficulty: (p) => DIFFICULTIES.indexOf(p.difficulty),
};

function compare(a: NumberedProblem, b: NumberedProblem, key: SortKey): number {
  if (key !== 'number') {
    const [x, y] = [RANK[key](a), RANK[key](b)];
    if (x < y) return -1;
    if (x > y) return 1;
  }
  // Ties (and the default sort) fall back to the problem number.
  return a.number - b.number;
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
      (options.topic === 'all' || p.topics.includes(options.topic)) &&
      (options.difficulty === 'all' || p.difficulty === options.difficulty) &&
      (options.status === 'all' || (options.status === 'solved') === solved.has(p.slug)),
  );
  const sign = options.dir === 'asc' ? 1 : -1;
  return shown.sort((a, b) => sign * compare(a, b, options.sort));
}
