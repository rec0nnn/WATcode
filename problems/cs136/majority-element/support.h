#pragma once
#include <stdbool.h>

// If some value appears in more than half of a[0..len-1], stores it in *out and returns true.
// Otherwise returns false and leaves *out unchanged.
// requires: len >= 0, out is a valid pointer
// time: O(len), and O(1) extra space
bool majority_element(const int a[], int len, int *out);
