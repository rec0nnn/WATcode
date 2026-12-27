#pragma once

// Returns the index i with a[i] == x, or -1 if no element equals x.
// requires: a[0..len-1] is in strictly increasing order, len >= 0
// time: O(log len)
int binary_search(const int a[], int len, int x);
