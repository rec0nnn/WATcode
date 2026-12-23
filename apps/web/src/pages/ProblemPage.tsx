import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Markdown from 'react-markdown';
import { isSolved, LANGUAGE_LABELS, topicLabel, type ProblemDetail } from '@rp/shared';
import { ApiError, getProblem } from '../api.ts';
import { CodeEditor } from '../components/CodeEditor.tsx';
import { historyKey, HistoryPanel } from '../components/HistoryPanel.tsx';
import { RunPanel } from '../components/RunPanel.tsx';
import { SignInPrompt } from '../components/SignInPrompt.tsx';
import { useAuth } from '../hooks/useAuth.ts';
import { useRun } from '../hooks/useRun.ts';
import { useTitle } from '../hooks/useTitle.ts';
import { clearDraft, loadDraft, saveDraft } from '../lib/storage.ts';
import { NotFoundPage } from './NotFoundPage.tsx';

export function ProblemPage() {
  const { slug = '' } = useParams();
  const query = useQuery({
    queryKey: ['problem', slug],
    queryFn: ({ signal }) => getProblem(slug, signal),
    retry: (count, err) => !(err instanceof ApiError && err.status === 404) && count < 2,
  });
  useTitle(query.data?.title ?? null);

  if (query.error instanceof ApiError && query.error.status === 404) return <NotFoundPage />;
  if (query.isError) {
    return (
      <main className="page">
        <div className="error-box" role="alert">
          Couldn’t load this problem.{' '}
          <button type="button" className="link" onClick={() => void query.refetch()}>
            Try again
          </button>
        </div>
      </main>
    );
  }
  if (query.isPending) {
    return (
      <p className="pending page-pending">
        <span className="spinner" aria-hidden="true" /> Loading problem…
      </p>
    );
  }
  // Keyed by slug so moving to another problem starts with that problem's code.
  return <ProblemWorkspace key={query.data.slug} problem={query.data} />;
}

function ProblemWorkspace({ problem }: { problem: ProblemDetail }) {
  const [code, setCode] = useState(() => loadDraft(problem.slug) ?? problem.starterCode);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const { phase, run, running } = useRun();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Save the draft shortly after typing stops, so a refresh never loses work.
  useEffect(() => {
    const timer = setTimeout(() => {
      if (code === problem.starterCode) clearDraft(problem.slug);
      else saveDraft(problem.slug, code);
    }, 400);
    return () => {
      clearTimeout(timer);
    };
  }, [code, problem.slug, problem.starterCode]);

  const submit = useCallback(async () => {
    if (!user) return;
    const view = await run({ problemSlug: problem.slug, code });
    // The new run joins the history; a pass may add a tick to the problem list.
    void queryClient.invalidateQueries({ queryKey: historyKey(problem.slug) });
    if (view?.result && isSolved(view.result)) {
      void queryClient.invalidateQueries({ queryKey: ['solved'] });
    }
  }, [user, run, problem.slug, code, queryClient]);

  return (
    <main className="problem-layout">
      <article className="statement" aria-labelledby="problem-title">
        <p className="breadcrumb">
          <Link to="/">Problems</Link> / {topicLabel(problem.course, problem.topics[0] ?? '')}
        </p>
        <h1 id="problem-title">{problem.title}</h1>
        <p className="meta">
          <span className={`pill ${problem.difficulty}`}>{problem.difficulty}</span>
          <span className="pill">{LANGUAGE_LABELS[problem.language]}</span>
        </p>
        <div className="markdown">
          <Markdown>{problem.descriptionMd}</Markdown>
        </div>
        {problem.supportCode !== undefined && (
          <details className="support">
            <summary>support.h (given, already included)</summary>
            <pre>
              <code>{problem.supportCode}</code>
            </pre>
          </details>
        )}
        <h2>Examples</h2>
        <ul className="examples">
          {problem.examples.map((e) => (
            <li key={e.name}>
              <span className="muted">{e.name}</span>
              {'check' in e ? (
                <pre>
                  <code>{e.check}</code>
                </pre>
              ) : (
                <>
                  <pre>
                    <code>{e.call}</code>
                  </pre>
                  {e.stdin !== undefined && (
                    <>
                      <span className="muted">with input</span>
                      <pre>
                        <code>{e.stdin}</code>
                      </pre>
                    </>
                  )}
                  <span className="muted">prints</span>
                  <pre>
                    <code>{e.expected}</code>
                  </pre>
                </>
              )}
            </li>
          ))}
        </ul>
        {problem.hiddenTestCount > 0 && (
          <p className="muted">
            Plus {problem.hiddenTestCount} hidden test{problem.hiddenTestCount === 1 ? '' : 's'}.
            They only tell you whether they pass, so think about the edge cases yourself.
          </p>
        )}
      </article>

      <div className="work">
        <section className="editor-pane" aria-label="Code editor">
          <div className="toolbar">
            <span className="muted">{LANGUAGE_LABELS[problem.language]}</span>
            <div className="actions">
              {confirmingReset ? (
                <span className="confirm">
                  Replace your code with the starter?{' '}
                  <button
                    type="button"
                    className="link danger"
                    onClick={() => {
                      setCode(problem.starterCode);
                      setConfirmingReset(false);
                    }}
                  >
                    Reset
                  </button>{' '}
                  <button
                    type="button"
                    className="link"
                    onClick={() => {
                      setConfirmingReset(false);
                    }}
                  >
                    Cancel
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  className="secondary"
                  onClick={() => {
                    setConfirmingReset(true);
                  }}
                  disabled={code === problem.starterCode}
                >
                  Reset
                </button>
              )}
              {user === null ? (
                <SignInPrompt />
              ) : (
                <button
                  type="button"
                  className="primary"
                  onClick={() => void submit()}
                  disabled={running || !user}
                  aria-keyshortcuts="Control+Enter"
                >
                  {running ? 'Running…' : 'Run ▸'}
                </button>
              )}
            </div>
          </div>
          <CodeEditor
            value={code}
            onChange={setCode}
            onRun={() => void submit()}
            label={`Solution to ${problem.title}`}
          />
        </section>
        <RunPanel phase={phase} graded />
        {user && <HistoryPanel slug={problem.slug} onOpen={setCode} />}
      </div>
    </main>
  );
}
