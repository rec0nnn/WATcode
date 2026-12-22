import { describe, expect, it } from 'vitest';
import type { ProblemSummary } from '@rp/shared';
import {
  DEFAULT_OPTIONS,
  filterAndSort,
  hasFilters,
  numberProblems,
  parseOptions,
  toParams,
  type ListOptions,
} from '../src/lib/problemList.ts';

const p = (
  slug: string,
  title: string,
  topic: ProblemSummary['topic'],
  difficulty: ProblemSummary['difficulty'],
): ProblemSummary => ({
  slug,
  title,
  topic,
  difficulty,
  language: 'bsl',
});

// Bank (teaching) order: numbers 1..5.
const BANK = numberProblems([
  p('a', 'Digit sum', 'recursion', 'easy'),
  p('b', 'Climbing stairs', 'recursion', 'medium'),
  p('c', 'Merge two lists', 'lists', 'medium'),
  p('d', 'Tree height', 'trees', 'easy'),
  p('e', 'Directions to a key', 'trees', 'hard'),
]);

const run = (options: Partial<ListOptions>, solved: string[] = []) =>
  filterAndSort(BANK, { ...DEFAULT_OPTIONS, ...options }, new Set(solved)).map((x) => x.slug);

describe('filterAndSort', () => {
  it('shows everything in teaching order by default', () => {
    expect(run({})).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(BANK.map((x) => x.number)).toEqual([1, 2, 3, 4, 5]);
  });

  it('filters by topic, difficulty and both', () => {
    expect(run({ topic: 'trees' })).toEqual(['d', 'e']);
    expect(run({ difficulty: 'medium' })).toEqual(['b', 'c']);
    expect(run({ topic: 'recursion', difficulty: 'easy' })).toEqual(['a']);
  });

  it('searches titles, ignoring case and surrounding spaces', () => {
    expect(run({ search: '  TREE ' })).toEqual(['d']);
    expect(run({ search: 'zzz' })).toEqual([]);
  });

  it('filters by solved status', () => {
    expect(run({ status: 'solved' }, ['b', 'd'])).toEqual(['b', 'd']);
    expect(run({ status: 'todo' }, ['b', 'd'])).toEqual(['a', 'c', 'e']);
  });

  it('sorts difficulty and topic in teaching order, ties by number', () => {
    expect(run({ sort: 'difficulty' })).toEqual(['a', 'd', 'b', 'c', 'e']);
    expect(run({ sort: 'difficulty', dir: 'desc' })).toEqual(['e', 'c', 'b', 'd', 'a']);
    expect(run({ sort: 'topic' })).toEqual(['a', 'b', 'c', 'd', 'e']);
  });

  it('sorts titles alphabetically and numbers in reverse', () => {
    expect(run({ sort: 'title' })).toEqual(['b', 'a', 'e', 'c', 'd']);
    expect(run({ dir: 'desc' })).toEqual(['e', 'd', 'c', 'b', 'a']);
  });
});

describe('query string', () => {
  it('round-trips options and leaves defaults out', () => {
    const options: ListOptions = {
      search: 'tree',
      topic: 'trees',
      difficulty: 'hard',
      status: 'todo',
      sort: 'title',
      dir: 'desc',
    };
    expect(parseOptions(toParams(options))).toEqual(options);
    expect(toParams(DEFAULT_OPTIONS).toString()).toBe('');
  });

  it('ignores values it does not know', () => {
    const parsed = parseOptions(
      new URLSearchParams('topic=hacking&difficulty=impossible&sort=price&dir=up&status=x'),
    );
    expect(parsed).toEqual(DEFAULT_OPTIONS);
  });

  it('knows when any filter is on', () => {
    expect(hasFilters(DEFAULT_OPTIONS)).toBe(false);
    expect(hasFilters({ ...DEFAULT_OPTIONS, sort: 'title' })).toBe(false);
    expect(hasFilters({ ...DEFAULT_OPTIONS, topic: 'lists' })).toBe(true);
  });
});
