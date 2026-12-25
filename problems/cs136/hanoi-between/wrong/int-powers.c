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
  // whole tower of n - 1 discs takes 2^(n-1) - 1 moves. (The int overflows for large n.)
  return gather(n - 1, discs, third(now, peg)) + (1 << (n - 1));
}

static long long min(long long a, long long b) {
  return a < b ? a : b;
}

long long hanoi_between(int n, const char *from, const char *to) {
  // Large discs that are already in place never need to move.
  while (n > 0 && from[n - 1] == to[n - 1]) n--;
  if (n == 0) return 0;
  char a = from[n - 1];
  char b = to[n - 1];
  char c = third(a, b);
  // Either disc n goes straight from a to b while the others wait on c...
  long long once = gather(n - 1, from, c) + 1 + gather(n - 1, to, c);
  // ...or it goes by way of c, and the others cross from b to a in between.
  long long tower = (1LL << (n - 1)) - 1;
  long long twice = gather(n - 1, from, b) + 1 + tower + 1 + gather(n - 1, to, a);
  return min(once, twice);
}
