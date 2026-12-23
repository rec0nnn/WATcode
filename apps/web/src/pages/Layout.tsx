import { Suspense } from 'react';
import { Link, NavLink, Outlet, useMatch, useNavigate } from 'react-router';
import { useAuth } from '../hooks/useAuth.ts';

export function Layout() {
  // "Problems" stays highlighted on a problem's own page, not just on the list.
  const onProblem = useMatch('/problems/*') !== null;
  const { user, signOut, updateSettings } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="brand">
          <span className="logo" aria-hidden="true">
            (λ)
          </span>{' '}
          Racket Practice
        </Link>
        <nav aria-label="Main">
          <NavLink to="/" end className={({ isActive }) => (isActive || onProblem ? 'active' : '')}>
            Problems
          </NavLink>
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
                  checked={updateSettings.variables?.showOnLeaderboard ?? user.showOnLeaderboard}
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
    </div>
  );
}
