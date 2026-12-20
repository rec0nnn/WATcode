import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { bracketsBalance, loadProblems, ProblemBankError } from '../../src/index.ts';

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

  it('only uses single check forms as tests', async () => {
    for (const p of await loadProblems()) {
      for (const t of p.tests) {
        expect(t.check, `${p.slug}: ${t.name}`).toMatch(/^\(check-(expect|within|error)\s/);
      }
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
    '---\ntitle: Double\ndifficulty: easy\nlanguage: bsl\norder: 1\n---\n\nDouble it.\n';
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

  it('loads a valid problem, taking topic and slug from the folders', async () => {
    await setup();
    await writeProblem('recursion/double-it');
    const [p] = await loadProblems(root);
    expect(p).toMatchObject({
      slug: 'double-it',
      topic: 'recursion',
      title: 'Double',
      language: 'bsl',
      descriptionMd: 'Double it.',
    });
    expect(p?.tests).toHaveLength(2);
  });

  it('accepts Windows line endings', async () => {
    await setup();
    await writeProblem('recursion/double-it', { 'problem.md': GOOD_MD.replace(/\n/g, '\r\n') });
    await expect(loadProblems(root)).resolves.toHaveLength(1);
  });

  it('rejects an unknown topic folder', async () => {
    await setup();
    await writeProblem('cooking/double-it');
    expect((await errorsFor()).join()).toMatch(/cooking: not a known topic/);
  });

  it('reports a missing file', async () => {
    await setup();
    await writeProblem('recursion/double-it', { 'solution.rkt': null });
    expect(await errorsFor()).toEqual(['recursion/double-it: missing solution.rkt']);
  });

  it('rejects bad front matter', async () => {
    await setup();
    await writeProblem('recursion/double-it', {
      'problem.md': '---\ntitle: Double\ndifficulty: impossible\nlanguage: bsl\norder: 1\n---\nx\n',
    });
    expect((await errorsFor()).join()).toMatch(/problem\.md: .*difficulty/s);
  });

  it('rejects a problem without hidden tests', async () => {
    await setup();
    await writeProblem('recursion/double-it', {
      'tests.yaml': GOOD_TESTS.replace('kind: hidden', 'kind: public'),
    });
    expect((await errorsFor()).join()).toMatch(/needs at least one hidden test/);
  });

  it('rejects duplicate test names', async () => {
    await setup();
    await writeProblem('recursion/double-it', {
      'tests.yaml': GOOD_TESTS.replace('name: b', 'name: a'),
    });
    expect((await errorsFor()).join()).toMatch(/test names must be unique/);
  });

  it('rejects a check that YAML cut short at an unquoted " #"', async () => {
    await setup();
    await writeProblem('recursion/double-it', {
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
    await writeProblem('recursion/double-it', { 'tests.yaml': 'tests: [unclosed' });
    expect((await errorsFor()).join()).toMatch(/tests\.yaml/);
  });

  it('rejects a slug used in two topics', async () => {
    await setup();
    await writeProblem('recursion/double-it');
    await writeProblem('lists/double-it');
    expect((await errorsFor()).join()).toMatch(/slug already used/);
  });

  it('rejects folder names that are not URL-safe', async () => {
    await setup();
    await writeProblem('recursion/Double_It');
    expect((await errorsFor()).join()).toMatch(/lower-case words/);
  });

  it('reports every error at once', async () => {
    await setup();
    await writeProblem('recursion/one', { 'starter.rkt': null });
    await writeProblem('recursion/two', { 'tests.yaml': 'tests: []' });
    expect(await errorsFor()).toHaveLength(2);
  });
});
