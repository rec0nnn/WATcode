#pragma once
#include <stdbool.h>

// A dictionary from strings to ints. Its fields are private to the module: you define struct dict
// in your file, and everyone else uses these functions.
struct dict;

// A new empty dictionary. The caller must free it with dict_destroy.
struct dict *dict_create(void);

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
