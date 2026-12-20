import { Suspense } from 'react';
import { Link, NavLink, Outlet, useMatch } from 'react-router';

export function Layout() {
  // "Problems" stays highlighted on a problem's own page, not just on the list.
  const onProblem = useMatch('/problems/*') !== null;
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
