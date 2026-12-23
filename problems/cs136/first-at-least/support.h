#pragma once

// Returns the smallest index i with a[i] >= x, or len if every element is less than x.
// requires: a[0..len-1] is sorted in non-decreasing order, len >= 0
// time: O(log len)
int first_at_least(const int a[], int len, int x);
