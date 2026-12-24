#pragma once

// Returns a[i] + a[i+1] + ... + a[j-1], or 0 when i equals j.
// requires: 0 <= i <= j <= the length of a
int sum_slice(const int a[], int i, int j);
