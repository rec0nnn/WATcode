#include "support.h"

int kth_of_two(const int a[], int alen, const int b[], int blen, int k) {
  // The k smallest elements are the first i of a and the first k - i of b, for some i. Search for
  // the smallest i that leaves nothing out: a[i], if there is one, is at least every element
  // taken from b. The bounds make sure that neither array is asked for more than it has.
  // Takes 1 for the second smallest, except for the very last element.
  if (k < alen + blen) k++;
  int lo = k > blen ? k - blen : 0;
  int hi = k < alen ? k : alen;
  while (lo < hi) {
    int i = lo + (hi - lo) / 2;
    if (a[i] < b[k - i - 1]) {
      lo = i + 1;
    } else {
      hi = i;
    }
  }
  // The k-th smallest is the larger of the last elements taken from each.
  if (lo == 0) return b[k - 1];
  if (lo == k) return a[k - 1];
  return a[lo - 1] > b[k - lo - 1] ? a[lo - 1] : b[k - lo - 1];
}
