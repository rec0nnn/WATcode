import { z } from 'zod';
import type { LanguageLevel } from './languages.ts';
import type { RunResult, RunState, RunStatus } from './run.ts';

/**
 * Usernames rather than emails: the app needs no personal data, so it stores none. Stored in
 * lower case, so "Alice" and "alice" can't be two different accounts.
 */
export const USERNAME_PATTERN = /^[a-z0-9_-]{3,32}$/;

export const credentialsSchema = z.strictObject({
  username: z.string().trim().toLowerCase().regex(USERNAME_PATTERN, {
    error: 'Username must be 3–32 characters: letters, digits, - and _.',
  }),
  // 8 is the floor NIST recommends; the cap keeps hashing time bounded.
  password: z
    .string()
    .min(8, { error: 'Password must be at least 8 characters.' })
    .max(128, { error: 'Password must be at most 128 characters.' }),
});
export type Credentials = z.infer<typeof credentialsSchema>;

/** The signed-in user, as the browser sees them. */
export interface AuthUser {
  username: string;
  /** Appear on the public leaderboard. On by default; sign-up says so. */
  showOnLeaderboard: boolean;
}

/** GET /api/auth/me: always 200, with null when signed out. */
export interface MeResponse {
  user: AuthUser | null;
}

/** One row of a problem's submission history. */
export interface SubmissionSummary {
  id: string;
  createdAt: string;
  state: RunState;
  status: RunStatus | null;
  /** Did every problem test pass? Null until the run is done. */
  passed: boolean | null;
  /** Problem tests (not the student's own) that passed, out of how many. */
  testsPassed: number;
  testsTotal: number;
}

/** GET /api/submissions/:id: a past submission in full, so it can be reopened. */
export interface SubmissionDetail {
  id: string;
  problemSlug: string | null;
  language: LanguageLevel;
  code: string;
  createdAt: string;
  state: RunState;
  result?: RunResult;
}
