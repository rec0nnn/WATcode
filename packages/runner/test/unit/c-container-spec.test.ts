import { describe, expect, it } from 'vitest';
import {
  BUILD_DIR,
  buildCContainerSpec,
  buildContainerSpec,
  SANDBOX_USER,
} from '../../src/container-spec.ts';
import { C_LIMITS } from '../../src/limits.ts';

// The C/C++ spec must keep every control of the Racket spec (container-spec.test.ts pins those)
// and differ in exactly one way: an extra tmpfs where compiled programs may run.
describe('buildCContainerSpec', () => {
  const spec = buildCContainerSpec('sandbox-c:test', C_LIMITS);
  const host = spec.HostConfig ?? {};
  const racket = buildContainerSpec('sandbox-c:test', C_LIMITS);

  it('is the Racket spec apart from the /build tmpfs and the file-size limit', () => {
    const strip = (s: typeof spec) => ({
      ...s,
      HostConfig: { ...s.HostConfig, Tmpfs: undefined, Ulimits: undefined },
    });
    expect(strip(spec)).toEqual(strip(racket));
  });

  it('keeps the network, user, capability and filesystem controls', () => {
    expect(host.NetworkMode).toBe('none');
    expect(spec.NetworkDisabled).toBe(true);
    expect(spec.User).toBe(SANDBOX_USER);
    expect(host.Privileged).toBe(false);
    expect(host.CapDrop).toEqual(['ALL']);
    expect(host.CapAdd).toBeUndefined();
    expect(host.SecurityOpt).toContain('no-new-privileges');
    expect(host.ReadonlyRootfs).toBe(true);
    expect(host.Binds ?? []).toEqual([]);
    expect(host.Mounts ?? []).toEqual([]);
    expect(host.Devices ?? []).toEqual([]);
    expect(JSON.stringify(spec)).not.toContain('docker.sock');
    expect(spec.Env).toEqual([]);
    expect(host.LogConfig?.Type).toBe('none');
    expect(host.PidMode).toBeUndefined();
  });

  it('keeps /tmp noexec, and adds only /build, which allows execution', () => {
    expect(Object.keys(host.Tmpfs ?? {}).sort()).toEqual([BUILD_DIR, '/tmp']);
    const tmp = (host.Tmpfs?.['/tmp'] ?? '').split(',');
    expect(tmp).toContain('noexec');
    const build = (host.Tmpfs?.[BUILD_DIR] ?? '').split(',');
    expect(build).toContain('exec');
    expect(build).not.toContain('noexec');
    for (const flag of ['nosuid', 'nodev', `size=${C_LIMITS.buildTmpfsMb}m`, 'mode=0700']) {
      expect(build).toContain(flag);
    }
    // Owned by the sandbox user, not root.
    expect(build).toContain(`uid=${SANDBOX_USER.split(':')[0] ?? ''}`);
  });

  it('applies the C limits: memory without swap, CPU, processes and open files', () => {
    const bytes = C_LIMITS.containerMemoryMb * 1024 * 1024;
    expect(host.Memory).toBe(bytes);
    expect(host.MemorySwap).toBe(bytes);
    expect(host.NanoCpus).toBe(C_LIMITS.cpus * 1e9);
    expect(host.PidsLimit).toBe(C_LIMITS.pidsLimit);
    expect(host.Ulimits).toContainEqual({ Name: 'nofile', Soft: 64, Hard: 64 });
    const fsize = C_LIMITS.buildTmpfsMb * 1024 * 1024;
    expect(host.Ulimits).toContainEqual({ Name: 'fsize', Soft: fsize, Hard: fsize });
  });

  it('leaves room for the compiler on top of the program', () => {
    expect(C_LIMITS.containerMemoryMb).toBeGreaterThanOrEqual(C_LIMITS.programMemoryMb + 512);
    expect(C_LIMITS.wallClockMs).toBeGreaterThan(3 * C_LIMITS.compileMs);
  });
});
