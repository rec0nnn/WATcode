#pragma once

// Prints the fewest moves that bring n discs from peg from to peg to, one per line, as
// "disc 1: A -> C". Returns how many moves that took.
// requires: 0 <= n <= 10; from and to are different, and each is 'A', 'B' or 'C'
int hanoi(int n, char from, char to);
