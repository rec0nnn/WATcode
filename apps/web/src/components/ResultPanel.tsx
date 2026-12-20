import { STATUS_LABELS, type RunResult, type TestResult } from '@rp/shared';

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

export function ResultPanel({ result }: { result: RunResult }) {
  const passed = result.tests.filter((t) => t.passed).length;
  const ok = result.status === 'ok';
  const allPassed = ok && passed === result.tests.length;

  return (
    <div className="result">
      <div className={`status ${allPassed ? 'good' : ok ? 'mixed' : 'bad'}`} role="status">
        <strong>{STATUS_LABELS[result.status]}</strong>
        {result.tests.length > 0 && (
          <span>
            {passed} / {result.tests.length} tests passed
          </span>
        )}
        <span className="muted">{(result.durationMs / 1000).toFixed(2)} s</span>
      </div>

      {result.error && <pre className="error-box">{result.error}</pre>}

      {result.tests.length > 0 && (
        <ul className="tests" aria-label="Test results">
          {result.tests.map((t, i) => (
            <TestRow key={`${t.kind}-${String(i)}`} test={t} />
          ))}
        </ul>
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
