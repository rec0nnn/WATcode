#include <stdbool.h>
#include <stdlib.h>
#include "support.h"

int count_primes(int n) {
  if (n <= 2) return 0;
  // composite[k] becomes true once k is known to be a multiple of a smaller prime.
  bool *composite = calloc((size_t)n, sizeof *composite);
  if (composite == NULL) abort();
  int count = 0;
  for (int p = 2; p < n; p++) {
    if (composite[p]) continue;
    count++;
    // Smaller multiples of p have a smaller prime factor, so start at p * p. Comparing p with
    // (n - 1) / p first keeps p * p from overflowing.
    if (p > (n - 1) / p) continue;
    for (int k = p * p; k < n; k += p) composite[k] = true;
  }
  free(composite);
  return count;
}
