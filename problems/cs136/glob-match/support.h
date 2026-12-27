#pragma once
#include <stdbool.h>

// Returns true if pattern matches all of text. In pattern, '?' matches any one character and '*'
// any run of characters, including an empty one.
bool glob_match(const char *pattern, const char *text);
