#include "support.h"

// The peg that is neither a nor b.
static char third(char a, char b) {
  return (char)('A' + 'B' + 'C' - a - b);
}

// The fewest moves that bring the n smallest discs of an arrangement together on one peg. Moves
// can be undone, so this is also the fewest that lead from that peg to the arrangement.
static long long gather(int n, const char *discs, char peg) {
  if (n == 0) return 0;
  char now = discs[n - 1];
  if (now == peg) return gather(n - 1, discs, peg);
  // The smaller discs wait on the third peg, disc n moves, and all of them follow it. Moving a
  // whole tower of n - 1 discs takes 2^(n-1) - 1 moves.
  return gather(n - 1, discs, third(now, peg)) + (1LL << (n - 1));
}

static long long min(long long a, long long b) {
  return a < b ? a : b;
}

long long hanoi_between(int n, const char *from, const char *to) {
  // Always stacks every disc on one peg on the way, choosing the best peg for it.
  long long by_a = gather(n, from, 'A') + gather(n, to, 'A');
  long long by_b = gather(n, from, 'B') + gather(n, to, 'B');
  long long by_c = gather(n, from, 'C') + gather(n, to, 'C');
  return min(by_a, min(by_b, by_c));
}
