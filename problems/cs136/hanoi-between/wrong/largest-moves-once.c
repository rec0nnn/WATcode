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

long long hanoi_between(int n, const char *from, const char *to) {
  // Large discs that are already in place never need to move.
  while (n > 0 && from[n - 1] == to[n - 1]) n--;
  if (n == 0) return 0;
  char a = from[n - 1];
  char b = to[n - 1];
  char c = third(a, b);
  // Assumes the largest disc that is out of place moves only once.
  long long once = gather(n - 1, from, c) + 1 + gather(n - 1, to, c);
  return once;
}
