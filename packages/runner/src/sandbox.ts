import { randomUUID } from 'node:crypto';
import { Writable } from 'node:stream';
import type Docker from 'dockerode';
import type { LanguageLevel, ProblemTest, RunResult } from '@rp/shared';
import { buildContainerSpec, SANDBOX_LABEL } from './container-spec.ts';
import { createDemuxer } from './demux.ts';
import { DEFAULT_LIMITS, type SandboxLimits } from './limits.ts';
import { failureResult, parseHarnessOutput, redactHidden } from './result.ts';

export interface SandboxJob {
  language: LanguageLevel;
  code: string;
  tests: ProblemTest[];
}

export interface SandboxOptions {
  docker: Docker;
  image: string;
  limits?: SandboxLimits;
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
 * Run one submission in a fresh, locked-down container and return its result.
 *
 * Lifecycle: create -> attach -> start -> write job to stdin -> wait (with a hard wall-clock
 * timer) -> inspect -> remove. The container is always removed, whatever happens.
 */
export async function runInSandbox(job: SandboxJob, opts: SandboxOptions): Promise<RunResult> {
  const limits = opts.limits ?? DEFAULT_LIMITS;
  const nonce = randomUUID();
  const started = Date.now();
  const elapsed = () => Date.now() - started;

  const container = await opts.docker.createContainer(buildContainerSpec(opts.image, limits));
  try {
    // An object rather than a `let`: it is set from callbacks, which TypeScript's narrowing can't see.
    const run: { killedFor: 'timeout' | 'output' | null } = { killedFor: null };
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

    // Attach before starting so no output is missed. `hijack` gives a two-way stream for stdin.
    const stream = await container.attach({
      stream: true,
      hijack: true,
      stdin: true,
      stdout: true,
      stderr: true,
    });
    stream.on('data', createDemuxer(stdout, stderr));
    const streamEnded = new Promise<void>((resolve) => {
      stream.on('end', resolve);
      stream.on('close', resolve);
      stream.on('error', () => {
        resolve();
      });
    });

    await container.start();
    const timer = setTimeout(() => {
      kill('timeout');
    }, limits.wallClockMs);

    const request = {
      nonce,
      language: job.language,
      code: job.code,
      tests: job.tests,
      limits: {
        timeMs: limits.timeMs,
        memoryMb: limits.programMemoryMb,
        outputBytes: limits.outputBytes,
      },
    };
    stream.end(JSON.stringify(request));

    try {
      await container.wait();
      // Give the stream a moment to flush the last bytes after the process exits.
      await Promise.race([streamEnded, new Promise((r) => setTimeout(r, 1_000))]);
    } finally {
      clearTimeout(timer);
    }

    const state = (await container.inspect()).State;

    if (run.killedFor === 'timeout') {
      return failureResult('timeout', 'Time limit exceeded', elapsed());
    }
    if (state.OOMKilled) {
      return failureResult('memory_limit', 'Memory limit exceeded', elapsed());
    }
    if (run.killedFor === 'output') {
      return failureResult('output_limit', 'Output limit exceeded', elapsed());
    }

    const result = parseHarnessOutput(stdout.text(), nonce);
    if (!result) {
      return failureResult(
        'internal_error',
        `The grader exited without a result (exit code ${state.ExitCode}).`,
        elapsed(),
      );
    }
    return redactHidden(result);
  } finally {
    await container.remove({ force: true }).catch(() => {
      /* removed already, or the daemon is gone; the startup sweep will catch it */
    });
  }
}

/**
 * Remove sandbox containers left behind by a worker that crashed mid-run. Called on startup.
 * Returns how many were removed.
 */
export async function removeOrphanSandboxes(docker: Docker): Promise<number> {
  const orphans = await docker.listContainers({
    all: true,
    filters: { label: [`${SANDBOX_LABEL}=1`] },
  });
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
