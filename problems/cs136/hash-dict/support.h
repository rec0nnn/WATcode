#pragma once
#include <stdbool.h>
#include <string.h>

// A dictionary from strings to ints. Its fields are private to the module: you define struct dict
// in your file, and everyone else uses these functions.
struct dict;

// A new empty dictionary, in which a and b are the same key if same(a, b) is true. Keys that are
// the same have equal hashes. The caller must free it with dict_destroy.
struct dict *dict_create(unsigned (*hash)(const char *key),
                         bool (*same)(const char *a, const char *b));

// Frees d and everything it holds.
void dict_destroy(struct dict *d);

// How many keys d has.
int dict_size(const struct dict *d);

// Stores value for key, replacing any value it had. Keeps a copy of key, not the pointer.
void dict_set(struct dict *d, const char *key, int value);

// Stores the value of key in *value and returns true, or returns false (changing nothing) if key
// isn't in d.
bool dict_get(const struct dict *d, const char *key, int *value);

// Removes key and returns true, or returns false if it isn't in d.
bool dict_remove(struct dict *d, const char *key);

// Functions for dict_create. The first pair compares keys exactly, and counts how often in
// same_calls. The second pair takes upper and lower case letters as equal.
static int same_calls = 0;
static inline bool same_text(const char *a, const char *b) {
  same_calls++;
  return strcmp(a, b) == 0;
}
static inline unsigned hash_text(const char *key) {
  unsigned h = 2166136261u;
  for (; *key != '\0'; key++) h = (h ^ (unsigned char)*key) * 16777619u;
  return h;
}
static inline char lower_case(char c) {
  return c >= 'A' && c <= 'Z' ? (char)(c - 'A' + 'a') : c;
}
static inline bool same_any_case(const char *a, const char *b) {
  while (*a != '\0' && lower_case(*a) == lower_case(*b)) {
    a++;
    b++;
  }
  return lower_case(*a) == lower_case(*b);
}
static inline unsigned hash_any_case(const char *key) {
  unsigned h = 0;
  for (; *key != '\0'; key++) h = h * 31 + (unsigned char)lower_case(*key);
  return h;
}

// A hash that is the same for every key. It is allowed, but it makes every operation slow.
static inline unsigned hash_badly(const char *key) {
  (void)key;
  return 4294967295u;
}
