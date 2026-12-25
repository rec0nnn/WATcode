import { describe, expect, it } from 'vitest';
import { leaderboardChecked } from '../src/lib/leaderboardToggle.ts';

describe('leaderboardChecked', () => {
  it('shows the saved setting before any change', () => {
    expect(leaderboardChecked(true, { isPending: false, variables: undefined })).toBe(true);
    expect(leaderboardChecked(false, { isPending: false, variables: undefined })).toBe(false);
  });

  it('shows the new choice while it is being saved', () => {
    const variables = { showOnLeaderboard: false };
    expect(leaderboardChecked(true, { isPending: true, variables })).toBe(false);
  });

  it("goes back to the saved setting after that, so one account's choice never shows on another", () => {
    // The mutation remembers its last variables, even after someone else signs in.
    const variables = { showOnLeaderboard: false };
    expect(leaderboardChecked(true, { isPending: false, variables })).toBe(true);
  });
});
