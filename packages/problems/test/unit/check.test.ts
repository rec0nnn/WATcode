import { describe, expect, it } from 'vitest';
import type { ProblemTest, RunResult, TestResult } from '@rp/shared';
import {
  blueprintFindings,
  checkProblem,
  gradedFindings,
  loadBlueprints,
  loadProblems,
  staticFindings,
  type Blueprint,
  type BlueprintRow,
  type Grader,
  type Problem,
} from '../../src/index.ts';

const test = (name: string, kind: 'public' | 'hidden'): ProblemTest => ({
  name,
  kind,
  check: '(check-expect 1 1)',
});

const problem = (over: Partial<Problem> = {}): Problem => ({
  slug: 'demo',
  course: 'cs135',
  topics: ['lists'],
  title: 'Demo',
  difficulty: 'easy',
  points: 10,
  language: 'bsl',
  order: 1,
  descriptionMd: 'Do it.',
  starterCode: 'STARTER',
  solutionCode: 'SOLUTION',
  supportCode: null,
  tests: [
    test('p1', 'public'),
    test('p2', 'public'),
    test('h1', 'hidden'),
    test('h2', 'hidden'),
    test('h3', 'hidden'),
    test('h4', 'hidden'),
  ],
  efficiency: false,
  wrongSolutions: [{ file: 'off-by-one.rkt', code: 'WRONG' }],
  ...over,
});

const result = (tests: TestResult[], over: Partial<RunResult> = {}): RunResult => ({
  status: 'ok',
  output: '',
  outputTruncated: false,
  tests,
  durationMs: 10,
  ...over,
});

/** Every test of `p` passes, except the named ones; plus one passing check-expect of its own. */
const outcome = (p: Problem, failing: string[] = [], over: Partial<RunResult> = {}) =>
  result(
    [
      ...p.tests.map((t) => ({ name: t.name, kind: t.kind, passed: !failing.includes(t.name) })),
      { name: 'own', kind: 'student' as const, passed: true },
    ],
    over,
  );

/** A grader that answers by the code it is given. */
const grader =
  (answers: Record<string, (p: Problem, fraction: number) => RunResult>): Grader =>
  (p, code, options) => {
    const answer = answers[code];
    if (!answer) throw new Error(`unexpected code ${code}`);
    return Promise.resolve(answer(p, options?.timeFraction ?? 1));
  };

const healthy = {
  SOLUTION: (p: Problem) => outcome(p),
  STARTER: (p: Problem) => outcome(p, ['p1']),
  WRONG: (p: Problem) => outcome(p, ['h2']),
};

describe('staticFindings', () => {
  it('accepts a complete problem', () => {
    expect(staticFindings(problem())).toEqual([]);
  });

  it('counts public and hidden tests', () => {
    const p = problem({ tests: [test('p1', 'public'), test('h1', 'hidden')] });
    expect(staticFindings(p)).toEqual([
      'has 1 public tests; needs at least 2',
      'has 1 hidden tests; needs at least 4',
    ]);
  });

  it('needs one wrong solution, or two for a hard problem', () => {
    expect(staticFindings(problem({ wrongSolutions: [] }))).toEqual([
      'has 0 files in wrong/; a easy problem needs at least 1',
    ]);
    expect(staticFindings(problem({ difficulty: 'hard', points: 50 }))).toEqual([
      'has 1 files in wrong/; a hard problem needs at least 2',
    ]);
  });

  it('needs a slow solution for an efficiency problem', () => {
    expect(staticFindings(problem({ efficiency: true }))).toHaveLength(1);
    const ok = problem({ efficiency: true, wrongSolutions: [{ file: 'slow.rkt', code: 'W' }] });
    expect(staticFindings(ok)).toEqual([]);
  });
});

describe('gradedFindings', () => {
  it('passes a healthy problem', async () => {
    expect(await checkProblem(problem(), grader(healthy))).toEqual([]);
  });

  it('reports a reference solution that fails a test', async () => {
    const found = await gradedFindings(
      problem(),
      grader({ ...healthy, SOLUTION: (p) => outcome(p, ['h3']) }),
    );
    expect(found).toEqual(['solution fails: h3']);
  });

  it('reports a Racket reference without check-expects of its own', async () => {
    const bare = (p: Problem) =>
      result(p.tests.map((t) => ({ name: t.name, kind: t.kind, passed: true })));
    expect(await gradedFindings(problem(), grader({ ...healthy, SOLUTION: bare }))).toEqual([
      'solution has no check-expects of its own',
    ]);
  });

  it('reports compiler warnings in a C reference', async () => {
    const p = problem({ course: 'cs136', language: 'c', topics: ['arrays'] });
    const found = await gradedFindings(
      p,
      grader({ ...healthy, SOLUTION: (q) => outcome(q, [], { output: 'warning: unused x\n' }) }),
    );
    expect(found).toEqual(['solution compiles with warnings: warning: unused x']);
  });

  it('reports a starter that already solves the problem, or does not run', async () => {
    expect(
      await gradedFindings(problem(), grader({ ...healthy, STARTER: (p) => outcome(p) })),
    ).toEqual(['starter passes every test']);
    expect(
      await gradedFindings(
        problem(),
        grader({ ...healthy, STARTER: (p) => outcome(p, [], { status: 'compile_error' }) }),
      ),
    ).toEqual(['starter: compile_error']);
  });

  it('needs a hidden test to catch each wrong solution', async () => {
    const passes = await gradedFindings(
      problem(),
      grader({ ...healthy, WRONG: (p) => outcome(p) }),
    );
    expect(passes).toEqual(['wrong/off-by-one.rkt: passes every test']);
    const publicOnly = await gradedFindings(
      problem(),
      grader({ ...healthy, WRONG: (p) => outcome(p, ['p2']) }),
    );
    expect(publicOnly).toEqual([
      'wrong/off-by-one.rkt: only public tests catch it; add a hidden test for this mistake',
    ]);
  });

  it('rejects a wrong solution that does not even run', async () => {
    const found = await gradedFindings(
      problem(),
      grader({ ...healthy, WRONG: (p) => outcome(p, [], { status: 'compile_error' }) }),
    );
    expect(found).toEqual(['wrong/off-by-one.rkt: compile_error (a wrong solution must run)']);
  });

  it('accepts a timeout only from the slow solution of an efficiency problem', async () => {
    const timeout = (p: Problem) => outcome(p, [], { status: 'timeout' as const });
    const slow = { file: 'slow.rkt', code: 'WRONG' };
    expect(
      await gradedFindings(
        problem({ efficiency: true, wrongSolutions: [slow] }),
        grader({ ...healthy, WRONG: timeout }),
      ),
    ).toEqual([]);
    expect(await gradedFindings(problem(), grader({ ...healthy, WRONG: timeout }))).toEqual([
      'wrong/off-by-one.rkt: timeout (a wrong solution must run)',
    ]);
  });

  it('needs the reference to an efficiency problem to pass in a third of the time', async () => {
    const p = problem({ efficiency: true, wrongSolutions: [{ file: 'slow.rkt', code: 'WRONG' }] });
    const tight = (q: Problem, fraction: number) =>
      fraction < 1 ? outcome(q, [], { status: 'timeout' }) : outcome(q);
    expect(await gradedFindings(p, grader({ ...healthy, SOLUTION: tight }))).toEqual([
      'solution needs more than a third of the time limit: timeout',
    ]);
  });
});

describe('blueprintFindings', () => {
  const row = (slug: string, over: Partial<BlueprintRow> = {}): BlueprintRow => ({
    slug,
    title: `Title ${slug}`,
    topics: ['lists'],
    difficulty: 'easy',
    points: 10,
    idea: 'A one-line idea for the problem.',
    plan: true,
    ...over,
  });

  it('reports wrong sizes, duplicates, bad topics and points', () => {
    const bp: Blueprint = {
      course: 'cs135',
      rows: [
        row('a'),
        row('a', { title: 'Title b' }),
        row('c', { topics: ['pointers'] }),
        row('d', { points: 25 }),
      ],
    };
    const found = blueprintFindings([bp], []);
    expect(found).toContain('cs135: 4 planned rows; expected 60');
    expect(found).toContain('cs135/a: slug also planned in cs135');
    expect(found).toContain('cs135/c: pointers is not a CS 135 topic');
    expect(found).toContain('cs135/d: 25 points is outside the easy band');
    expect(found).toContain('cs135: lists has 3 planned rows; target 5');
  });

  it('needs every existing problem to have a matching row', () => {
    const bp: Blueprint = {
      course: 'cs135',
      rows: [row('demo', { difficulty: 'medium', points: 25 })],
    };
    const found = blueprintFindings([bp], [problem(), problem({ slug: 'other' })]);
    expect(found).toContain('cs135/demo: topics or difficulty differ from its blueprint row');
    expect(found).toContain('cs135/other: exists but has no row in the blueprint');
  });

  it('counts only planned rows, and needs existing problems to be planned', () => {
    const bp: Blueprint = { course: 'cs135', rows: [row('demo', { plan: false }), row('spare')] };
    const found = blueprintFindings([bp], [problem()]);
    expect(found).toContain('cs135: 1 planned rows; expected 60');
    expect(found).toContain('cs135/demo: exists but its blueprint row is not planned');
  });
});

describe('the real blueprints', () => {
  it('match the targets and cover every existing problem', async () => {
    const blueprints = await loadBlueprints();
    expect(blueprints.map((b) => b.course)).toEqual(['cs135', 'cs136', 'cs246', 'cs240', 'cs341']);
    expect(blueprintFindings(blueprints, await loadProblems())).toEqual([]);
  });
});
