import type Docker from 'dockerode';
import { describe, expect, it } from 'vitest';
import { SANDBOX_LABEL } from '../../src/container-spec.ts';
import { C_LIMITS, DEFAULT_LIMITS } from '../../src/limits.ts';
import { orphanAgeMs, removeOrphanSandboxes } from '../../src/sandbox.ts';

/** Just enough of dockerode for the sweep: a list of containers and a record of removals. */
function fakeDocker(containers: { Id: string; Created: number }[]) {
  const removed: string[] = [];
  const filters: unknown[] = [];
  const docker = {
    listContainers: (opts: { filters: unknown }) => {
      filters.push(opts.filters);
      return Promise.resolve(containers);
    },
    getContainer: (id: string) => ({
      remove: () => {
        removed.push(id);
        return Promise.resolve();
      },
    }),
  } as unknown as Pick<Docker, 'listContainers' | 'getContainer'>;
  return { docker, removed, filters };
}

describe('removeOrphanSandboxes', () => {
  const now = 1_000_000_000_000;
  const secondsAgo = (s: number) => Math.floor(now / 1000) - s;

  it('removes only containers older than the cutoff', async () => {
    const { docker, removed } = fakeDocker([
      { Id: 'live', Created: secondsAgo(5) },
      { Id: 'old', Created: secondsAgo(120) },
      { Id: 'ancient', Created: secondsAgo(86_400) },
    ]);
    const count = await removeOrphanSandboxes(docker, 60_000, now);
    expect(count).toBe(2);
    expect(removed.sort()).toEqual(['ancient', 'old']);
  });

  it('only looks at sandbox containers', async () => {
    const { docker, filters } = fakeDocker([]);
    await removeOrphanSandboxes(docker, 60_000, now);
    expect(filters).toEqual([{ label: [`${SANDBOX_LABEL}=1`] }]);
  });

  it('never treats a run that can still be in progress as an orphan', () => {
    expect(orphanAgeMs()).toBeGreaterThan(DEFAULT_LIMITS.wallClockMs);
    // C and C++ runs live longest; the sweep must never take one that is still running.
    expect(orphanAgeMs()).toBeGreaterThan(C_LIMITS.wallClockMs);
  });
});
