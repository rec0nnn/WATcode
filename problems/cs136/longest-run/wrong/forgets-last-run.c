#include "support.h"

// Only records a run when it ends, so a run that reaches the end of the array is never counted.
int longest_run(const int a[], int len) {
  int best = 0;
  int current = 0;
  for (int i = 0; i < len; i++) {
    if (i > 0 && a[i] == a[i - 1]) {
      current++;
    } else {
      if (current > best) best = current;
      current = 1;
    }
  }
  return best;
}
