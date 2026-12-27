import { Suspense } from 'react';
import { Link, NavLink, Outlet, useMatch, useNavigate } from 'react-router';
import { useAuth } from '../hooks/useAuth.ts';
import { leaderboardChecked } from '../lib/leaderboardToggle.ts';

export function Layout() {
  // "Courses" stays highlighted on a course's own page.
  const onCourse = useMatch('/courses/*') !== null;
  const { user, signOut, updateSettings } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="brand">
          <span className="logo" aria-hidden="true">
            {'</>'}
          </span>{' '}
          WATcode
        </Link>
        <nav aria-label="Main">
          <NavLink to="/" end className={({ isActive }) => (isActive || onCourse ? 'active' : '')}>
            Courses
          </NavLink>
          <NavLink to="/problems">Problems</NavLink>
          <NavLink to="/leaderboard">Leaderboard</NavLink>
          <NavLink to="/playground">Playground</NavLink>
        </nav>
        <div className="account">
          {user && (
            <>
              <span className="muted">
                Signed in as <strong>{user.username}</strong>
              </span>
              <label
                className="leaderboard-toggle muted"
                title="Whether your username and points appear on the public leaderboard"
              >
                <input
                  type="checkbox"
                  checked={leaderboardChecked(user.showOnLeaderboard, updateSettings)}
                  disabled={updateSettings.isPending}
                  onChange={(e) => {
                    updateSettings.mutate({ showOnLeaderboard: e.target.checked });
                  }}
                />{' '}
                On leaderboard
              </label>
              <button
                type="button"
                className="link"
                disabled={signOut.isPending}
                onClick={() => {
                  signOut.mutate(undefined, {
                    onSuccess: () => {
                      void navigate('/');
                    },
                  });
                }}
              >
                Sign out
              </button>
            </>
          )}
          {user === null && (
            <>
              <NavLink to="/login">Sign in</NavLink>
              <Link to="/register" className="button primary small">
                Create account
              </Link>
            </>
          )}
        </div>
      </header>
      <Suspense
        fallback={
          <p className="pending page-pending">
            <span className="spinner" aria-hidden="true" /> Loading…
          </p>
        }
      >
        <Outlet />
      </Suspense>
      <footer className="footer muted">
        WATcode is an independent student project. It is not affiliated with or endorsed by the
        University of Waterloo.
      </footer>
    </div>
  );
}
