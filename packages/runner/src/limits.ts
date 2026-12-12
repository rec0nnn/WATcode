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
