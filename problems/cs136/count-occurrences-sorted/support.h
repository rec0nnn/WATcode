#pragma once

// Returns how many of a[0..len-1] are equal to x, in O(log len) time.
// requires: a[0..len-1] is sorted in non-decreasing order; a may be NULL only when len is 0
int count_sorted(const int a[], int len, int x);
