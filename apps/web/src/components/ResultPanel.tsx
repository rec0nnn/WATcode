import { Link, useLocation } from 'react-router';
import { isSolved, STATUS_LABELS, type RunResult, type TestResult } from '@rp/shared';

function TestRow({ test }: { test: TestResult }) {
  const hasDetail = test.expected !== undefined || test.actual !== undefined || test.error;
  return (
    <li className={`test ${test.passed ? 'pass' : 'fail'}`}>
      <div className="test-head">
        <span className="test-icon" aria-hidden="true">
          {test.passed ? '✓' : '✗'}
        </span>
        <span className="test-name">{test.name}</span>
        <span className="visually-hidden">{test.passed ? 'passed' : 'failed'}</span>
        {test.kind === 'hidden' && <span className="tag">hidden</span>}
      </div>
      {!test.passed && hasDetail && (
        <dl className="test-detail">
          {test.expected !== undefined && (
            <>
              <dt>Expected</dt>
              <dd>
                <code>{test.expected}</code>
              </dd>
            </>
          )}
          {test.actual !== undefined && (
            <>
              <dt>Actual</dt>
              <dd>
                <code>{test.actual}</code>
              </dd>
            </>
          )}
          {test.error && (
            <>
              <dt>Error</dt>
              <dd>
                <code>{test.error}</code>
              </dd>
            </>
          )}
        </dl>
      )}
    </li>
  );
}

function TestList({ title, tests }: { title: string; tests: TestResult[] }) {
  if (tests.length === 0) return null;
  const passed = tests.filter((t) => t.passed).length;
  return (
    <section>
      <h3>
        {title}{' '}
        <span className="count">
          {passed} / {tests.length} passed
        </span>
      </h3>
      <ul className="tests" aria-label={title}>
        {tests.map((t, i) => (
          <TestRow key={`${t.kind}-${String(i)}`} test={t} />
        ))}
      </ul>
    </section>
  );
}

/**
 * Under a solved problem: the points it earned or, for guests, how to earn them. Guest runs never
 * report points, so without `guest` a guest's first solve would look like a repeat.
 */
function SolvedNote({ guest, pointsEarned }: { guest: boolean; pointsEarned?: number }) {
  const { pathname } = useLocation();
  if (guest) {
    // Signing up brings the code along but not the solve, hence "run this again". A full page
    // load for the same reason as in GuestNote.
    return (
      <p className="points-note">
        <Link to={`/register?next=${encodeURIComponent(pathname)}`} reloadDocument>
          Create an account
        </Link>{' '}
        and run this again to save it and join the leaderboard. We’ll keep your code.
      </p>
    );
  }
  return (
    <p className="points-note">
      {pointsEarned === undefined
        ? 'Already solved: no new points, but well done again.'
        : `First solve: +${String(pointsEarned)} points.`}{' '}
      <Link to="/leaderboard">See the leaderboard</Link>
    </p>
  );
}

/**
 * One run's result. `graded` runs belong to a problem: they get a verdict, and the problem's
 * tests are listed apart from the student's own check-expects (which don't affect the verdict).
 */
export function ResultPanel({
  result,
  graded,
  guest,
  pointsEarned,
}: {
  result: RunResult;
  graded: boolean;
  /** Run without an account, so nothing was saved. */
  guest: boolean;
  /** Only on the run that first solved the problem. */
  pointsEarned?: number;
}) {
  const ok = result.status === 'ok';
  const problemTests = result.tests.filter((t) => t.kind !== 'student');
  const ownTests = result.tests.filter((t) => t.kind === 'student');
  const solved = graded && isSolved(result);
  const allPassed = ok && result.tests.every((t) => t.passed);
  const tone = graded
    ? solved
      ? 'good'
      : ok
        ? 'mixed'
        : 'bad'
    : allPassed
      ? 'good'
      : ok
        ? 'mixed'
        : 'bad';

  let headline: string = STATUS_LABELS[result.status];
  if (graded && ok) {
    const passed = problemTests.filter((t) => t.passed).length;
    headline = solved
      ? `Solved! All ${String(problemTests.length)} tests pass`
      : `${String(passed)} of ${String(problemTests.length)} tests pass`;
  }

  return (
    <div className="result">
      <div className={`status ${tone}`} role="status">
        <strong>{headline}</strong>
        <span className="muted">{(result.durationMs / 1000).toFixed(2)} s</span>
      </div>

      {solved && (
        <SolvedNote guest={guest} {...(pointsEarned === undefined ? {} : { pointsEarned })} />
      )}

      {result.error && <pre className="error-box">{result.error}</pre>}

      {graded ? (
        <>
          <TestList title="Problem tests" tests={problemTests} />
          <TestList title="Your tests" tests={ownTests} />
        </>
      ) : (
        <TestList title="Tests" tests={result.tests} />
      )}

      {(result.output || !result.error) && (
        <section>
          <h3>Output</h3>
          <pre className="output">
            {result.output || <span className="muted">(no output)</span>}
          </pre>
          {result.outputTruncated && <p className="muted">Output was cut off at the size limit.</p>}
        </section>
      )}
    </div>
  );
}
