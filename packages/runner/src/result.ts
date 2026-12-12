import { runResultSchema, type RunResult, type RunStatus } from '@rp/shared';

/**
 * Find the harness's result line in the container's stdout and validate it.
 *
 * The harness writes exactly one line: `<nonce><json>`. The nonce is random per run and is
 * sent only on stdin, so text that merely looks like a result (e.g. printed by a confused or
 * hostile program) is ignored. Returns null when no valid result line exists.
 */
export function parseHarnessOutput(stdout: string, nonce: string): RunResult | null {
  for (const line of stdout.split('\n')) {
    if (!line.startsWith(nonce)) continue;
    try {
      const parsed = runResultSchema.safeParse(JSON.parse(line.slice(nonce.length)));
      if (parsed.success) return parsed.data;
    } catch {
      // Not JSON: keep looking.
    }
  }
  return null;
}

/**
 * Remove expected/actual values (and error text, which can contain values) from hidden tests,
 * so the answer to a hidden test can't be read off the feedback. Applied before a result is
 * stored or returned anywhere.
 */
export function redactHidden(result: RunResult): RunResult {
  return {
    ...result,
    tests: result.tests.map((t) =>
      t.kind === 'hidden' ? { name: t.name, kind: t.kind, passed: t.passed } : t,
    ),
  };
}

/** A result for runs the harness never reported on (killed, crashed, or flooded output). */
export function failureResult(
  status: RunStatus,
  error: string,
  durationMs: number,
  output = '',
): RunResult {
  return { status, error, output, outputTruncated: false, tests: [], durationMs };
}
