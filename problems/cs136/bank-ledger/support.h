#pragma once

// Reads deposit, withdraw and balance commands from stdin until end of input, starting from
// a balance of 0; prints a line for each balance command and refused withdrawal, then the
// final balance.
void run_ledger(void);
