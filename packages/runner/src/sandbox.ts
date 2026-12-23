import { randomUUID } from 'node:crypto';
import { Writable } from 'node:stream';
import type Docker from 'dockerode';
import type { ContainerCreateOptions } from 'dockerode';
import {
  isOutputTest,
  languageFamily,
  type BuildProfile,
  type LanguageLevel,
  type ProblemTest,
  type RunResult,
} from '@rp/shared';
import { buildCContainerSpec, buildContainerSpec, SANDBOX_LABEL } from './container-spec.ts';
import { createDemuxer } from './demux.ts';
import {
  C_LIMITS,
  DEFAULT_LIMITS,
  MAX_WALL_CLOCK_MS,
  type CSandboxLimits,
  type SandboxLimits,
} from './limits.ts';
import { failureResult, parseHarnessOutput, redactHidden } from './result.ts';
import { writeStdin } from './stdin.ts';

export interface SandboxJob {
  language: LanguageLevel;
  code: string;
  tests: ProblemTest[];
  /** C and C++: the problem's support.h, if it has one. */
  support?: string | null;
  /** C and C++: sanitizers ("checked") or plain -O2 ("fast"). Ignored for Racket. */
  profile?: BuildProfile;
}

export interface SandboxOptions {
  docker: Docker;
  /** The Racket image (sandbox/). */
  image: string;
  /** The C and C++ image (sandbox-c/). Required to run C or C++. */
  cImage?: string;
  limits?: SandboxLimits;
  cLimits?: CSandboxLimits;
}

/** What happened to a container, before any interpretation of its output. */
export interface ContainerOutcome {
  stdout: string;
  stderr: string;
  exitCode: number;
  /** The kernel's OOM killer stopped it for exceeding the cgroup memory limit. */
  oomKilled: boolean;
  /** We killed it: it ran past the wall-clock limit, or printed more than streamBytes. */
  killedFor: 'timeout' | 'output' | null;
  durationMs: number;
}

/**
 * Collects a stream into memory up to `limit` bytes. Past that it stops storing data and calls
 * `onOverflow` once, so a program that prints forever can't exhaust the worker's memory.
 */
class CappedCollector extends Writable {
  private chunks: Buffer[] = [];
  private size = 0;
  overflowed = false;
  private readonly limit: number;
  private readonly onOverflow: () => void;

  constructor(limit: number, onOverflow: () => void) {
    super();
    this.limit = limit;
    this.onOverflow = onOverflow;
  }

  override _write(chunk: Buffer, _enc: BufferEncoding, done: () => void): void {
    if (!this.overflowed) {
      const room = this.limit - this.size;
      this.chunks.push(chunk.subarray(0, room));
      this.size += Math.min(chunk.length, room);
      if (chunk.length > room) {
        this.overflowed = true;
        this.onOverflow();
      }
    }
    done();
  }

  text(): string {
    return Buffer.concat(this.chunks).toString('utf8');
  }
}

/**
 * Create a container from `spec`, send `input` as JSON on its stdin, and wait for it to
 * finish, enforcing the wall-clock and output limits from the worker's side. The container is
 * always removed.
 *
 * Lifecycle: create -> attach -> start -> write stdin -> wait (hard timer) -> inspect -> remove.
 *
 * This is deliberately generic: the security tests call it with the real container spec but a
 * shell command in place of the harness, to prove each OS-level control works on its own.
 */
export async function runContainer(
  docker: Docker,
  spec: ContainerCreateOptions,
  input: Record<string, unknown>,
  limits: SandboxLimits,
): Promise<ContainerOutcome> {
  const started = Date.now();
  const container = await docker.createContainer(spec);
  try {
    // An object rather than a `let`: it is set from callbacks, which TypeScript's narrowing
    // can't follow.
    const run: { killedFor: ContainerOutcome['killedFor'] } = { killedFor: null };
    const kill = (reason: 'timeout' | 'output') => {
      run.killedFor ??= reason;
      container.kill().catch(() => {
        /* already stopped */
      });
    };

    const stdout = new CappedCollector(limits.streamBytes, () => {
      kill('output');
    });
    const stderr = new CappedCollector(limits.streamBytes, () => {
      kill('output');
    });

    // Output and input use separate connections. `output` only reads and stays open until the
    // container exits. Input is written by writeStdin() on its own connection, which is then
    // closed to signal end-of-file. (One two-way connection would need a half-close for that,
    // and on some transports, e.g. Docker Desktop's Windows named pipe, a half-close tears down
    // the read side too, losing everything printed after stdin closed.)
    // Attaching before start means no output is missed.
    const output = await container.attach({ stream: true, stdout: true, stderr: true });
    output.on('data', createDemuxer(stdout, stderr));
    const outputEnded = new Promise<void>((resolve) => {
      output.on('end', resolve);
      output.on('close', resolve);
      output.on('error', () => {
        resolve();
      });
    });

    await container.start();
    const timer = setTimeout(() => {
      kill('timeout');
    }, limits.wallClockMs);

    await writeStdin(docker, container.id, JSON.stringify(input));

    try {
      await container.wait();
      // Give the stream a moment to deliver its last bytes after the process exits.
      await Promise.race([outputEnded, new Promise((r) => setTimeout(r, 1_000))]);
    } finally {
      clearTimeout(timer);
    }

    const state = (await container.inspect()).State;
    return {
      stdout: stdout.text(),
      stderr: stderr.text(),
      exitCode: state.ExitCode,
      oomKilled: state.OOMKilled,
      killedFor: run.killedFor,
      durationMs: Date.now() - started,
    };
  } finally {
    await container.remove({ force: true }).catch(() => {
      /* removed already, or the daemon is gone; the startup sweep will catch it */
    });
  }
}

/**
 * Run one submission in a fresh, locked-down container: the Racket harness for the teaching
 * languages, the C/C++ supervisor for C and C++. The image, container spec and limits all follow
 * from the language.
 */
export async function runInSandbox(job: SandboxJob, opts: SandboxOptions): Promise<RunResult> {
  const nonce = randomUUID();
  const family = languageFamily(job.language);
  const checks = job.tests.filter((t) => !isOutputTest(t));
  const outputs = job.tests.filter(isOutputTest);
  if ((family === 'racket' ? outputs : checks).length > 0) {
    // The loader keeps tests and languages matched, so this means something upstream broke.
    return failureResult('internal_error', 'The problem’s tests do not match its language.', 0);
  }

  let limits: SandboxLimits;
  let spec: ContainerCreateOptions;
  let request: Record<string, unknown>;
  if (family === 'racket') {
    limits = opts.limits ?? DEFAULT_LIMITS;
    spec = buildContainerSpec(opts.image, limits);
    request = {
      nonce,
      language: job.language,
      code: job.code,
      tests: checks,
      limits: {
        timeMs: limits.timeMs,
        memoryMb: limits.programMemoryMb,
        outputBytes: limits.outputBytes,
      },
    };
  } else {
    if (!opts.cImage) {
      return failureResult('internal_error', 'C and C++ are not set up on this server.', 0);
    }
    const cLimits = opts.cLimits ?? C_LIMITS;
    limits = cLimits;
    spec = buildCContainerSpec(opts.cImage, cLimits);
    request = {
      nonce,
      language: job.language,
      profile: job.profile ?? 'checked',
      code: job.code,
      support: job.support ?? null,
      tests: outputs,
      limits: {
        timeMs: cLimits.timeMs,
        memoryMb: cLimits.programMemoryMb,
        outputBytes: cLimits.outputBytes,
        compileMs: cLimits.compileMs,
        // The supervisor reports before the worker's own wall-clock limit kills it.
        totalMs: cLimits.wallClockMs - 10_000,
      },
    };
  }

  const outcome = await runContainer(opts.docker, spec, request, limits);

  // Limits enforced outside the harness take priority: if we killed the container, whatever
  // it printed is incomplete.
  if (outcome.killedFor === 'timeout') {
    return failureResult('timeout', 'Time limit exceeded', outcome.durationMs);
  }
  if (outcome.oomKilled) {
    return failureResult('memory_limit', 'Memory limit exceeded', outcome.durationMs);
  }
  if (outcome.killedFor === 'output') {
    return failureResult('output_limit', 'Output limit exceeded', outcome.durationMs);
  }

  const result = parseHarnessOutput(outcome.stdout, nonce);
  if (!result) {
    return failureResult(
      'internal_error',
      `The grader exited without a result (exit code ${outcome.exitCode}).`,
      outcome.durationMs,
    );
  }
  return redactHidden(result);
}

/**
 * How old a sandbox container must be before the sweep treats it as abandoned. A live run is
 * killed at its wall-clock limit, so anything much older than the longest one (C and C++) has no
 * worker looking after it.
 */
export function orphanAgeMs(wallClockMs: number = MAX_WALL_CLOCK_MS): number {
  return wallClockMs + 30_000;
}

/**
 * Remove sandbox containers left behind by a worker that crashed mid-run (or by a Docker call
 * that hung). Workers call this on startup and then every minute. Returns how many it removed.
 *
 * Only containers older than `olderThanMs` are touched. Several worker replicas share one
 * Docker host, so "every sandbox container" would include runs other workers are in the middle
 * of; age is the one signal that is safe without knowing who owns what.
 */
export async function removeOrphanSandboxes(
  docker: Pick<Docker, 'listContainers' | 'getContainer'>,
  olderThanMs: number = orphanAgeMs(),
  now: number = Date.now(),
): Promise<number> {
  const containers = await docker.listContainers({
    all: true,
    filters: { label: [`${SANDBOX_LABEL}=1`] },
  });
  // Docker reports `Created` in whole seconds since the epoch.
  const orphans = containers.filter((c) => now - c.Created * 1000 > olderThanMs);
  await Promise.all(
    orphans.map((c) =>
      docker
        .getContainer(c.Id)
        .remove({ force: true })
        .catch(() => undefined),
    ),
  );
  return orphans.length;
}
