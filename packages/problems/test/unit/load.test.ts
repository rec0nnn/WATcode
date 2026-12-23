import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { bracketsBalance, loadProblems, ProblemBankError } from '../../src/index.ts';
import { isOutputTest, languageFamily } from '@rp/shared';

describe('bracketsBalance', () => {
  it.each([
    ['(check-expect (f 1) 2)', true],
    ['(check-expect (f [x]) {y})', true],
    ['(check-expect (f "(") 2)', true],
    ['(check-expect (f #\\() 2)', true],
    ['(check-expect (f 1) 2) ; (', true],
    ['(check-expect (f "a\\"(") 2)', true],
    ['(check-expect (f 1) 2', false],
    ['(check-expect (f 1] 2)', false],
    ['(check-expect (f 1) 2))', false],
    ['(check-expect (f "unclosed) 2)', false],
  ])('%s -> %s', (src, expected) => {
    expect(bracketsBalance(src)).toBe(expected);
  });
});

describe('the real problem bank', () => {
  it('loads without errors', async () => {
    const problems = await loadProblems();
    expect(problems.length).toBeGreaterThanOrEqual(7);
  });

  it('never ships a reference solution as the starter code', async () => {
    for (const p of await loadProblems()) {
      expect(p.starterCode.trim(), p.slug).not.toBe(p.solutionCode.trim());
    }
  });

  it('only uses single check forms as Racket tests', async () => {
    for (const p of await loadProblems()) {
      for (const t of p.tests) {
        if (isOutputTest(t)) continue;
        expect(t.check, `${p.slug}: ${t.name}`).toMatch(/^\(check-(expect|within|error)\s/);
      }
    }
  });

  it('gives C and C++ problems output tests, and Racket problems check forms', async () => {
    for (const p of await loadProblems()) {
      const racket = languageFamily(p.language) === 'racket';
      expect(
        p.tests.every((t) => isOutputTest(t) !== racket),
        p.slug,
      ).toBe(true);
      if (racket) expect(p.supportCode, p.slug).toBeNull();
    }
  });
});

describe('loadProblems validation', () => {
  let root: string;

  const write = async (path: string, text: string) => {
    await mkdir(join(root, path, '..'), { recursive: true });
    await writeFile(join(root, path), text);
  };

  const GOOD_MD =
    '---\ntitle: Double\ndifficulty: easy\nlanguage: bsl\ntopics: [natural-numbers]\npoints: 10\norder: 1\n---\n\nDouble it.\n';
  /** GOOD_MD with one front-matter line replaced. */
  const mdWith = (key: string, line: string | null) =>
    GOOD_MD.replace(new RegExp(`^${key}: .*\\n`, 'm'), line === null ? '' : `${line}\n`);
  const GOOD_TESTS = [
    'tests:',
    '  - { name: a, kind: public, check: (check-expect (double 1) 2) }',
    '  - { name: b, kind: hidden, check: (check-expect (double 2) 4) }',
  ].join('\n');

  const writeProblem = async (dir: string, overrides: Record<string, string | null> = {}) => {
    const files: Record<string, string | null> = {
      'problem.md': GOOD_MD,
      'starter.rkt': '(define (double n) 0)\n',
      'solution.rkt': '(define (double n) (* 2 n))\n',
      'tests.yaml': GOOD_TESTS,
      ...overrides,
    };
    for (const [name, text] of Object.entries(files)) {
      if (text !== null) await write(join(dir, name), text);
    }
  };

  const errorsFor = async (): Promise<string[]> => {
    try {
      await loadProblems(root);
    } catch (err) {
      if (err instanceof ProblemBankError) return err.problems;
      throw err;
    }
    return [];
  };

  afterEach(async () => {
    await rm(root, { recursive: true, force: true });
  });

  const setup = async () => {
    root = await mkdtemp(join(tmpdir(), 'rp-problems-'));
  };

  it('loads a valid problem, taking course and slug from the folders', async () => {
    await setup();
    await writeProblem('cs135/double-it');
    const [p] = await loadProblems(root);
    expect(p).toMatchObject({
      slug: 'double-it',
      course: 'cs135',
      topics: ['natural-numbers'],
      points: 10,
      title: 'Double',
      language: 'bsl',
      descriptionMd: 'Double it.',
    });
    expect(p?.tests).toHaveLength(2);
  });

  it('accepts Windows line endings', async () => {
    await setup();
    await writeProblem('cs135/double-it', { 'problem.md': GOOD_MD.replace(/\n/g, '\r\n') });
    await expect(loadProblems(root)).resolves.toHaveLength(1);
  });

  it('rejects an unknown course folder', async () => {
    await setup();
    await writeProblem('cooking/double-it');
    expect((await errorsFor()).join()).toMatch(/cooking: not a known course/);
  });

  it('rejects the old topic-folder layout', async () => {
    await setup();
    await writeProblem('recursion/double-it');
    expect((await errorsFor()).join()).toMatch(/recursion: not a known course/);
  });

  it('keeps up to three topics, primary first', async () => {
    await setup();
    await writeProblem('cs135/double-it', {
      'problem.md': mdWith('topics', 'topics: [local, lists, natural-numbers]'),
    });
    const [p] = await loadProblems(root);
    expect(p?.topics).toEqual(['local', 'lists', 'natural-numbers']);
  });

  it.each([
    ['no topics', 'topics: []', /topics/],
    ['four topics', 'topics: [lists, local, structures, graphs]', /topics/],
    ['a repeated topic', 'topics: [lists, lists]', /topics must be unique/],
    ['a topic from another course', 'topics: [pointers]', /pointers is not a CS 135 topic/],
    ['an unknown topic', 'topics: [recursion]', /recursion is not a CS 135 topic/],
  ])('rejects %s', async (_, line, message) => {
    await setup();
    await writeProblem('cs135/double-it', { 'problem.md': mdWith('topics', line) });
    expect((await errorsFor()).join()).toMatch(message);
  });

  it('rejects a missing topics or points field', async () => {
    await setup();
    await writeProblem('cs135/a', { 'problem.md': mdWith('topics', null) });
    await writeProblem('cs135/b', { 'problem.md': mdWith('points', null) });
    const errors = await errorsFor();
    expect(errors).toHaveLength(2);
    expect(errors[0]).toMatch(/cs135\/a.*topics/s);
    expect(errors[1]).toMatch(/cs135\/b.*points/s);
  });

  it.each([
    ['below the band', 'easy', 5],
    ['above the band', 'easy', 25],
    ['not a multiple of 5', 'easy', 12],
    ['an easy score on a hard problem', 'hard', 20],
    ['a fraction', 'medium', 27.5],
  ])('rejects points %s', async (_, difficulty, points) => {
    await setup();
    await writeProblem('cs135/double-it', {
      'problem.md': mdWith('difficulty', `difficulty: ${difficulty}`).replace(
        /^points: .*$/m,
        `points: ${points}`,
      ),
    });
    expect((await errorsFor()).join()).toMatch(/points/);
  });

  it.each([
    ['hard', 50],
    ['hard', 100],
    ['medium', 45],
  ])('accepts %s at %i points', async (difficulty, points) => {
    await setup();
    await writeProblem('cs135/double-it', {
      'problem.md': mdWith('difficulty', `difficulty: ${difficulty}`).replace(
        /^points: .*$/m,
        `points: ${points}`,
      ),
    });
    await expect(loadProblems(root)).resolves.toHaveLength(1);
  });

  it('rejects a language from the wrong family for the course', async () => {
    await setup();
    await writeProblem('cs136/double-it', { 'problem.md': mdWith('topics', 'topics: [c-basics]') });
    expect((await errorsFor()).join()).toMatch(/CS 136 problems are written in c/);
  });

  it('sorts by course, then primary topic in teaching order, then order', async () => {
    await setup();
    await writeProblem('cs135/z-functions', {
      'problem.md': mdWith('topics', 'topics: [functions]'),
    });
    await writeProblem('cs135/a-graphs', { 'problem.md': mdWith('topics', 'topics: [graphs]') });
    await writeProblem('cs135/b-lists-2', {
      'problem.md': mdWith('topics', 'topics: [lists, graphs]').replace('order: 1', 'order: 2'),
    });
    await writeProblem('cs135/c-lists-1', { 'problem.md': mdWith('topics', 'topics: [lists]') });
    const slugs = (await loadProblems(root)).map((p) => p.slug);
    expect(slugs).toEqual(['z-functions', 'c-lists-1', 'b-lists-2', 'a-graphs']);
  });

  it('reports a missing file', async () => {
    await setup();
    await writeProblem('cs135/double-it', { 'solution.rkt': null });
    expect(await errorsFor()).toEqual(['cs135/double-it: missing solution.rkt']);
  });

  it('rejects bad front matter', async () => {
    await setup();
    await writeProblem('cs135/double-it', {
      'problem.md': mdWith('difficulty', 'difficulty: impossible'),
    });
    expect((await errorsFor()).join()).toMatch(/problem\.md: .*difficulty/s);
  });

  it('rejects a problem without hidden tests', async () => {
    await setup();
    await writeProblem('cs135/double-it', {
      'tests.yaml': GOOD_TESTS.replace('kind: hidden', 'kind: public'),
    });
    expect((await errorsFor()).join()).toMatch(/needs at least one hidden test/);
  });

  it('rejects duplicate test names', async () => {
    await setup();
    await writeProblem('cs135/double-it', {
      'tests.yaml': GOOD_TESTS.replace('name: b', 'name: a'),
    });
    expect((await errorsFor()).join()).toMatch(/test names must be unique/);
  });

  it('rejects a check that YAML cut short at an unquoted " #"', async () => {
    await setup();
    await writeProblem('cs135/double-it', {
      'tests.yaml': [
        'tests:',
        '  - name: a',
        '    kind: public',
        '    check: (check-expect (double 1) 2)',
        '  - name: b',
        '    kind: hidden',
        '    check: (check-expect (even? 2) #true)',
      ].join('\n'),
    });
    expect((await errorsFor()).join()).toMatch(/brackets in check do not balance/);
  });

  it('rejects invalid YAML', async () => {
    await setup();
    await writeProblem('cs135/double-it', { 'tests.yaml': 'tests: [unclosed' });
    expect((await errorsFor()).join()).toMatch(/tests\.yaml/);
  });

  it('rejects a slug used in two courses', async () => {
    await setup();
    await writeProblem('cs135/double-it');
    await writeProblem('cs136/double-it');
    expect((await errorsFor()).join()).toMatch(/slug already used/);
  });

  it('rejects folder names that are not URL-safe', async () => {
    await setup();
    await writeProblem('cs135/Double_It');
    expect((await errorsFor()).join()).toMatch(/lower-case words/);
  });

  const C_MD =
    '---\ntitle: Twice\ndifficulty: easy\nlanguage: c\ntopics: [c-basics]\npoints: 10\norder: 1\n---\n\nDouble it.\n';
  const C_TESTS = [
    'tests:',
    "  - { name: a, kind: public, call: 'printf(\"%d\", twice(1));', expected: '2' }",
    "  - { name: b, kind: hidden, call: 'twice_input();', expected: '8', stdin: '4' }",
  ].join('\n');
  const writeCProblem = async (dir: string, overrides: Record<string, string | null> = {}) =>
    writeProblem(dir, {
      'problem.md': C_MD,
      'starter.rkt': null,
      'solution.rkt': null,
      'starter.c': 'int twice(int n) { return n; }\n',
      'solution.c': 'int twice(int n) { return 2 * n; }\n',
      'tests.yaml': C_TESTS,
      ...overrides,
    });

  it('loads a C problem with its support.h and output tests', async () => {
    await setup();
    await writeCProblem('cs136/twice', { 'support.h': '#pragma once\nint twice(int n);\n' });
    const [p] = await loadProblems(root);
    expect(p).toMatchObject({
      course: 'cs136',
      language: 'c',
      starterCode: 'int twice(int n) { return n; }\n',
    });
    expect(p?.supportCode).toBe('#pragma once\nint twice(int n);\n');
    expect(p?.tests[1]).toEqual({
      name: 'b',
      kind: 'hidden',
      call: 'twice_input();',
      expected: '8',
      stdin: '4',
    });
  });

  it('a C problem without support.h has null support code', async () => {
    await setup();
    await writeCProblem('cs136/twice');
    const [p] = await loadProblems(root);
    expect(p?.supportCode).toBeNull();
  });

  it('reads C++ sources from .cpp files', async () => {
    await setup();
    await writeCProblem('cs246/twice', {
      'problem.md': C_MD.replace('language: c', 'language: cpp').replace('c-basics', 'cpp-basics'),
      'starter.c': null,
      'solution.c': null,
    });
    const errors = await errorsFor();
    expect(errors).toContain('cs246/twice: missing starter.cpp');
    expect(errors).toContain('cs246/twice: missing solution.cpp');
  });

  it('rejects Racket check forms in a C problem and C tests in a Racket problem', async () => {
    await setup();
    await writeCProblem('cs136/twice', { 'tests.yaml': GOOD_TESTS });
    await writeProblem('cs135/double-it', { 'tests.yaml': C_TESTS });
    const errors = await errorsFor();
    expect(errors.some((e) => e.startsWith('cs136/twice/tests.yaml'))).toBe(true);
    expect(errors.some((e) => e.startsWith('cs135/double-it/tests.yaml'))).toBe(true);
  });

  it('rejects an unquoted expected output that YAML reads as a number', async () => {
    await setup();
    await writeCProblem('cs136/twice', {
      'tests.yaml': C_TESTS.replace("expected: '2'", 'expected: 2'),
    });
    expect((await errorsFor()).join()).toMatch(/cs136\/twice\/tests\.yaml/);
  });

  it('rejects a support.h without #pragma once, and one in a Racket problem', async () => {
    await setup();
    await writeCProblem('cs136/twice', { 'support.h': 'int twice(int n);\n' });
    await writeProblem('cs135/double-it', { 'support.h': '#pragma once\n' });
    const errors = await errorsFor();
    expect(errors).toContain('cs136/twice/support.h: must contain #pragma once');
    expect(errors).toContain('cs135/double-it/support.h: only C and C++ problems have a support.h');
  });

  it('reports every error at once', async () => {
    await setup();
    await writeProblem('cs135/one', { 'starter.rkt': null });
    await writeProblem('cs135/two', { 'tests.yaml': 'tests: []' });
    expect(await errorsFor()).toHaveLength(2);
  });
});
