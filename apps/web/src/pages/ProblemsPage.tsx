import { useMemo } from 'react';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { LANGUAGE_LABELS, TOPIC_LABELS, TOPICS, type ProblemSummary } from '@rp/shared';
import { getProblems, getSolved } from '../api.ts';
import { useAuth } from '../hooks/useAuth.ts';
import { useTitle } from '../hooks/useTitle.ts';

export function ProblemsPage() {
  useTitle('Problems');
  const query = useQuery({ queryKey: ['problems'], queryFn: ({ signal }) => getProblems(signal) });
  const { user } = useAuth();
  const solvedQuery = useQuery({
    queryKey: ['solved'],
    queryFn: ({ signal }) => getSolved(signal),
    enabled: Boolean(user),
    staleTime: 0,
  });
  const solved = useMemo(
    () => new Set(user ? (solvedQuery.data?.slugs ?? []) : []),
    [user, solvedQuery.data],
  );
  const total = query.data?.length ?? 0;

  const byTopic = useMemo(() => {
    const groups = new Map<string, ProblemSummary[]>();
    for (const p of query.data ?? []) groups.set(p.topic, [...(groups.get(p.topic) ?? []), p]);
    return TOPICS.filter((t) => groups.has(t)).map((t) => ({
      topic: t,
      problems: groups.get(t) ?? [],
    }));
  }, [query.data]);

  return (
    <main className="page">
      <div className="page-head">
        <h1>Problems</h1>
        <p className="muted">
          Short exercises in the HtDP teaching languages. Each one is checked by public tests, which
          show what went wrong, and hidden tests, which only say pass or fail.
        </p>
        {user && total > 0 && (
          <p className="progress">
            <strong>{solved.size}</strong> of {total} solved
          </p>
        )}
      </div>

      {query.isPending && (
        <p className="pending">
          <span className="spinner" aria-hidden="true" /> Loading problems…
        </p>
      )}
      {query.isError && (
        <div className="error-box" role="alert">
          Couldn’t load the problems.{' '}
          <button type="button" className="link" onClick={() => void query.refetch()}>
            Try again
          </button>
        </div>
      )}

      {byTopic.map(({ topic, problems }) => (
        <section key={topic} className="topic" aria-labelledby={`topic-${topic}`}>
          <h2 id={`topic-${topic}`}>{TOPIC_LABELS[topic]}</h2>
          <ul className="problem-list">
            {problems.map((p) => (
              <li key={p.slug}>
                <Link to={`/problems/${p.slug}`} className="problem-card">
                  <span className="problem-title">
                    {solved.has(p.slug) && (
                      <span className="solved" title="Solved">
                        ✓<span className="visually-hidden"> solved</span>
                      </span>
                    )}
                    {p.title}
                  </span>
                  <span className="meta">
                    <span className={`pill ${p.difficulty}`}>{p.difficulty}</span>
                    <span className="pill">{LANGUAGE_LABELS[p.language]}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
