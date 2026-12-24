#pragma once

// Returns the length of the longest stretch of equal neighbouring elements in a[0..len-1].
// requires: len >= 0, and a points to at least len integers (a may be NULL when len is 0)
int longest_run(const int a[], int len);
