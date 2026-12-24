#pragma once
#include <stdlib.h>
#include <string.h>

// A malloc'd copy of s, exactly strlen(s) + 1 bytes, so reading past its end is caught.
// The caller frees it.
static inline char *heap_string(const char *s) {
  size_t len = strlen(s);
  char *copy = malloc(len + 1);
  if (copy == NULL) abort();
  memcpy(copy, s, len + 1);
  return copy;
}

// Returns the smallest index at which needle appears in haystack, or -1 if it doesn't.
// The empty needle appears at index 0.
// requires: haystack and needle are valid strings of at most 100,000 characters
int str_find(const char *haystack, const char *needle);
