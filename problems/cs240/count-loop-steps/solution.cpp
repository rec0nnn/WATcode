#include "support.h"

// The pair (i, j) contributes j - i steps. For each i the distances run 0, 1, ..., n - 1 - i,
// so the total is the sum of m(m + 1) / 2 for m from 0 to n - 1, which is (n - 1) n (n + 1) / 6.
// The product is below 8 * 10^18 for n <= 2 * 10^6, so it fits before the division.
long long count_steps(long long n) {
  if (n < 2) return 0;
  return (n - 1) * n * (n + 1) / 6;
}
