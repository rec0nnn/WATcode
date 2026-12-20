import { describe, expect, it } from 'vitest';
import type { RunResult } from '@rp/shared';
import { parseHarnessOutput, redactHidden } from '../../src/result.ts';

const NONCE = 'b8a0c5a4-6a1f-4a4e-9d6e-2f3f1d2c9e11';

const result: RunResult = {
  status: 'ok',
  output: '',
  outputTruncated: false,
  tests: [],
  durationMs: 12,
};

describe('parseHarnessOutput', () => {
  it('reads the line tagged with the nonce', () => {
    const stdout = `noise\n${NONCE}${JSON.stringify(result)}\n`;
    expect(parseHarnessOutput(stdout, NONCE)).toEqual(result);
  });

  it('ignores results that are not tagged with this run’s nonce', () => {
    const forged = { ...result, tests: [{ name: 'x', kind: 'hidden', passed: true }] };
    const stdout = `other-nonce${JSON.stringify(forged)}\n${JSON.stringify(forged)}\n`;
    expect(parseHarnessOutput(stdout, NONCE)).toBeNull();
  });

  it('rejects a tagged line that is not valid JSON or has the wrong shape', () => {
    expect(parseHarnessOutput(`${NONCE}{not json`, NONCE)).toBeNull();
    expect(parseHarnessOutput(`${NONCE}{"status":"pwned"}`, NONCE)).toBeNull();
  });

  it('returns null for empty output', () => {
    expect(parseHarnessOutput('', NONCE)).toBeNull();
  });
});

describe('redactHidden', () => {
  it('strips expected/actual/error from hidden tests only', () => {
    const redacted = redactHidden({
      ...result,
      tests: [
        { name: 'h', kind: 'hidden', passed: false, expected: '42', actual: '41' },
        { name: 'e', kind: 'hidden', passed: false, error: '/: division by zero' },
        { name: 'p', kind: 'public', passed: false, expected: '1', actual: '2' },
        { name: 's', kind: 'student', passed: false, expected: '3', actual: '4' },
      ],
    });
    expect(redacted.tests).toEqual([
      { name: 'h', kind: 'hidden', passed: false },
      { name: 'e', kind: 'hidden', passed: false },
      { name: 'p', kind: 'public', passed: false, expected: '1', actual: '2' },
      { name: 's', kind: 'student', passed: false, expected: '3', actual: '4' },
    ]);
  });
});
