#include "support.h"

// Correct, but walks over every copy after finding one, which is O(n) when there are many.
int count_sorted(const int a[], int len, int x) {
  int lo = 0;
  int hi = len - 1;
  while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (a[mid] < x) {
      lo = mid + 1;
    } else if (a[mid] > x) {
      hi = mid - 1;
    } else {
      int first = mid;
      int last = mid;
      while (first > 0 && a[first - 1] == x) first--;
      while (last < len - 1 && a[last + 1] == x) last++;
      return last - first + 1;
    }
  }
  return 0;
}
