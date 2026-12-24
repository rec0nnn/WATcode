#include <stdbool.h>
#include "support.h"

// Correct, but tests every number on its own.
static bool is_prime(int k) {
  if (k < 2) return false;
  if (k % 2 == 0) return k == 2;
  for (int d = 3; d <= k / d; d += 2) {
    if (k % d == 0) return false;
  }
  return true;
}

int count_primes(int n) {
  int count = 0;
  for (int k = 2; k < n; k++) {
    if (is_prime(k)) count++;
  }
  return count;
}
