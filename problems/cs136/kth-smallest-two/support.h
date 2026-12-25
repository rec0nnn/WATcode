#pragma once

// Returns the k-th smallest of the alen + blen elements of a and b, counting from 1.
// requires: a and b are sorted in non-decreasing order; alen, blen >= 0; 1 <= k <= alen + blen;
//           a or b may be NULL only when it is empty
int kth_of_two(const int a[], int alen, const int b[], int blen, int k);
