#pragma once

// Returns the fewest moves that turn the arrangement from into the arrangement to. Character i of
// each is the peg ('A', 'B' or 'C') of disc i + 1, where disc 1 is the smallest.
// requires: 0 <= n <= 60; from and to have n characters
long long hanoi_between(int n, const char *from, const char *to);
