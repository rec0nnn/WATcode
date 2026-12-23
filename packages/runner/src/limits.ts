/**
 * Resource limits for one sandboxed run. These values are the single source of truth: the
 * container flags and the in-harness limits are both derived from them.
 */
export interface SandboxLimits {
  /** Time the student's program (and its tests) may run, enforced inside the harness. */
  timeMs: number;
  /**
   * Hard wall-clock cap for the whole container (Racket startup + run + reporting). If the
   * harness itself is stuck, the worker kills the container when this expires.
   */
  wallClockMs: number;
  /** Memory the student's program may allocate inside the harness's sandbox. */
  programMemoryMb: number;
  /** cgroup memory cap for the whole container. Swap is disabled. */
  containerMemoryMb: number;
  /** CPU share, e.g. 1 = one full core. */
  cpus: number;
  /** Maximum number of processes/threads in the container (stops fork bombs). */
  pidsLimit: number;
  /** Size of the only writable mount, /tmp. */
  tmpfsMb: number;
  /** Bytes of program output kept by the harness. */
  outputBytes: number;
  /** Bytes the worker will read from the container's stdout/stderr before killing it. */
  streamBytes: number;
}

export const DEFAULT_LIMITS: SandboxLimits = {
  timeMs: 5_000,
  wallClockMs: 15_000,
  programMemoryMb: 128,
  containerMemoryMb: 384,
  cpus: 1,
  pidsLimit: 64,
  tmpfsMb: 16,
  outputBytes: 64 * 1024,
  // Room for the result JSON (which includes up to outputBytes of output) plus overhead.
  streamBytes: 256 * 1024,
};

/**
 * Limits for a C or C++ run. Measured, not guessed: a typical C++20 compile with the sanitizers
 * peaks at about 150 MB and 1 s (0.65 s with the precompiled headers), a C compile at 25 MB and
 * 0.05 s. The compiler and the student's program are limited separately: the container's cap
 * leaves room for the compiler, and each test process gets `programMemoryMb` on its own.
 */
export interface CSandboxLimits extends SandboxLimits {
  /** Each compile (the student's file, then each test driver). Stops template bombs. */
  compileMs: number;
  /** Size of /build, the one tmpfs where compiled programs may run. */
  buildTmpfsMb: number;
}

export const C_LIMITS: CSandboxLimits = {
  // Per test process (CPU time, with a little wall-clock slack on top).
  timeMs: 2_000,
  // Three compiles plus every test; the supervisor stops itself 10 s before this.
  wallClockMs: 60_000,
  // Per test process: AddressSanitizer's hard RSS limit, or RLIMIT_AS without sanitizers.
  programMemoryMb: 256,
  // The compiler (up to ~250 MB on large templates), one program, and the tmpfs contents.
  containerMemoryMb: 1024,
  cpus: 1,
  // gcc starts four processes (driver, cc1, as, collect2/ld): well under the cap.
  pidsLimit: 64,
  tmpfsMb: 16,
  outputBytes: 64 * 1024,
  streamBytes: 256 * 1024,
  compileMs: 10_000,
  buildTmpfsMb: 64,
};

/** The longest any sandbox container may live, whatever its language. */
export const MAX_WALL_CLOCK_MS = Math.max(DEFAULT_LIMITS.wallClockMs, C_LIMITS.wallClockMs);
