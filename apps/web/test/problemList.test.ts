import { describe, expect, it } from 'vitest';
import type { CourseId, ProblemSummary } from '@rp/shared';
import {
  courseProgress,
  DEFAULT_OPTIONS,
  filterAndSort,
  hasFilters,
  numberProblems,
  parseOptions,
  toggleTopic,
  toParams,
  type ListOptions,
} from '../src/lib/problemList.ts';

const p = (
  slug: string,
  title: string,
  topics: string[],
  difficulty: ProblemSummary['difficulty'],
  course: CourseId = 'cs135',
  points = { easy: 10, medium: 25, hard: 50 }[difficulty],
): ProblemSummary => ({
  slug,
  title,
  course,
  topics,
  difficulty,
  points,
  language: course === 'cs135' ? 'bsl' : course === 'cs136' ? 'c' : 'cpp',
});

// Bank (teaching) order: CS 135 numbered 1..5, then CS 136 from 1 again.
const BANK = numberProblems([
  p('a', 'Digit sum', ['natural-numbers'], 'easy'),
  p('b', 'Climbing stairs', ['natural-numbers'], 'medium'),
  p('c', 'Merge two lists', ['lists'], 'medium'),
  p('d', 'Tree height', ['binary-trees'], 'easy'),
  p('e', 'Directions to a key', ['binary-trees', 'local'], 'hard'),
  p('x', 'Longest run', ['arrays'], 'easy', 'cs136', 15),
  p('y', 'Remove every match', ['linked-lists', 'dynamic-memory'], 'medium', 'cs136', 30),
]);
const CS135 = BANK.filter((q) => q.course === 'cs135');

const run = (options: Partial<ListOptions>, solved: string[] = [], bank = CS135) =>
  filterAndSort(bank, { ...DEFAULT_OPTIONS, ...options }, new Set(solved)).map((x) => x.slug);

describe('filterAndSort', () => {
  it('shows everything in teaching order by default, numbered within each course', () => {
    expect(run({})).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(BANK.map((x) => x.number)).toEqual([1, 2, 3, 4, 5, 1, 2]);
  });

  it('filters by topic, difficulty and both', () => {
    expect(run({ topics: ['binary-trees'] })).toEqual(['d', 'e']);
    expect(run({ difficulty: 'medium' })).toEqual(['b', 'c']);
    expect(run({ topics: ['natural-numbers'], difficulty: 'easy' })).toEqual(['a']);
  });

  it('matches a topic anywhere in a problem’s list, not only the primary one', () => {
    expect(run({ topics: ['local'] })).toEqual(['e']);
  });

  it('with several topics, shows the problems that have all of them', () => {
    expect(run({ topics: ['binary-trees', 'local'] })).toEqual(['e']);
    expect(run({ topics: ['binary-trees', 'lists'] })).toEqual([]);
  });

  it('searches titles, ignoring case and surrounding spaces', () => {
    expect(run({ search: '  TREE ' })).toEqual(['d']);
    expect(run({ search: 'zzz' })).toEqual([]);
  });

  it('searches every course, and filters by course', () => {
    expect(run({ search: 'e' }, [], BANK)).toEqual(['c', 'd', 'e', 'x', 'y']);
    expect(run({ course: 'cs136' }, [], BANK)).toEqual(['x', 'y']);
  });

  it('filters by solved status', () => {
    expect(run({ status: 'solved' }, ['b', 'd'])).toEqual(['b', 'd']);
    expect(run({ status: 'todo' }, ['b', 'd'])).toEqual(['a', 'c', 'e']);
  });

  it('sorts difficulty and topic in teaching order, ties by number', () => {
    expect(run({ sort: 'difficulty' })).toEqual(['a', 'd', 'b', 'c', 'e']);
    expect(run({ sort: 'difficulty', dir: 'desc' })).toEqual(['e', 'c', 'b', 'd', 'a']);
    // By primary topic, in the course's order: lists, then natural numbers, then binary trees.
    expect(run({ sort: 'topic' })).toEqual(['c', 'a', 'b', 'd', 'e']);
  });

  it('sorts titles alphabetically, points by value and numbers in reverse', () => {
    expect(run({ sort: 'title' })).toEqual(['b', 'a', 'e', 'c', 'd']);
    expect(run({ sort: 'points', dir: 'desc' })).toEqual(['e', 'c', 'b', 'd', 'a']);
    expect(run({ dir: 'desc' })).toEqual(['e', 'd', 'c', 'b', 'a']);
  });

  it('sorts by course across the bank, keeping teaching order inside each', () => {
    expect(run({ sort: 'course', dir: 'desc' }, [], BANK)).toEqual([
      'y',
      'x',
      'e',
      'd',
      'c',
      'b',
      'a',
    ]);
  });

  it('stays quick with 750 problems', () => {
    const big = numberProblems(
      Array.from({ length: 750 }, (_, i) =>
        p(`s${String(i)}`, `Problem ${String(i)}`, ['lists', 'local'], 'medium'),
      ),
    );
    const started = performance.now();
    for (let i = 0; i < 20; i++) {
      filterAndSort(big, { ...DEFAULT_OPTIONS, search: '7', sort: 'title' }, new Set());
    }
    expect((performance.now() - started) / 20).toBeLessThan(20);
  });
});

describe('query string', () => {
  it('round-trips options and leaves defaults out', () => {
    const options: ListOptions = {
      search: 'tree',
      topics: ['binary-trees', 'local'],
      course: 'all',
      difficulty: 'hard',
      status: 'todo',
      sort: 'points',
      dir: 'desc',
    };
    expect(parseOptions(toParams(options), 'cs135')).toEqual(options);
    expect(toParams(DEFAULT_OPTIONS).toString()).toBe('');
    const allCourses = { ...DEFAULT_OPTIONS, course: 'cs246' as const, sort: 'course' as const };
    expect(parseOptions(toParams(allCourses), null)).toEqual(allCourses);
  });

  it('ignores values it does not know', () => {
    const parsed = parseOptions(
      new URLSearchParams(
        'topics=hacking&difficulty=impossible&sort=price&dir=up&status=x&course=cs999',
      ),
      'cs135',
    );
    expect(parsed).toEqual(DEFAULT_OPTIONS);
  });

  it('ignores topic ids from the old layout and from other courses', () => {
    for (const topics of ['recursion', 'trees', 'pointers']) {
      expect(parseOptions(new URLSearchParams({ topics }), 'cs135').topics).toEqual([]);
    }
  });

  it('still reads the single-topic links from before', () => {
    expect(parseOptions(new URLSearchParams('topic=local'), 'cs135').topics).toEqual(['local']);
  });

  it('has no topic filter across all courses, and no course filter on a course page', () => {
    const params = new URLSearchParams('topics=lists&course=cs136');
    expect(parseOptions(params, null)).toMatchObject({ topics: [], course: 'cs136' });
    expect(parseOptions(params, 'cs135')).toMatchObject({ topics: ['lists'], course: 'all' });
  });

  it('parses its own defaults', () => {
    expect(parseOptions(new URLSearchParams(''), 'cs135')).toEqual(DEFAULT_OPTIONS);
  });

  it('knows when any filter is on', () => {
    expect(hasFilters(DEFAULT_OPTIONS)).toBe(false);
    expect(hasFilters({ ...DEFAULT_OPTIONS, sort: 'title' })).toBe(false);
    expect(hasFilters({ ...DEFAULT_OPTIONS, topics: ['lists'] })).toBe(true);
    expect(hasFilters({ ...DEFAULT_OPTIONS, course: 'cs136' })).toBe(true);
  });

  it('toggles topics in and out', () => {
    expect(toggleTopic([], 'lists')).toEqual(['lists']);
    expect(toggleTopic(['lists', 'local'], 'lists')).toEqual(['local']);
  });
});

describe('courseProgress', () => {
  it('counts problems, points and what you have solved, for every course in order', () => {
    const progress = courseProgress(BANK, new Set(['a', 'e', 'y']));
    expect(progress.map((c) => c.course)).toEqual(['cs135', 'cs136', 'cs246', 'cs240', 'cs341']);
    expect(progress[0]).toEqual({
      course: 'cs135',
      problems: 5,
      solved: 2,
      points: 120,
      earned: 60,
    });
    expect(progress[1]).toEqual({
      course: 'cs136',
      problems: 2,
      solved: 1,
      points: 45,
      earned: 30,
    });
    expect(progress[2]).toEqual({ course: 'cs246', problems: 0, solved: 0, points: 0, earned: 0 });
  });
});
