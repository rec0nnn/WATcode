#pragma once
#include <stdbool.h>

// Splits total seconds into *hours, *minutes (0 to 59) and *seconds (0 to 59) and returns true.
// Returns false, storing nothing, if total is negative or any pointer is NULL.
bool split_seconds(int total, int *hours, int *minutes, int *seconds);
