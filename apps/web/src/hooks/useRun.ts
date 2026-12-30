import { useCallback, useEffect, useRef, useState } from 'react';
import type { RunRequest, RunState, RunView } from '@rp/shared';
import { runCode } from '../api.ts';

export type RunPhase =
  | { kind: 'idle' }
  | { kind: 'running'; state: RunState | 'submitting' }
  | { kind: 'done'; view: RunView }
  | { kind: 'error'; message: string };

/**
 * Submit runs and track where the latest one is. Starting a new run abandons the previous one,
 * and leaving the page stops polling.
 */
export function useRun() {
  const [phase, setPhase] = useState<RunPhase>({ kind: 'idle' });
  /** How many more guest runs the API allows; null unless the latest run was a guest run. */
  const [guestRunsLeft, setGuestRunsLeft] = useState<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const run = useCallback(async (request: RunRequest): Promise<RunView | null> => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setPhase({ kind: 'running', state: 'submitting' });
    try {
      const view = await runCode(request, {
        signal: controller.signal,
        onAccepted: (accepted) => {
          setGuestRunsLeft(accepted.guestRunsLeft ?? null);
        },
        onState: (v) => {
          setPhase({ kind: 'running', state: v.state });
        },
      });
      setPhase(
        view.state === 'done'
          ? { kind: 'done', view }
          : { kind: 'error', message: 'The run failed on our side. Please try again.' },
      );
      return view;
    } catch (err) {
      if (controller.signal.aborted) return null;
      setPhase({
        kind: 'error',
        message: err instanceof Error ? err.message : 'Something went wrong.',
      });
      return null;
    }
  }, []);

  return { phase, run, running: phase.kind === 'running', guestRunsLeft };
}
