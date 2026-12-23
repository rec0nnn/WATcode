import { Link, useSearchParams } from 'react-router';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  COURSES,
  courseById,
  isCourseId,
  LEADERBOARD_MAX_PAGE,
  type LeaderboardResponse,
} from '@rp/shared';
import { getLeaderboard } from '../api.ts';
import { useAuth } from '../hooks/useAuth.ts';
import { useTitle } from '../hooks/useTitle.ts';

/** Which board and page the URL asks for. Anything unknown falls back to page 1 overall. */
export function parseBoard(params: URLSearchParams) {
  const course = params.get('course');
  const page = Number(params.get('page') ?? '1');
  return {
    course: course !== null && isCourseId(course) ? course : null,
    page: Number.isInteger(page) && page >= 1 && page <= LEADERBOARD_MAX_PAGE ? page : 1,
  };
}

export function LeaderboardPage() {
  useTitle('Leaderboard');
  const [params] = useSearchParams();
  const { course, page } = parseBoard(params);
  const { user } = useAuth();
  const query = useQuery({
    queryKey: ['leaderboard', course, page, user?.username ?? null],
    queryFn: ({ signal }) => getLeaderboard(course, page, signal),
    // Keep the old page on screen while the next one loads, so the table doesn't jump.
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
  const link = (c: string | null, p = 1) => {
    const next = new URLSearchParams();
    if (c) next.set('course', c);
    if (p > 1) next.set('page', String(p));
    const q = next.toString();
    return `/leaderboard${q ? `?${q}` : ''}`;
  };

  return (
    <main className="page leaderboard-page">
      <div className="page-head">
        <h1>Leaderboard</h1>
        <p className="muted">
          Points for every problem solved, counted once. Ties go to whoever got there first.
        </p>
      </div>

      <nav className="board-tabs" aria-label="Leaderboards">
        <Link to={link(null)} aria-current={course === null ? 'page' : undefined}>
          Overall
        </Link>
        {COURSES.map((c) => (
          <Link key={c.id} to={link(c.id)} aria-current={course === c.id ? 'page' : undefined}>
            {c.code}
          </Link>
        ))}
      </nav>

      {query.isPending && (
        <p className="pending">
          <span className="spinner" aria-hidden="true" /> Loading the leaderboard…
        </p>
      )}
      {query.isError && (
        <div className="error-box" role="alert">
          Couldn’t load the leaderboard.{' '}
          <button type="button" className="link" onClick={() => void query.refetch()}>
            Try again
          </button>
        </div>
      )}
      {query.data && <Board data={query.data} link={link} loading={query.isPlaceholderData} />}
      {user === null && (
        <p className="muted">
          <Link to="/register">Create an account</Link> and solve a problem to join the board.
        </p>
      )}
    </main>
  );
}

function Board(props: {
  data: LeaderboardResponse;
  link: (course: string | null, page?: number) => string;
  loading: boolean;
}) {
  const { data, link } = props;
  const me = data.me;
  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));
  const meOnPage = me !== null && data.rows.some((r) => r.username === me.username);
  const scope = data.course ? courseById(data.course).code : 'any course';

  if (data.rows.length === 0 && data.page === 1) {
    return (
      <>
        <p className="empty-state">
          Nobody has solved a problem in {scope} yet. Be the first:{' '}
          <Link to={data.course ? `/courses/${data.course}` : '/'}>pick a problem</Link>.
        </p>
        {me && <SelfLine me={me} />}
      </>
    );
  }

  return (
    <>
      <div className={`table-wrap${props.loading ? ' stale' : ''}`}>
        <table className="board-table">
          <caption className="visually-hidden">
            Leaderboard for {data.course ? courseById(data.course).code : 'all courses'}, page{' '}
            {data.page} of {pages}
          </caption>
          <thead>
            <tr>
              <th scope="col" className="col-rank">
                Rank
              </th>
              <th scope="col">Student</th>
              <th scope="col" className="col-num">
                Points
              </th>
              <th scope="col" className="col-num">
                Solved
              </th>
            </tr>
          </thead>
          <tbody>
            {data.rows.map((r) => {
              const mine = me !== null && r.username === me.username;
              return (
                <tr key={r.username} className={mine ? 'mine' : undefined}>
                  <td className="col-rank">{r.rank}</td>
                  <td>
                    {r.username}
                    {mine && <span className="tag you">you</span>}
                  </td>
                  <td className="col-num">{r.points}</td>
                  <td className="col-num">{r.solved}</td>
                </tr>
              );
            })}
          </tbody>
          {me && !meOnPage && (
            // Pinned: you always see where you stand, even off this page or hidden.
            <tfoot>
              <tr className="mine pinned">
                <td className="col-rank">{me.rank ?? '–'}</td>
                <td>
                  {me.username}
                  <span className="tag you">you</span>
                  {me.hidden && <span className="muted"> (hidden from others)</span>}
                </td>
                <td className="col-num">{me.points}</td>
                <td className="col-num">{me.solved}</td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      {pages > 1 && (
        <nav className="pager" aria-label="Pages">
          {data.page > 1 ? <Link to={link(data.course, data.page - 1)}>← Previous</Link> : <span />}
          <span className="muted">
            Page {data.page} of {pages}
          </span>
          {data.page < pages ? <Link to={link(data.course, data.page + 1)}>Next →</Link> : <span />}
        </nav>
      )}
      {me?.hidden && !meOnPage && (
        <p className="muted">
          You’re hidden from the leaderboard; only you see your row. Change it with “On leaderboard”
          at the top.
        </p>
      )}
    </>
  );
}

function SelfLine({ me }: { me: NonNullable<LeaderboardResponse['me']> }) {
  return (
    <p className="muted">
      You have {me.points} points from {me.solved} solved
      {me.rank === null ? '.' : `, rank ${String(me.rank)}.`}
    </p>
  );
}
