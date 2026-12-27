#pragma once

// Returns how many of a[0..len-1] are greater than t.
// requires: len >= 0; a may be NULL only when len is 0
int count_above(const int a[], int len, int t);
