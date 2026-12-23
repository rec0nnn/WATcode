/**
 * The checks every problem must pass before it joins the bank ("Keeping 750 problems honest" in
 * docs/watcode-prompt.md). The static rules are pure; the graded ones take a grader, so tests can
 * pass a fake one and problems:check passes the real sandbox.
 */
import { languageFamily, type RunResult } from '@rp/shared';
import type { Problem } from './load.ts';

export const MIN_PUBLIC_TESTS = 2;
export const MIN_HIDDEN_TESTS = 4;

/** Wrong solutions needed: one, or two for a hard problem. */
export const minWrongSolutions = (problem: Pick<Problem, 'difficulty'>) =>
  problem.difficulty === 'hard' ? 2 : 1;

/**
 * Grade `code` as a submission to `problem`. `timeFraction` scales the time limit, for checking
 * that a reference solution to an efficiency problem has room to spare.
 */
export type Grader = (
  problem: Problem,
  code: string,
  options?: { timeFraction?: number },
) => Promise<RunResult>;

/** Checks that need no sandbox: test counts and the wrong/ folder. */
export function staticFindings(problem: Problem): string[] {
  const findings: string[] = [];
  const count = (kind: 'public' | 'hidden') => problem.tests.filter((t) => t.kind === kind).length;
  const pub = count('public');
  const hidden = count('hidden');
  if (pub < MIN_PUBLIC_TESTS) {
    findings.push(`has ${String(pub)} public tests; needs at least ${String(MIN_PUBLIC_TESTS)}`);
  }
  if (hidden < MIN_HIDDEN_TESTS) {
    findings.push(`has ${String(hidden)} hidden tests; needs at least ${String(MIN_HIDDEN_TESTS)}`);
  }
  const need = minWrongSolutions(problem);
  if (problem.wrongSolutions.length < need) {
    findings.push(
      `has ${String(problem.wrongSolutions.length)} files in wrong/; a ${problem.difficulty} problem needs at least ${String(need)}`,
    );
  }
  if (problem.efficiency && !problem.wrongSolutions.some((w) => w.file.startsWith('slow'))) {
    findings.push('is an efficiency problem, so wrong/ needs a correct but slow slow*.* solution');
  }
  return findings;
}

const problemTests = (result: RunResult) => result.tests.filter((t) => t.kind !== 'student');

const describeFailures = (result: RunResult) =>
  problemTests(result)
    .filter((t) => !t.passed)
    .map((t) => `${t.name}${t.error ? ` (${t.error})` : ''}`)
    .join('; ');

/** Checks that grade code in the sandbox: reference, starter, wrong solutions, efficiency. */
export async function gradedFindings(problem: Problem, grade: Grader): Promise<string[]> {
  const findings: string[] = [];
  const racket = languageFamily(problem.language) === 'racket';

  // 1. The reference passes every test (Racket: its own check-expects too; C/C++: no warnings).
  const reference = await grade(problem, problem.solutionCode);
  if (reference.status !== 'ok') {
    findings.push(
      `solution: ${reference.status}${reference.error ? `: ${firstLine(reference.error)}` : ''}`,
    );
  } else {
    const failed = describeFailures(reference);
    if (failed) findings.push(`solution fails: ${failed}`);
    if (problemTests(reference).length !== problem.tests.length) {
      findings.push(
        `solution ran ${String(problemTests(reference).length)} of ${String(problem.tests.length)} tests`,
      );
    }
    const own = reference.tests.filter((t) => t.kind === 'student');
    if (racket && own.length === 0) findings.push('solution has no check-expects of its own');
    if (own.some((t) => !t.passed)) findings.push('solution fails one of its own check-expects');
    if (!racket && reference.output !== '') {
      findings.push(`solution compiles with warnings: ${firstLine(reference.output)}`);
    }
  }

  // 2. The starter runs, and doesn't already solve the problem.
  const starter = await grade(problem, problem.starterCode);
  if (starter.status !== 'ok') {
    findings.push(
      `starter: ${starter.status}${starter.error ? `: ${firstLine(starter.error)}` : ''}`,
    );
  } else if (problemTests(starter).every((t) => t.passed)) {
    findings.push('starter passes every test');
  }

  // 3. A hidden test catches each wrong solution. It must run: a typo isn't a believable mistake.
  for (const wrong of problem.wrongSolutions) {
    const result = await grade(problem, wrong.code);
    const timedOut = result.status === 'timeout';
    if (timedOut && problem.efficiency) continue;
    if (result.status !== 'ok') {
      findings.push(`wrong/${wrong.file}: ${result.status} (a wrong solution must run)`);
      continue;
    }
    const tests = problemTests(result);
    const slowTest = tests.some((t) => !t.passed && /time limit/i.test(t.error ?? ''));
    if (problem.efficiency && slowTest) continue;
    if (!tests.some((t) => t.kind === 'hidden' && !t.passed)) {
      findings.push(
        tests.some((t) => !t.passed)
          ? `wrong/${wrong.file}: only public tests catch it; add a hidden test for this mistake`
          : `wrong/${wrong.file}: passes every test`,
      );
    }
  }

  // 4. Efficiency: the reference still passes with a third of the time limit.
  if (problem.efficiency && reference.status === 'ok') {
    const fast = await grade(problem, problem.solutionCode, { timeFraction: 1 / 3 });
    const failed = fast.status === 'ok' ? describeFailures(fast) : fast.status;
    if (failed) findings.push(`solution needs more than a third of the time limit: ${failed}`);
  }

  return findings;
}

/** Every check for one problem. */
export async function checkProblem(problem: Problem, grade: Grader): Promise<string[]> {
  return [...staticFindings(problem), ...(await gradedFindings(problem, grade))];
}

function firstLine(text: string): string {
  const line = text.trim().split('\n')[0] ?? '';
  return line.length > 160 ? `${line.slice(0, 157)}...` : line;
}
