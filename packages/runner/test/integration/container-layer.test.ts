/**
 * OS-level security tests. Each test runs a shell command in a container with the exact
 * production spec, so these prove the container itself enforces the limit, independent of
 * the Racket harness (which is tested in harness-layer.test.ts).
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { DEFAULT_LIMITS } from '../../src/limits.ts';
import { requireImage, runShell } from './helpers.ts';

beforeAll(requireImage);

describe('container layer', () => {
  it('runs as uid 10001 with no capabilities and no-new-privileges', async () => {
    const r = await runShell('id -u; grep -E "^(CapEff|NoNewPrivs)" /proc/self/status');
    expect(r.stdout).toMatch(/^10001$/m);
    expect(r.stdout).toMatch(/^CapEff:\s+0+$/m);
    expect(r.stdout).toMatch(/^NoNewPrivs:\s+1$/m);
  });

  it('has no network: only the loopback interface exists and DNS fails', async () => {
    const r = await runShell('ls /sys/class/net; getent hosts example.com || echo DNS_FAILED');
    expect(r.stdout.trim().split('\n')).toEqual(['lo', 'DNS_FAILED']);
  });

  it('cannot write outside /tmp', async () => {
    const r = await runShell(
      'for p in /etc/pwned /opt/harness/pwned /pwned /usr/bin/pwned; do ' +
        '(echo x > $p) 2>/dev/null && echo "WROTE $p" || echo "DENIED $p"; done',
    );
    expect(r.stdout).not.toContain('WROTE');
    expect(r.stdout.match(/DENIED/g)).toHaveLength(4);
  });

  it('can write to /tmp, but cannot execute anything from it', async () => {
    const r = await runShell(
      'echo ok > /tmp/f && cat /tmp/f; cp /bin/true /tmp/t && /tmp/t && echo EXECUTED || echo NOEXEC',
    );
    expect(r.stdout).toContain('ok');
    expect(r.stdout).toContain('NOEXEC');
    expect(r.stdout).not.toContain('EXECUTED');
  });

  it('caps the size of /tmp', async () => {
    const r = await runShell(
      `dd if=/dev/zero of=/tmp/big bs=1M count=${DEFAULT_LIMITS.tmpfsMb * 4} 2>/dev/null; ` +
        'du -m /tmp/big | cut -f1',
    );
    expect(Number(r.stdout.trim())).toBeLessThanOrEqual(DEFAULT_LIMITS.tmpfsMb);
  });

  it('has no Docker socket and no host paths', async () => {
    const r = await runShell(
      'ls /var/run/docker.sock /run/docker.sock 2>&1 | grep -c "No such file"; ' +
        'grep -cE " (/host|/var/run/docker.sock|/mnt)" /proc/mounts || true',
    );
    expect(r.stdout.trim().split('\n')).toEqual(['2', '0']);
  });

  it('survives a fork bomb: process creation stops at the pids limit', async () => {
    // Start 200 long-lived processes. Once the cgroup holds pidsLimit processes, fork() fails
    // and the shell gives up, so the container ends on its own instead of exhausting the host.
    const r = await runShell(
      'cat /sys/fs/cgroup/pids.max; for i in $(seq 1 200); do sleep 30 & done; echo ALL_STARTED',
      { wallClockMs: 10_000 },
    );
    expect(r.stdout).toMatch(new RegExp(`^${DEFAULT_LIMITS.pidsLimit}$`, 'm'));
    expect(r.stdout).not.toContain('ALL_STARTED');
    expect(r.stderr).toMatch(/cannot fork|resource temporarily unavailable/i);
    expect(r.killedFor).toBeNull();
  });

  it('kills a container that runs past the wall-clock limit', async () => {
    const r = await runShell('sleep 60', { wallClockMs: 1_000 });
    expect(r.killedFor).toBe('timeout');
    expect(r.durationMs).toBeLessThan(10_000);
  });

  it('OOM-kills a container that exceeds its memory limit', async () => {
    // 1 GB of bytes in a container capped at 384 MB (with no swap).
    const r = await runShell('racket -e "(display (bytes-length (make-bytes 1000000000 1)))"');
    expect(r.oomKilled).toBe(true);
    expect(r.stdout).toBe('');
  });

  it('stops reading and kills the container when output floods', async () => {
    const r = await runShell('yes "flood flood flood"');
    expect(r.killedFor).toBe('output');
    expect(Buffer.byteLength(r.stdout)).toBeLessThanOrEqual(DEFAULT_LIMITS.streamBytes);
  });
});
