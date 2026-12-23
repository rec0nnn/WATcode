import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import {
  courseById,
  DIFFICULTIES,
  LANGUAGE_LABELS,
  topicLabel,
  type Difficulty,
  type LanguageLevel,
} from '@rp/shared';
import { getProblems, getSolved } from '../api.ts';
import { useAuth } from '../hooks/useAuth.ts';
import { useTitle } from '../hooks/useTitle.ts';
import {
  DEFAULT_OPTIONS,
  filterAndSort,
  hasFilters,
  LIST_COURSE,
  numberProblems,
  parseOptions,
  toParams,
  type ListOptions,
  type NumberedProblem,
  type SortKey,
} from '../lib/problemList.ts';

/** The names DrRacket's own menus abbreviate to; the full name is in the tooltip. */
const LANGUAGE_SHORT: Record<LanguageLevel, string> = {
  bsl: 'BSL',
  'bsl+': 'BSL+',
  isl: 'ISL',
  'isl+': 'ISL+',
  c: 'C',
  cpp: 'C++',
};

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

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

  // Filters and sort live in the URL: shareable, and kept by the back button.
  const [params, setParams] = useSearchParams();
  const options = parseOptions(params);
  const update = (change: Partial<ListOptions>) => {
    // Build on the latest URL, not this render's copy, so quick changes can't undo each other.
    // Replace rather than push, so the back button leaves the page instead of undoing filters.
    setParams((latest) => toParams({ ...parseOptions(latest), ...change }), { replace: true });
  };

  // The search box keeps its own state, so typing is never slowed or garbled by URL updates.
  // The list follows it immediately; the URL catches up once typing pauses.
  const [searchText, setSearchText] = useState(options.search);
  const pushedSearch = useRef(options.search);
  useEffect(() => {
    if (searchText === pushedSearch.current) return;
    const timer = setTimeout(() => {
      pushedSearch.current = searchText;
      update({ search: searchText });
    }, 200);
    return () => {
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `update` is recreated every render
  }, [searchText]);
  // If the URL's search changes some other way (Clear filters, back/forward), show it.
  useEffect(() => {
    if (options.search !== pushedSearch.current) {
      pushedSearch.current = options.search;
      setSearchText(options.search);
    }
  }, [options.search]);

  const all = useMemo(() => numberProblems(query.data ?? []), [query.data]);
  // Without an account there's no status to filter by.
  const effective = { ...options, search: searchText, ...(user ? {} : { status: 'all' as const }) };
  const shown = filterAndSort(all, effective, solved);

  const topicCounts = useMemo(() => {
    const counts = new Map<string, number>();
    // A problem counts under each of its topics, matching what the filter shows.
    for (const p of all) for (const t of p.topics) counts.set(t, (counts.get(t) ?? 0) + 1);
    return counts;
  }, [all]);

  return (
    <main className="page problems-page">
      <div className="problems-main">
        <div className="page-head">
          <h1>Problems</h1>
          <p className="muted">
            Short exercises in the HtDP teaching languages. Public tests show what went wrong;
            hidden tests only say pass or fail.
          </p>
        </div>

        <div className="topic-chips" role="group" aria-label="Filter by topic">
          <TopicChip
            label="All topics"
            count={all.length}
            active={options.topic === 'all'}
            onClick={() => {
              update({ topic: 'all' });
            }}
          />
          {courseById(LIST_COURSE)
            .topics.filter((t) => topicCounts.has(t.id))
            .map((t) => (
              <TopicChip
                key={t.id}
                label={t.label}
                count={topicCounts.get(t.id) ?? 0}
                active={options.topic === t.id}
                onClick={() => {
                  update({ topic: options.topic === t.id ? 'all' : t.id });
                }}
              />
            ))}
        </div>

        <div className="list-toolbar">
          <input
            type="search"
            className="search"
            placeholder="Search problems"
            aria-label="Search problems by title"
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
            }}
          />
          <select
            aria-label="Difficulty"
            value={options.difficulty}
            onChange={(e) => {
              update({ difficulty: e.target.value as ListOptions['difficulty'] });
            }}
          >
            <option value="all">All difficulties</option>
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {DIFFICULTY_LABELS[d]}
              </option>
            ))}
          </select>
          {user && (
            <select
              aria-label="Status"
              value={options.status}
              onChange={(e) => {
                update({ status: e.target.value as ListOptions['status'] });
              }}
            >
              <option value="all">Any status</option>
              <option value="todo">To do</option>
              <option value="solved">Solved</option>
            </select>
          )}
          {hasFilters(effective) && (
            <button
              type="button"
              className="link"
              onClick={() => {
                setParams(toParams({ ...DEFAULT_OPTIONS, sort: options.sort, dir: options.dir }));
              }}
            >
              Clear filters
            </button>
          )}
          {query.data && (
            <span className="muted result-count" aria-live="polite">
              {shown.length === all.length
                ? `${String(all.length)} problems`
                : `${String(shown.length)} of ${String(all.length)} problems`}
            </span>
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

        {query.data && (
          <ProblemTable
            problems={shown}
            solved={solved}
            options={options}
            onSort={(sort) => {
              // Clicking the sorted column flips its direction; a new column starts ascending.
              update({
                sort,
                dir: options.sort === sort && options.dir === 'asc' ? 'desc' : 'asc',
              });
            }}
            onClear={() => {
              setParams(new URLSearchParams());
            }}
          />
        )}
      </div>

      <aside className="problems-side">
        <ProgressCard problems={all} solved={solved} signedIn={Boolean(user)} />
      </aside>
    </main>
  );
}

function TopicChip(props: { label: string; count: number; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      className={`chip${props.active ? ' active' : ''}`}
      aria-pressed={props.active}
      onClick={props.onClick}
    >
      {props.label} <span className="chip-count">{props.count}</span>
    </button>
  );
}

const COLUMNS: { key: SortKey; label: string; className: string }[] = [
  { key: 'number', label: '#', className: 'col-number' },
  { key: 'title', label: 'Title', className: 'col-title' },
  { key: 'topic', label: 'Topic', className: 'col-topic' },
  { key: 'difficulty', label: 'Difficulty', className: 'col-difficulty' },
];

function ProblemTable(props: {
  problems: NumberedProblem[];
  solved: ReadonlySet<string>;
  options: ListOptions;
  onSort: (key: SortKey) => void;
  onClear: () => void;
}) {
  const { problems, solved, options } = props;
  return (
    <div className="table-wrap">
      <table className="problem-table">
        <thead>
          <tr>
            <th scope="col" className="col-status">
              <span className="visually-hidden">Status</span>
            </th>
            {COLUMNS.map((c) => {
              const sorted = options.sort === c.key;
              return (
                <th
                  key={c.key}
                  scope="col"
                  className={c.className}
                  aria-sort={sorted ? (options.dir === 'asc' ? 'ascending' : 'descending') : 'none'}
                >
                  <button
                    type="button"
                    className={`sort${sorted ? ' sorted' : ''}`}
                    onClick={() => {
                      props.onSort(c.key);
                    }}
                  >
                    {c.label}
                    <span className="sort-arrow" aria-hidden="true">
                      {sorted ? (options.dir === 'asc' ? '▲' : '▼') : '↕'}
                    </span>
                  </button>
                </th>
              );
            })}
            <th scope="col" className="col-language">
              Language
            </th>
          </tr>
        </thead>
        <tbody>
          {problems.map((p) => (
            <tr key={p.slug}>
              <td className="col-status">
                {solved.has(p.slug) && (
                  <span className="solved" title="Solved">
                    ✓<span className="visually-hidden">Solved</span>
                  </span>
                )}
              </td>
              <td className="col-number muted">{p.number}</td>
              <td className="col-title">
                {/* The link stretches over the whole row (see .row-link in the CSS). */}
                <Link to={`/problems/${p.slug}`} className="row-link">
                  {p.title}
                </Link>
              </td>
              <td className="col-topic muted">{topicLabel(p.course, p.topics[0] ?? '')}</td>
              <td className={`col-difficulty difficulty ${p.difficulty}`}>
                {DIFFICULTY_LABELS[p.difficulty]}
              </td>
              <td className="col-language muted">
                <abbr title={LANGUAGE_LABELS[p.language]}>{LANGUAGE_SHORT[p.language]}</abbr>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {problems.length === 0 && (
        <p className="empty-state">
          No problems match these filters.{' '}
          <button type="button" className="link" onClick={props.onClear}>
            Clear filters
          </button>
        </p>
      )}
    </div>
  );
}

function ProgressCard(props: {
  problems: NumberedProblem[];
  solved: ReadonlySet<string>;
  signedIn: boolean;
}) {
  const { problems, solved, signedIn } = props;
  const done = problems.filter((p) => solved.has(p.slug)).length;
  return (
    <section className="progress-card" aria-labelledby="progress-title">
      <h2 id="progress-title">Progress</h2>
      {signedIn ? (
        <>
          <p className="progress-total">
            <strong>{done}</strong>
            <span className="muted"> / {problems.length} solved</span>
          </p>
          {DIFFICULTIES.map((d) => {
            const inLevel = problems.filter((p) => p.difficulty === d);
            const solvedInLevel = inLevel.filter((p) => solved.has(p.slug)).length;
            const pct = inLevel.length === 0 ? 0 : (solvedInLevel / inLevel.length) * 100;
            return (
              <div key={d} className="progress-row">
                <div className="progress-label">
                  <span className={`difficulty ${d}`}>{DIFFICULTY_LABELS[d]}</span>
                  <span className="muted">
                    {solvedInLevel} / {inLevel.length}
                  </span>
                </div>
                <div
                  className={`bar ${d}`}
                  role="progressbar"
                  aria-label={`${DIFFICULTY_LABELS[d]} problems solved`}
                  aria-valuemin={0}
                  aria-valuemax={inLevel.length}
                  aria-valuenow={solvedInLevel}
                >
                  <span style={{ width: `${String(pct)}%` }} />
                </div>
              </div>
            );
          })}
        </>
      ) : (
        <p className="muted">
          <Link to="/login">Sign in</Link> to keep track of what you’ve solved.
        </p>
      )}
    </section>
  );
}
