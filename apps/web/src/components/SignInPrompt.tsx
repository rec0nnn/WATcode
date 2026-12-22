import { Link, useLocation } from 'react-router';

/** Stands in for the Run button when signed out, returning here after signing in. */
export function SignInPrompt() {
  const { pathname } = useLocation();
  const next = encodeURIComponent(pathname);
  return (
    <span className="sign-in-prompt">
      <Link to={`/login?next=${next}`} className="button primary">
        Sign in to run
      </Link>
    </span>
  );
}
