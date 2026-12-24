import { z } from 'zod';
import { COURSE_IDS, type CourseId } from './courses.ts';

export const LEADERBOARD_PAGE_SIZE = 50;
/** Deep pages are refused rather than scanned: 1000 pages is 50,000 people. */
export const LEADERBOARD_MAX_PAGE = 1000;

/** GET /api/leaderboard?course=&page=. Query strings arrive as text, hence the coercion. */
export const leaderboardQuerySchema = z.strictObject({
  course: z.enum(COURSE_IDS).optional(),
  page: z.coerce.number().int().min(1).max(LEADERBOARD_MAX_PAGE).default(1),
});
export type LeaderboardQuery = z.infer<typeof leaderboardQuerySchema>;

export interface LeaderboardRow {
  rank: number;
  username: string;
  points: number;
  solved: number;
}

/** The signed-in user's own standing, shown even when they are off the page or hidden. */
export interface LeaderboardSelf {
  /** Null until they have solved something (in this course, for a course board). */
  rank: number | null;
  username: string;
  points: number;
  solved: number;
  /** They chose not to appear; only they can see this row. */
  hidden: boolean;
}

export interface LeaderboardResponse {
  /** Null for the overall board. */
  course: CourseId | null;
  page: number;
  pageSize: number;
  /** How many people are ranked (as seen by this viewer). */
  total: number;
  rows: LeaderboardRow[];
  me: LeaderboardSelf | null;
}

/** PATCH /api/me/settings. */
export const settingsSchema = z.strictObject({
  showOnLeaderboard: z.boolean(),
});
export type Settings = z.infer<typeof settingsSchema>;
