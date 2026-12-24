#include "support.h"

// Runs the loops and counts: correct, but cubic. The work is kept in a volatile so the
// compiler can't replace the loops with their closed form.
long long count_steps(long long n) {
  volatile long long steps = 0;
  for (long long i = 0; i < n; i++)
    for (long long j = i; j < n; j++)
      for (long long k = 0; k < j - i; k++) steps = steps + 1;
  return steps;
}
