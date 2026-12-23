/**
 * Every problem is graded by the real sandbox, exactly as a student's submission would be:
 * - the reference solution must pass every test (for Racket, its own check-expects too; for C
 *   and C++, it must also compile without a single warning),
 * - the starter code must run (no syntax errors) but fail at least one problem test,
 *   so a problem can't be "solved" by pressing Run.
 * C and C++ are graded the way their course grades them (with or without memory checks).
 */
import Docker from 'dockerode';
import { beforeAll, describe, expect, it } from 'vitest';
import { runInSandbox } from '@rp/runner';
import { buildProfile, languageFamily } from '@rp/shared';
import { loadProblems, type Problem } from '../../src/index.ts';

const docker = new Docker();
const IMAGE = process.env.SANDBOX_IMAGE ?? 'racket-practice-sandbox:dev';
const C_IMAGE = process.env.SANDBOX_C_IMAGE ?? 'racket-practice-sandbox-c:dev';
const problems = await loadProblems();

const grade = (problem: Problem, code: string) =>
  runInSandbox(
    {
      language: problem.language,
      code,
      tests: problem.tests,
      support: problem.supportCode,
      profile: buildProfile(problem.course),
    },
    { docker, image: IMAGE, cImage: C_IMAGE },
  );

beforeAll(async () => {
  const families = new Set(problems.map((p) => languageFamily(p.language)));
  if (families.has('racket')) await docker.getImage(IMAGE).inspect();
  if (families.has('c') || families.has('cpp')) await docker.getImage(C_IMAGE).inspect();
});

describe.each(problems.map((p) => [`${p.course}/${p.slug}`, p] as const))('%s', (_, problem) => {
  const racket = languageFamily(problem.language) === 'racket';

  it('reference solution passes every test', async () => {
    const result = await grade(problem, problem.solutionCode);
    expect(result.error).toBeUndefined();
    expect(result.status).toBe('ok');
    const failed = result.tests
      .filter((t) => !t.passed)
      .map((t) => `${t.kind}: ${t.name}${t.error ? ` (${t.error})` : ''}`);
    expect(failed).toEqual([]);
    expect(result.tests.filter((t) => t.kind !== 'student')).toHaveLength(problem.tests.length);
    if (racket) expect(result.tests.some((t) => t.kind === 'student')).toBe(true);
    else expect(result.output, 'compiler warnings').toBe('');
  });

  it('starter code runs but does not solve the problem', async () => {
    const result = await grade(problem, problem.starterCode);
    expect(result.status).toBe('ok');
    expect(result.tests.filter((t) => t.kind !== 'student').some((t) => !t.passed)).toBe(true);
  });
});
