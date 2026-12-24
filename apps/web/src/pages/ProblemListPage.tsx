import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import {
  COURSES,
  courseById,
  DIFFICULTIES,
  isCourseId,
  LANGUAGE_LABELS,
  topicLabel,
  type CourseId,
  type Difficulty,
  type LanguageLevel,
} from '@rp/shared';
import { useProblems } from '../hooks/useProblems.ts';
import { useTitle } from '../hooks/useTitle.ts';
import {
  DEFAULT_OPTIONS,
  filterAndSort,
  hasFilters,
  numberProblems,
  parseOptions,
  toggleTopic,
  toParams,
  type ListOptions,
  type NumberedProblem,
  type SortKey,
} from '../lib/problemList.ts';
import { NotFoundPage } from './NotFoundPage.tsx';

/** The names DrRacket's own menus abbreviate to; the full name is in the tooltip. */
export const LANGUAGE_SHORT: Record<LanguageLevel, string> = {
  bsl: 'BSL',
  'bsl+': 'BSL+',
  isl: 'ISL',
  'isl+': 'ISL+',
  c: 'C',
  cpp: 'C++',
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

/** /courses/:course — one course's problems, with its topics as filters. */
export function CoursePage() {
  const { course = '' } = useParams();
  if (!isCourseId(course)) return <NotFoundPage />;
  // Keyed, so moving between courses starts with that course's own filters.
  return <ProblemListPage key={course} course={course} />;
}

/** /problems — every course at once, for searching the whole bank. */
export function AllProblemsPage() {
  return <ProblemListPage course={null} />;
}

function ProblemListPage({ course }: { course: CourseId | null }) {
  const info = course ? courseById(course) : null;
  useTitle(info ? info.code : 'All problems');
  const { problems: query, solved, user } = useProblems();

  // Filters and sort live in the URL: shareable, and kept by the back button.
  const [params, setParams] = useSearchParams();
  const options = parseOptions(params, course);
  const update = (change: Partial<ListOptions>) => {
    // Build on the latest URL, not this render's copy, so quick changes can't undo each other.
    // Replace rather than push, so the back button leaves the page instead of undoing filters.
    setParams((latest) => toParams({ ...parseOptions(latest, course), ...change }), {
      replace: true,
    });
  };
  const clear = () => {
    setParams(toParams({ ...DEFAULT_OPTIONS, sort: options.sort, dir: options.dir }));
  };

  // The search box keeps its own state, so typing is never slowed or garbled by URL updates.
  // The list follows it (deferred, so a long list never blocks typing); the URL catches up
  // once typing pauses.
  const [searchText, setSearchText] = useState(options.search);
  const deferredSearch = useDeferredValue(searchText);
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

  const all = useMemo(() => {
    const numbered = numberProblems(query.data ?? []);
    return course ? numbered.filter((p) => p.course === course) : numbered;
  }, [query.data, course]);
  // Without an account there's no status to filter by.
  const effective = {
    ...options,
    search: deferredSearch,
    ...(user ? {} : { status: 'all' as const }),
  };
  // Plain filtering: under a millisecond even for the whole bank (see problemList.test.ts).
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
          <p className="breadcrumb">
            <Link to="/">Courses</Link> / {info ? info.code : 'All problems'}
          </p>
          <h1>{info ? `${info.code}: ${info.title}` : 'All problems'}</h1>
          <p className="muted">
            {info
              ? `Original practice problems in ${courseLanguage(course)}. Public tests show what went wrong; hidden tests only say pass or fail.`
              : 'Every problem in every course. Search by title, or narrow by course and difficulty.'}
          </p>
        </div>

        {info && topicCounts.size > 0 && (
          <div className="topic-chips" role="group" aria-label="Filter by topic">
            <TopicChip
              label="All topics"
              count={all.length}
              active={options.topics.length === 0}
              onClick={() => {
                update({ topics: [] });
              }}
            />
            {info.topics
              .filter((t) => topicCounts.has(t.id))
              .map((t) => (
                <TopicChip
                  key={t.id}
                  label={t.label}
                  count={topicCounts.get(t.id) ?? 0}
                  active={options.topics.includes(t.id)}
                  onClick={() => {
                    update({ topics: toggleTopic(options.topics, t.id) });
                  }}
                />
              ))}
          </div>
        )}

        <div className="list-toolbar">
          <input
            type="search"
            className="search"
            placeholder={info ? `Search ${info.code}` : 'Search all problems'}
            aria-label="Search problems by title"
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
            }}
          />
          {!info && (
            <select
              aria-label="Course"
              value={options.course}
              onChange={(e) => {
                update({ course: e.target.value as ListOptions['course'] });
              }}
            >
              <option value="all">All courses</option>
              {COURSES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code}
                </option>
              ))}
            </select>
          )}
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
          {hasFilters({ ...effective, search: searchText }) && (
            <button type="button" className="link" onClick={clear}>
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

        {query.data && all.length === 0 && info && (
          <p className="empty-state">
            No {info.code} problems yet. They’re on the way; try <Link to="/">another course</Link>{' '}
            meanwhile.
          </p>
        )}
        {query.data && all.length > 0 && (
          <ProblemTable
            problems={shown}
            solved={solved}
            options={options}
            showCourse={!info}
            onSort={(sort) => {
              // Clicking the sorted column flips its direction; a new column starts ascending.
              update({
                sort,
                dir: options.sort === sort && options.dir === 'asc' ? 'desc' : 'asc',
              });
            }}
            onClear={clear}
          />
        )}
      </div>

      <aside className="problems-side">
        <ProgressCard problems={all} solved={solved} signedIn={Boolean(user)} />
      </aside>
    </main>
  );
}

function courseLanguage(course: CourseId | null): string {
  switch (course ? courseById(course).family : 'racket') {
    case 'racket':
      return 'the HtDP teaching languages';
    case 'c':
      return 'C';
    case 'cpp':
      return 'C++';
  }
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

interface Column {
  key: SortKey;
  label: string;
  className: string;
}

function ProblemTable(props: {
  problems: NumberedProblem[];
  solved: ReadonlySet<string>;
  options: ListOptions;
  showCourse: boolean;
  onSort: (key: SortKey) => void;
  onClear: () => void;
}) {
  const { problems, solved, options, showCourse } = props;
  const columns: Column[] = [
    showCourse
      ? { key: 'course', label: 'Course', className: 'col-course' }
      : { key: 'number', label: '#', className: 'col-number' },
    { key: 'title', label: 'Title', className: 'col-title' },
    { key: 'topic', label: 'Topic', className: 'col-topic' },
    { key: 'difficulty', label: 'Difficulty', className: 'col-difficulty' },
    { key: 'points', label: 'Points', className: 'col-points' },
  ];
  return (
    <div className="table-wrap">
      <table className="problem-table">
        <thead>
          <tr>
            <th scope="col" className="col-status">
              <span className="visually-hidden">Status</span>
            </th>
            {columns.map((c) => {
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
              {showCourse ? (
                <td className="col-course muted">{courseById(p.course).code}</td>
              ) : (
                <td className="col-number muted">{p.number}</td>
              )}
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
              <td className="col-points">{p.points}</td>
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
  const done = problems.filter((p) => solved.has(p.slug));
  const earned = done.reduce((sum, p) => sum + p.points, 0);
  const total = problems.reduce((sum, p) => sum + p.points, 0);
  return (
    <section className="progress-card" aria-labelledby="progress-title">
      <h2 id="progress-title">Progress</h2>
      {signedIn ? (
        <>
          <p className="progress-total">
            <strong>{done.length}</strong>
            <span className="muted"> / {problems.length} solved</span>
          </p>
          <p className="progress-points muted">
            {earned} / {total} points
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
          <Link to="/login">Sign in</Link> to keep track of what you’ve solved and earn points.
        </p>
      )}
    </section>
  );
}
