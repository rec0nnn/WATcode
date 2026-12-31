import type { RunState } from '@rp/shared';
import type { RunPhase } from '../hooks/useRun.ts';
import { ResultPanel } from './ResultPanel.tsx';

const PHASE_TEXT: Record<RunState | 'submitting', string> = {
  submitting: 'Submitting…',
  queued: 'Waiting for a runner…',
  running: 'Running…',
  done: 'Done',
  failed: 'Failed',
};

/** The results area: a hint before the first run, progress while running, then the result. */
export function RunPanel({
  phase,
  graded,
  guest,
}: {
  phase: RunPhase;
  graded: boolean;
  guest: boolean;
}) {
  return (
    <section className="results-pane" aria-label="Results" aria-live="polite">
      <h2>Results</h2>
      {phase.kind === 'idle' && (
        <p className="muted">
          {graded
            ? 'Run your code to check it against the problem’s tests.'
            : 'Run your program to see its output and test results here.'}
        </p>
      )}
      {phase.kind === 'running' && (
        <p className="pending">
          <span className="spinner" aria-hidden="true" /> {PHASE_TEXT[phase.state]}
        </p>
      )}
      {phase.kind === 'error' && <pre className="error-box">{phase.message}</pre>}
      {phase.kind === 'done' && phase.view.result && (
        <ResultPanel
          result={phase.view.result}
          graded={graded}
          guest={guest}
          {...(phase.view.pointsEarned === undefined
            ? {}
            : { pointsEarned: phase.view.pointsEarned })}
        />
      )}
    </section>
  );
}
