import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import type { RunResult } from '@rp/shared';
import { ResultPanel } from '../src/components/ResultPanel.tsx';

const result = (passed: boolean): RunResult => ({
  status: 'ok',
  tests: [{ name: 'one hour', kind: 'public', passed }],
  output: '',
  outputTruncated: false,
  durationMs: 1200,
});

const render = (props: { guest: boolean; passed?: boolean; pointsEarned?: number }) => {
  const { passed = true, ...rest } = props;
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={['/problems/parking-fee']}>
      <ResultPanel result={result(passed)} graded {...rest} />
    </MemoryRouter>,
  );
};

describe('the note under a solved problem', () => {
  it('invites a guest to create an account, and never says they solved it before', () => {
    const html = render({ guest: true });
    expect(html).toContain('Create an account');
    expect(html).toContain('href="/register?next=%2Fproblems%2Fparking-fee"');
    // Signing up keeps the code but not the solve, so the note has to say to run it again.
    expect(html).toContain('run this again');
    expect(html).not.toContain('Already solved');
  });

  it('shows the points on an account’s first solve', () => {
    const html = render({ guest: false, pointsEarned: 15 });
    expect(html).toContain('First solve: +15 points.');
    expect(html).not.toContain('Create an account');
  });

  it('tells an account that solved it before that there are no new points', () => {
    const html = render({ guest: false });
    expect(html).toContain('Already solved');
    expect(html).not.toContain('Create an account');
  });

  it('is absent when a test fails', () => {
    expect(render({ guest: true, passed: false })).not.toContain('points-note');
  });
});
