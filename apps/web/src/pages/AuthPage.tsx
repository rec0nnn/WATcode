import { useState, type SyntheticEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import { useAuth } from '../hooks/useAuth.ts';
import { useTitle } from '../hooks/useTitle.ts';

/** Only follow `next` to a path on this site, never to another origin (an open redirect). */
function safeNext(next: string | null): string {
  return next?.startsWith('/') && !next.startsWith('//') ? next : '/';
}

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const registering = mode === 'register';
  useTitle(registering ? 'Create an account' : 'Sign in');
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));
  const navigate = useNavigate();
  const { user, signIn } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  if (user) return <Navigate to={next} replace />;

  const submit = (e: SyntheticEvent) => {
    e.preventDefault();
    signIn.mutate(
      { mode, credentials: { username, password } },
      {
        onSuccess: () => {
          void navigate(next, { replace: true });
        },
      },
    );
  };

  const other = registering ? '/login' : '/register';
  const query = next === '/' ? '' : `?next=${encodeURIComponent(next)}`;

  return (
    <main className="page auth-page">
      <h1>{registering ? 'Create an account' : 'Sign in'}</h1>
      <p className="muted">
        {registering
          ? 'An account keeps your submissions and the problems you’ve solved. Just a username: no email needed.'
          : 'Sign in to save your progress, earn points and see your past submissions.'}
      </p>
      <form className="auth-form" onSubmit={submit}>
        <label>
          Username
          <input
            name="username"
            autoComplete="username"
            required
            minLength={3}
            maxLength={32}
            pattern="[A-Za-z0-9_\-]+"
            title="Letters, digits, - and _"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
            }}
          />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete={registering ? 'new-password' : 'current-password'}
            required
            minLength={8}
            maxLength={128}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
            }}
          />
          {registering && <span className="hint">At least 8 characters.</span>}
        </label>
        {registering && (
          <p className="hint">
            Your username appears on the public leaderboard with your points. You can hide it any
            time with “On leaderboard” at the top of the page.
          </p>
        )}
        {signIn.error && (
          <p className="error-box" role="alert">
            {signIn.error.message}
          </p>
        )}
        <button type="submit" className="primary" disabled={signIn.isPending}>
          {signIn.isPending ? 'One moment…' : registering ? 'Create account' : 'Sign in'}
        </button>
      </form>
      <p className="muted">
        {registering ? 'Already have an account? ' : 'New here? '}
        <Link to={other + query}>{registering ? 'Sign in' : 'Create an account'}</Link>
      </p>
    </main>
  );
}
