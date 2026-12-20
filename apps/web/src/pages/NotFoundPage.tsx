import { Link } from 'react-router';
import { useTitle } from '../hooks/useTitle.ts';

export function NotFoundPage() {
  useTitle('Not found');
  return (
    <main className="page">
      <h1>Page not found</h1>
      <p>
        There’s nothing here. <Link to="/">Back to the problems</Link>
      </p>
    </main>
  );
}
