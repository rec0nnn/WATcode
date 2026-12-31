import { Link, useLocation } from 'react-router';

/**
 * Beside the Run button for guests: what they're missing, and once they have run something, how
 * many runs they have left. Returns here after signing in.
 */
export function GuestNote({ runsLeft }: { runsLeft: number | null }) {
  const { pathname } = useLocation();
  return (
    <span className="guest-note muted">
      {runsLeft !== null && `${runsLeft} guest ${runsLeft === 1 ? 'run' : 'runs'} left this hour. `}
      {/* A full page load: if a session ended while the page was open, the app still thinks it is
          signed in, and would skip the sign-in page. */}
      <Link to={`/login?next=${encodeURIComponent(pathname)}`} reloadDocument>
        Sign in
      </Link>{' '}
      to save your progress
    </span>
  );
}
