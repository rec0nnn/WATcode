#include <stdbool.h>
#include <stdlib.h>
#include "support.h"

// Counts the primes up to and including n.
int count_primes(int n) {
  if (n < 2) return 0;
  bool *composite = calloc((size_t)n + 1, sizeof *composite);
  if (composite == NULL) abort();
  int count = 0;
  for (int p = 2; p <= n; p++) {
    if (composite[p]) continue;
    count++;
    if (p > n / p) continue;
    for (int k = p * p; k <= n; k += p) composite[k] = true;
  }
  free(composite);
  return count;
}
