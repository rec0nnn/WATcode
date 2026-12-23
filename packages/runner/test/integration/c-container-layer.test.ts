/**
 * The C/C++ container on its own: the production spec (buildCContainerSpec) with the supervisor
 * swapped for a shell script, so each OS-level control is proven to work by itself.
 * Needs the image: docker build -t racket-practice-sandbox-c:dev sandbox-c
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { buildCContainerSpec } from '../../src/container-spec.ts';
import { C_LIMITS, type CSandboxLimits } from '../../src/limits.ts';
import { runContainer } from '../../src/sandbox.ts';
import { docker } from './helpers.ts';

export const C_IMAGE = process.env.SANDBOX_C_IMAGE ?? 'racket-practice-sandbox-c:dev';

function runShell(script: string, limits: Partial<CSandboxLimits> = {}) {
  const merged = { ...C_LIMITS, ...limits };
  const spec = {
    ...buildCContainerSpec(C_IMAGE, merged),
    Entrypoint: ['sh', '-c'],
    Cmd: [script],
  };
  return runContainer(docker, spec, { unused: true }, merged);
}

beforeAll(async () => {
  try {
    await docker.getImage(C_IMAGE).inspect();
  } catch {
    throw new Error(`Image "${C_IMAGE}" not found. Build it: docker build -t ${C_IMAGE} sandbox-c`);
  }
});

describe('C container layer', () => {
  it('runs as uid 10001 with no capabilities and no-new-privileges', async () => {
    const r = await runShell('id -u; grep -E "^(CapEff|NoNewPrivs)" /proc/self/status');
    expect(r.stdout).toMatch(/^10001\n/);
    expect(r.stdout).toMatch(/CapEff:\s+0000000000000000/);
    expect(r.stdout).toMatch(/NoNewPrivs:\s+1/);
  });

  it('runs a compiled program from /build, but nothing from /tmp', async () => {
    const r = await runShell(
      [
        'cd /build',
        'printf "int main(void){return 42;}" > p.c',
        'gcc -o p p.c && ./p; echo "build=$?"',
        'cp p /tmp/p && /tmp/p; echo "tmp=$?"',
      ].join('; '),
    );
    expect(r.stdout).toContain('build=42');
    expect(r.stdout).toContain('tmp=126');
  });

  it('cannot write outside /build and /tmp', async () => {
    const r = await runShell(
      'for d in / /opt /opt/supervisor /etc /usr/bin /home; do ' +
        'touch "$d/x" 2>/dev/null && echo "wrote $d" || echo "denied $d"; done',
    );
    expect(r.stdout).not.toContain('wrote');
    expect(r.stdout.match(/denied/g)).toHaveLength(6);
  });

  it('keeps /build private to the sandbox user and caps its size', async () => {
    const r = await runShell(
      'stat -c "%U %a" /build; head -c 80000000 /dev/zero > /build/big 2>/dev/null; ' +
        'echo "exit=$?"; ls -l /build/big | awk "{print \\$5}"',
    );
    const [owner, exit, size] = r.stdout.trim().split('\n');
    expect(owner).toBe('sandbox 700');
    expect(exit).not.toBe('exit=0');
    expect(Number(size)).toBeLessThanOrEqual(C_LIMITS.buildTmpfsMb * 1024 * 1024);
  });

  it('has no network', async () => {
    const r = await runShell('ls /sys/class/net; getent hosts example.com || echo DNS_FAILED');
    expect(r.stdout.trim().split('\n')).toEqual(['lo', 'DNS_FAILED']);
  });

  it('has no Docker socket and gets an empty environment', async () => {
    const r = await runShell(
      'ls /var/run/docker.sock 2>/dev/null | wc -l; env | cut -d= -f1 | sort | tr "\\n" " "',
    );
    const [socket, names] = r.stdout.split('\n');
    expect(socket).toBe('0');
    // Only what the image and Docker set (and the shell's own); nothing from the worker.
    expect(
      (names ?? '')
        .trim()
        .split(' ')
        .filter((n) => !['PWD', 'SHLVL', '_'].includes(n)),
    ).toEqual(['HOME', 'HOSTNAME', 'PATH']);
  });

  it('survives a fork bomb: process creation stops at the pids limit', async () => {
    const r = await runShell('bomb() { bomb | bomb & }; bomb; sleep 2; echo survived', {
      wallClockMs: 15_000,
    });
    expect(r.killedFor).toBeNull();
    expect(r.stdout).toContain('survived');
  });

  it('OOM-kills a container that exceeds its memory limit', async () => {
    const r = await runShell('head -c 3000000000 /dev/zero | tail', {
      containerMemoryMb: 128,
      wallClockMs: 30_000,
    });
    expect(r.oomKilled || r.exitCode === 137).toBe(true);
  });
});
