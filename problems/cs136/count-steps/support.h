#pragma once

// How many elements a search from the front looks at: up to and including x, or all of them if
// x isn't there.
// requires: a[0..len-1] is in increasing order; a may be NULL only when len is 0
int linear_steps(const int a[], int len, int x);

// How many elements binary search looks at before it finds x or runs out of range.
// requires: a[0..len-1] is in increasing order; a may be NULL only when len is 0
int binary_steps(const int a[], int len, int x);
