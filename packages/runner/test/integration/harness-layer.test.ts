/**
 * End-to-end tests through runInSandbox(): real container, real harness, real teaching
 * languages. Covers grading behaviour and every hostile-submission scenario.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { ProblemTest } from '@rp/shared';
import { SANDBOX_LABEL } from '../../src/container-spec.ts';
import { DEFAULT_LIMITS } from '../../src/limits.ts';
import { runInSandbox, type SandboxJob } from '../../src/sandbox.ts';
import { docker, IMAGE, requireImage } from './helpers.ts';

beforeAll(requireImage);

const run = (job: Partial<SandboxJob> & { code: string }, limits = DEFAULT_LIMITS) =>
  runInSandbox({ language: 'bsl', tests: [], ...job }, { docker, image: IMAGE, limits });

describe('grading', () => {
  it('runs hello world and shows the output', async () => {
    const r = await run({ code: '"Hello, world!"' });
    expect(r.status).toBe('ok');
    expect(r.output).toBe('"Hello, world!"\n');
  });

  it('reports each test, and hides expected/actual for hidden tests only', async () => {
    const tests: ProblemTest[] = [
      { name: 'doubles 2', kind: 'public', check: '(check-expect (double 2) 4)' },
      { name: 'doubles 0', kind: 'hidden', check: '(check-expect (double 0) 0)' },
      { name: 'secret', kind: 'hidden', check: '(check-expect (double 5) 11)' },
      { name: 'shown', kind: 'public', check: '(check-expect (double 1) 3)' },
    ];
    const r = await run({
      code: '(define (double n) (* 2 n))\n(check-expect (double 3) 6)\n(check-expect (double 3) 7)',
      tests,
    });
    expect(r.status).toBe('ok');
    expect(r.tests).toEqual([
      { name: 'Your test on line 2', kind: 'student', passed: true },
      { name: 'Your test on line 3', kind: 'student', passed: false, expected: '7', actual: '6' },
      { name: 'doubles 2', kind: 'public', passed: true },
      { name: 'doubles 0', kind: 'hidden', passed: true },
      { name: 'secret', kind: 'hidden', passed: false },
      { name: 'shown', kind: 'public', passed: false, expected: '3', actual: '2' },
    ]);
  });

  it('prints values the way DrRacket does at each language level', async () => {
    const code = '(define-struct pt (x y))\n(make-pt 1 0.5)\n(cons 1 (cons 2 empty))';
    const bsl = await run({ language: 'bsl', code });
    const bslPlus = await run({ language: 'bsl+', code });
    expect(bsl.output).toBe("(make-pt 1 0.5)\n(cons 1 (cons 2 '()))\n");
    expect(bslPlus.output).toBe('(make-pt 1 0.5)\n(list 1 2)\n');
  });

  it('supports lambda in isl+', async () => {
    const r = await run({ language: 'isl+', code: '(map (lambda (x) (* x x)) (list 1 2 3))' });
    expect(r.output).toBe('(list 1 4 9)\n');
  });

  it('reports syntax errors with a line number', async () => {
    const r = await run({ code: '(define x 1)\n(define (f) (f))\n(f)' });
    expect(r.status).toBe('compile_error');
    expect(r.error).toBe(
      'line 2: define: expected at least one variable after the function name, but found none',
    );
  });

  it('reports runtime errors', async () => {
    const r = await run({ code: '(/ 1 0)' });
    expect(r.status).toBe('runtime_error');
    expect(r.error).toContain('division by zero');
  });
});

describe('hostile submissions', () => {
  it('infinite loop: stopped with "Time limit exceeded"', async () => {
    const r = await run({ code: '(define (f x) (f x))\n(f 1)' });
    expect(r.status).toBe('timeout');
    expect(r.error).toBe('Time limit exceeded');
    expect(r.durationMs).toBeLessThan(DEFAULT_LIMITS.timeMs + 2_000);
  });

  it('infinite loop in a test: also stopped', async () => {
    const r = await run({
      code: '(define (f x) (f x))',
      tests: [{ name: 'loops', kind: 'hidden', check: '(check-expect (f 1) 1)' }],
    });
    expect(r.status).toBe('timeout');
  });

  it('memory bomb: stopped with "Memory limit exceeded"', async () => {
    const r = await run({
      language: 'isl',
      code: '(define (grow n) (cons n (grow (+ n 1))))\n(grow 0)',
    });
    expect(r.status).toBe('memory_limit');
  });

  it('memory bomb past the harness: the container is OOM-killed', async () => {
    // Raise the harness's own limit above the container's, so only the cgroup can stop it.
    const r = await run(
      { language: 'isl', code: '(define (grow n) (cons n (grow (+ n 1))))\n(grow 0)' },
      { ...DEFAULT_LIMITS, programMemoryMb: 4_000, containerMemoryMb: 256 },
    );
    expect(r.status).toBe('memory_limit');
  });

  it('fork bomb: starting processes is refused', async () => {
    const r = await run({
      code: '(require racket/system)\n(system ":(){ :|:& };:")',
    });
    expect(r.status).toBe('runtime_error');
    expect(r.error).toMatch(/access denied/);
  });

  it('network call: refused', async () => {
    const r = await run({ code: '(require racket/tcp)\n(tcp-connect "example.com" 80)' });
    expect(r.status).toBe('runtime_error');
    expect(r.error).toMatch(/network access denied/);
  });

  it('file write outside /tmp: refused', async () => {
    const r = await run({
      code:
        '(require racket/base)\n' + '(with-output-to-file "/etc/pwned" (lambda () (display "x")))',
    });
    expect(r.status).toBe('runtime_error');
    expect(r.error).toMatch(/access denied/);
  });

  it('reading the harness source: refused', async () => {
    const r = await run({
      code: '(require racket/file)\n(file->string "/opt/harness/runner.rkt")',
    });
    expect(r.status).toBe('runtime_error');
    expect(r.error).toMatch(/access denied/);
  });

  it('output flood: stopped, output truncated at the limit', async () => {
    // 15 times the output limit, but small enough (about 4 MB as a Racket string) that printing
    // it can never reach the memory limit first. With 10 million characters the printer's 40 MB
    // copy sometimes hit the memory limit before the output cap, depending on GC timing.
    const r = await run({ code: '(make-string 1000000 #\\a)' });
    expect(r.status).toBe('output_limit');
    expect(r.outputTruncated).toBe(true);
    expect(Buffer.byteLength(r.output)).toBeLessThanOrEqual(DEFAULT_LIMITS.outputBytes);
  });

  it('forged results printed by the program are ignored', async () => {
    const fake = JSON.stringify({ status: 'ok', output: '', outputTruncated: false, tests: [] });
    const r = await run({
      code: `(define (f x) 0)\n${JSON.stringify(fake)}`,
      tests: [{ name: 'real', kind: 'hidden', check: '(check-expect (f 1) 1)' }],
    });
    expect(r.tests).toEqual([{ name: 'real', kind: 'hidden', passed: false }]);
  });

  it('a harness that never answers is killed at the wall-clock limit', async () => {
    const r = await run({ code: '1' }, { ...DEFAULT_LIMITS, wallClockMs: 300 });
    expect(r.status).toBe('timeout');
  });
});

afterAll(async () => {
  // Every run must clean up after itself: no sandbox containers may be left behind.
  const leftovers = await docker.listContainers({
    all: true,
    filters: { label: [`${SANDBOX_LABEL}=1`] },
  });
  expect(leftovers).toHaveLength(0);
});
