import type { Settings } from '@rp/shared';

/**
 * What the "On leaderboard" checkbox shows: the new choice while it is being saved, and the
 * account's saved setting the rest of the time. A mutation keeps its last variables until the
 * page reloads, so reading them any longer would show one account's choice to the next.
 */
export function leaderboardChecked(
  saved: boolean,
  update: { isPending: boolean; variables: Settings | undefined },
): boolean {
  return update.isPending ? (update.variables?.showOnLeaderboard ?? saved) : saved;
}
