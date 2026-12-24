#include <stdbool.h>
#include <stdlib.h>
#include "support.h"

// Starts crossing out at p * p for every prime p, which overflows once p passes 46340.
int count_primes(int n) {
  if (n <= 2) return 0;
  bool *composite = calloc((size_t)n, sizeof *composite);
  if (composite == NULL) abort();
  int count = 0;
  for (int p = 2; p < n; p++) {
    if (composite[p]) continue;
    count++;
    for (int k = p * p; k < n; k += p) composite[k] = true;
  }
  free(composite);
  return count;
}
