#include "support.h"

int longest_run(const int a[], int len) {
  int best = 0;
  int current = 0;
  for (int i = 0; i < len; i++) {
    current = (i > 0 && a[i] == a[i - 1]) ? current + 1 : 1;
    if (current > best) best = current;
  }
  return best;
}
