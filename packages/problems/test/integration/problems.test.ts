/**
 * Every problem is graded by the real sandbox, exactly as a student's submission would be:
 * - the reference solution must pass every test (its own check-expects and the problem's),
 * - the starter code must run (no syntax errors) but fail at least one problem test,
 *   so a problem can't be "solved" by pressing Run.
 */
import Docker from 'dockerode';
import { beforeAll, describe, expect, it } from 'vitest';
import { runInSandbox } from '@rp/runner';
import { loadProblems } from '../../src/index.ts';

const docker = new Docker();
const IMAGE = process.env.SANDBOX_IMAGE ?? 'racket-practice-sandbox:dev';
const problems = await loadProblems();

beforeAll(async () => {
  await docker.getImage(IMAGE).inspect();
});

describe.each(problems.map((p) => [`${p.course}/${p.slug}`, p] as const))('%s', (_, problem) => {
  it('reference solution passes every test', async () => {
    const result = await runInSandbox(
      { language: problem.language, code: problem.solutionCode, tests: problem.tests },
      { docker, image: IMAGE },
    );
    expect(result.error).toBeUndefined();
    expect(result.status).toBe('ok');
    const failed = result.tests.filter((t) => !t.passed).map((t) => `${t.kind}: ${t.name}`);
    expect(failed).toEqual([]);
    expect(result.tests.filter((t) => t.kind !== 'student')).toHaveLength(problem.tests.length);
    expect(result.tests.some((t) => t.kind === 'student')).toBe(true);
  });

  it('starter code runs but does not solve the problem', async () => {
    const result = await runInSandbox(
      { language: problem.language, code: problem.starterCode, tests: problem.tests },
      { docker, image: IMAGE },
    );
    expect(result.status).toBe('ok');
    expect(result.tests.filter((t) => t.kind !== 'student').some((t) => !t.passed)).toBe(true);
  });
});
