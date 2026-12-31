import { z } from 'zod';
import { LANGUAGE_LEVELS } from './languages.ts';

/** Hard cap on submitted source size; anything larger is rejected before it reaches the queue. */
export const MAX_CODE_BYTES = 64 * 1024;

const code = z.string().max(MAX_CODE_BYTES);

/**
 * POST /api/runs. Either a problem (graded against its tests, in the problem's language) or a
 * playground run in a chosen language. Unknown fields are rejected rather than ignored.
 */
export const runRequestSchema = z.union([
  z.strictObject({ problemSlug: z.string().regex(/^[a-z0-9-]{1,100}$/), code }),
  z.strictObject({ language: z.enum(LANGUAGE_LEVELS), code }),
]);
export type RunRequest = z.infer<typeof runRequestSchema>;

/**
 * Final outcome of one sandbox run.
 * - ok:             the program ran to completion (individual tests may still have failed)
 * - compile_error:  syntax / language-level error before anything ran
 * - runtime_error:  the program raised an error while running
 * - timeout / memory_limit / output_limit: a sandbox limit was hit and the run was stopped
 * - internal_error: something went wrong on our side, not in the student's code
 */
export const RUN_STATUSES = [
  'ok',
  'compile_error',
  'runtime_error',
  'timeout',
  'memory_limit',
  'output_limit',
  'internal_error',
] as const;
export type RunStatus = (typeof RUN_STATUSES)[number];

export const testResultSchema = z.object({
  name: z.string(),
  /** hidden/public tests come from the problem; student tests are the user's own check-expects. */
  kind: z.enum(['public', 'hidden', 'student']),
  passed: z.boolean(),
  /** Omitted for hidden tests so they can't be reverse-engineered from the feedback. */
  expected: z.string().optional(),
  actual: z.string().optional(),
  error: z.string().optional(),
});
export type TestResult = z.infer<typeof testResultSchema>;

export const runResultSchema = z.object({
  status: z.enum(RUN_STATUSES),
  /** What the program printed / the values of its top-level expressions. */
  output: z.string(),
  outputTruncated: z.boolean(),
  error: z.string().optional(),
  tests: z.array(testResultSchema),
  durationMs: z.number().int().nonnegative(),
});
export type RunResult = z.infer<typeof runResultSchema>;

/** A human-readable label for each status, shared by the UI and the API docs. */
export const STATUS_LABELS: Record<RunStatus, string> = {
  ok: 'Ran successfully',
  compile_error: 'Syntax error',
  runtime_error: 'Runtime error',
  timeout: 'Time limit exceeded',
  memory_limit: 'Memory limit exceeded',
  output_limit: 'Output limit exceeded',
  internal_error: 'Internal error',
};

/**
 * A problem is solved when the program ran and every problem test passed. The student's own
 * check-expects don't count either way: they test the student's understanding, not the problem.
 */
export function isSolved(result: RunResult): boolean {
  const problemTests = result.tests.filter((t) => t.kind !== 'student');
  return result.status === 'ok' && problemTests.length > 0 && problemTests.every((t) => t.passed);
}

/** A Racket problem test: a single check form such as check-expect. */
export const problemTestSchema = z.object({
  name: z.string().min(1),
  /** public tests show expected/actual on failure; hidden tests only show pass/fail. */
  kind: z.enum(['public', 'hidden']),
  check: z.string().min(1),
});
export type CheckTest = z.infer<typeof problemTestSchema>;

/**
 * A C or C++ problem test: statements to run (with the problem's support.h and the student's
 * file in scope) and the stdout they must print. Trailing whitespace is ignored when comparing.
 * The supervisor compares in its own memory: `expected` never reaches the student's process.
 */
export const outputTestSchema = z.object({
  name: z.string().min(1),
  kind: z.enum(['public', 'hidden']),
  call: z.string().min(1),
  expected: z.string(),
  /** What the program reads on stdin, for problems about input. */
  stdin: z.string().optional(),
});
export type OutputTest = z.infer<typeof outputTestSchema>;

export type ProblemTest = CheckTest | OutputTest;

export const isOutputTest = (test: ProblemTest): test is OutputTest => 'call' in test;

/** Where a run is in its lifecycle, as seen by API clients. */
export const RUN_STATES = ['queued', 'running', 'done', 'failed'] as const;
export type RunState = (typeof RUN_STATES)[number];

/** What POST /api/runs returns: the id to poll. */
export interface RunAccepted {
  id: string;
  /** Present only on a guest run: how many more this address may start for now. */
  guestRunsLeft?: number;
}

/** What GET /api/runs/:id returns. `result` is present once state is "done". */
export interface RunView {
  id: string;
  state: RunState;
  result?: RunResult;
  /** Present only on the run that first solved its problem: the points it earned. */
  pointsEarned?: number;
}
