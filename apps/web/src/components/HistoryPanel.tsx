import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { STATUS_LABELS, type SubmissionSummary } from '@rp/shared';
import { getHistory, getSubmission } from '../api.ts';

export const historyKey = (slug: string) => ['history', slug];

const timeFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

function verdict(s: SubmissionSummary): { text: string; tone: 'pass' | 'fail' | 'muted' } {
  if (s.state === 'queued' || s.state === 'running') return { text: 'Running…', tone: 'muted' };
  if (s.state === 'failed') return { text: 'Failed on our side', tone: 'muted' };
  if (s.passed) return { text: 'Solved', tone: 'pass' };
  if (s.status && s.status !== 'ok') return { text: STATUS_LABELS[s.status], tone: 'fail' };
  return { text: `${s.testsPassed} of ${s.testsTotal} tests pass`, tone: 'fail' };
}

/** Your past submissions for a problem. Opening one puts its code back in the editor. */
export function HistoryPanel({ slug, onOpen }: { slug: string; onOpen: (code: string) => void }) {
  const history = useQuery({
    queryKey: historyKey(slug),
    queryFn: ({ signal }) => getHistory(slug, signal),
    staleTime: 0,
  });

  // Opening replaces the editor's code, so it asks first (inline, on that row).
  const [confirming, setConfirming] = useState<string | null>(null);
  const [openError, setOpenError] = useState(false);

  const open = async (id: string) => {
    setConfirming(null);
    try {
      onOpen((await getSubmission(id)).code);
      setOpenError(false);
    } catch {
      setOpenError(true);
    }
  };

  return (
    <section className="history-pane" aria-labelledby="history-title">
      <h2 id="history-title">Your submissions</h2>
      {history.isPending && <p className="muted">Loading…</p>}
      {history.isError && <p className="muted">Couldn’t load your submissions.</p>}
      {openError && (
        <p className="error-box" role="alert">
          Couldn’t open that submission. Please try again.
        </p>
      )}
      {history.data?.length === 0 && (
        <p className="muted">Nothing yet. Your runs will show here.</p>
      )}
      {history.data && history.data.length > 0 && (
        <ol className="history-list">
          {history.data.map((s) => {
            const v = verdict(s);
            return (
              <li key={s.id}>
                <span className={`verdict ${v.tone}`}>{v.text}</span>
                <time className="muted" dateTime={s.createdAt}>
                  {timeFormat.format(new Date(s.createdAt))}
                </time>
                {confirming === s.id ? (
                  <span className="confirm">
                    Replace your code?{' '}
                    <button type="button" className="link" onClick={() => void open(s.id)}>
                      Replace
                    </button>{' '}
                    <button
                      type="button"
                      className="link"
                      onClick={() => {
                        setConfirming(null);
                      }}
                    >
                      Cancel
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    className="link"
                    onClick={() => {
                      setConfirming(s.id);
                    }}
                  >
                    Open
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
