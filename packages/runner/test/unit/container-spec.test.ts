import { describe, expect, it } from 'vitest';
import { buildContainerSpec, SANDBOX_USER } from '../../src/container-spec.ts';
import { DEFAULT_LIMITS } from '../../src/limits.ts';

// These tests pin every security control in the container spec. If someone removes or
// weakens one, CI fails here before anything reaches a real container.
describe('buildContainerSpec', () => {
  const spec = buildContainerSpec('sandbox:test', DEFAULT_LIMITS);
  const host = spec.HostConfig ?? {};

  it('has no network', () => {
    expect(host.NetworkMode).toBe('none');
    expect(spec.NetworkDisabled).toBe(true);
  });

  it('runs as the unprivileged sandbox user, never root', () => {
    expect(spec.User).toBe(SANDBOX_USER);
    expect(spec.User).not.toMatch(/^0(:|$)/);
    expect(host.Privileged).toBe(false);
  });

  it('drops every capability and forbids privilege escalation', () => {
    expect(host.CapDrop).toEqual(['ALL']);
    expect(host.CapAdd).toBeUndefined();
    expect(host.SecurityOpt).toContain('no-new-privileges');
  });

  it('has a read-only root filesystem with only a small, noexec /tmp writable', () => {
    expect(host.ReadonlyRootfs).toBe(true);
    expect(Object.keys(host.Tmpfs ?? {})).toEqual(['/tmp']);
    const tmp = host.Tmpfs?.['/tmp'] ?? '';
    for (const flag of ['noexec', 'nosuid', 'nodev', `size=${DEFAULT_LIMITS.tmpfsMb}m`]) {
      expect(tmp.split(',')).toContain(flag);
    }
  });

  it('mounts nothing from the host (in particular not the Docker socket)', () => {
    expect(host.Binds ?? []).toEqual([]);
    expect(host.Mounts ?? []).toEqual([]);
    expect(host.Devices ?? []).toEqual([]);
    expect(host.VolumesFrom).toBeUndefined();
    expect(JSON.stringify(spec)).not.toContain('docker.sock');
  });

  it('applies memory (without swap), CPU and process-count limits', () => {
    const bytes = DEFAULT_LIMITS.containerMemoryMb * 1024 * 1024;
    expect(host.Memory).toBe(bytes);
    expect(host.MemorySwap).toBe(bytes);
    expect(host.NanoCpus).toBe(DEFAULT_LIMITS.cpus * 1e9);
    expect(host.PidsLimit).toBe(DEFAULT_LIMITS.pidsLimit);
  });

  it('does not write container output to log files on the host', () => {
    expect(host.LogConfig?.Type).toBe('none');
  });

  it('shares no host namespaces', () => {
    expect(host.PidMode).toBeUndefined();
    expect(host.IpcMode).toBeUndefined();
    expect(host.UsernsMode).toBeUndefined();
  });

  it('passes no environment variables into the sandbox', () => {
    expect(spec.Env).toEqual([]);
  });
});
