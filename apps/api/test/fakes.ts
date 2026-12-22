import { randomUUID } from 'node:crypto';
import type { ApiStore } from '@rp/db';
import type { LanguageLevel, ProblemDetail, RunView } from '@rp/shared';
import type { RunQueue } from '../src/run-queue.ts';

export const DOUBLE: ProblemDetail = {
  slug: 'double-it',
  title: 'Double it',
  topic: 'recursion',
  difficulty: 'easy',
  language: 'isl',
  descriptionMd: 'Write `double`.',
  starterCode: '(define (double n) 0)',
  examples: [{ name: 'one', check: '(check-expect (double 1) 2)' }],
  hiddenTestCount: 2,
};

interface StoredSubmission {
  problemId: number | null;
  language: LanguageLevel;
  code: string;
  view: RunView;
}

/** In-memory stand-in for the Postgres store, with one problem (id 1). */
export function fakeStore() {
  const submissions = new Map<string, StoredSubmission>();
  const store: ApiStore = {
    listProblems: () => {
      const { slug, title, topic, difficulty, language } = DOUBLE;
      return Promise.resolve([{ slug, title, topic, difficulty, language }]);
    },
    getProblem: (slug) => Promise.resolve(slug === DOUBLE.slug ? DOUBLE : null),
    findProblemForRun: (slug) =>
      Promise.resolve(slug === DOUBLE.slug ? { id: 1, language: DOUBLE.language } : null),
    createSubmission: (input) => {
      const id = randomUUID();
      submissions.set(id, { ...input, view: { id, state: 'queued' } });
      return Promise.resolve(id);
    },
    getRunView: (id) => Promise.resolve(submissions.get(id)?.view ?? null),
    markFailed: (id) => {
      const s = submissions.get(id);
      if (s) s.view = { id, state: 'failed' };
      return Promise.resolve();
    },
  };
  return { store, submissions };
}

/** In-memory stand-in for the BullMQ queue. */
export function fakeQueue() {
  const queued: string[] = [];
  const queue: RunQueue = {
    enqueue: (id) => {
      queued.push(id);
      return Promise.resolve();
    },
    // Every queued job counts as pending: the fake never runs anything.
    pending: () => Promise.resolve(queued.length),
    close: () => Promise.resolve(),
  };
  return { queue, queued };
}
