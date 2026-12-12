import type { ContainerCreateOptions } from 'dockerode';
import type { SandboxLimits } from './limits.ts';

/** Label put on every sandbox container, so leftovers can be found and removed. */
export const SANDBOX_LABEL = 'racket-practice.sandbox';

/** The uid:gid of the unprivileged user created in sandbox/Dockerfile. */
export const SANDBOX_USER = '10001:10001';

const MB = 1024 * 1024;

/**
 * The full Docker configuration for one sandbox container.
 *
 * Every line here is a security control, and test/container-spec.test.ts asserts each one, so
 * removing one by accident fails CI. Equivalent `docker run` flags are noted beside each.
 */
export function buildContainerSpec(image: string, limits: SandboxLimits): ContainerCreateOptions {
  return {
    Image: image,
    User: SANDBOX_USER, //                                --user 10001:10001 (never root)
    Labels: { [SANDBOX_LABEL]: '1' },
    // Code and tests are sent on stdin, then stdin is closed. Nothing is mounted.
    AttachStdin: true,
    OpenStdin: true,
    StdinOnce: true,
    AttachStdout: true,
    AttachStderr: true,
    Tty: false,
    NetworkDisabled: true,
    Env: [],
    HostConfig: {
      NetworkMode: 'none', //                             --network none
      ReadonlyRootfs: true, //                            --read-only
      Tmpfs: { '/tmp': `rw,noexec,nosuid,nodev,size=${limits.tmpfsMb}m` }, // --tmpfs /tmp:...
      CapDrop: ['ALL'], //                                --cap-drop ALL
      SecurityOpt: ['no-new-privileges'], //              --security-opt no-new-privileges
      Privileged: false,
      Memory: limits.containerMemoryMb * MB, //           --memory
      MemorySwap: limits.containerMemoryMb * MB, //       same as memory: no swap
      NanoCpus: Math.round(limits.cpus * 1e9), //         --cpus
      PidsLimit: limits.pidsLimit, //                     --pids-limit
      Ulimits: [
        { Name: 'nofile', Soft: 64, Hard: 64 }, //        few open files
        { Name: 'fsize', Soft: limits.tmpfsMb * MB, Hard: limits.tmpfsMb * MB }, // max file size
      ],
      // No Binds, no Mounts, no Devices: in particular never the Docker socket or a host path.
      Binds: [],
      Mounts: [],
      Devices: [],
      // Output goes only to our attached stream, never to Docker's log files on disk.
      LogConfig: { Type: 'none', Config: {} },
      AutoRemove: false, // we remove it ourselves after reading its exit state
    },
  };
}
