import Docker from 'dockerode';
import { buildContainerSpec } from '../../src/container-spec.ts';
import { DEFAULT_LIMITS, type SandboxLimits } from '../../src/limits.ts';
import { runContainer, type ContainerOutcome } from '../../src/sandbox.ts';

export const docker = new Docker();
export const IMAGE = process.env.SANDBOX_IMAGE ?? 'racket-practice-sandbox:dev';

/** Fail fast with a helpful message if the sandbox image hasn't been built. */
export async function requireImage(): Promise<void> {
  try {
    await docker.getImage(IMAGE).inspect();
  } catch {
    throw new Error(
      `Sandbox image "${IMAGE}" not found. Build it first: docker build -t ${IMAGE} sandbox`,
    );
  }
}

/**
 * Run a shell script inside a container that has exactly the production security settings,
 * with only the entrypoint swapped. Used to test the OS-level controls without Racket.
 */
export function runShell(
  script: string,
  limits: Partial<SandboxLimits> = {},
): Promise<ContainerOutcome> {
  const merged = { ...DEFAULT_LIMITS, ...limits };
  const spec = { ...buildContainerSpec(IMAGE, merged), Entrypoint: ['sh', '-c'], Cmd: [script] };
  // The shell ignores stdin, but runContainer needs a non-empty payload to send.
  return runContainer(docker, spec, { unused: true }, merged);
}
