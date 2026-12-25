#pragma once

// Returns the smallest positive integer that is not in a[0..len-1]. May change a.
// requires: len >= 0; a may be NULL only when len is 0
int first_missing(int a[], int len);
