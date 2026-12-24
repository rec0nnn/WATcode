#pragma once
#include <stdbool.h>
#include <stdio.h>

// A stack of pointers. Its fields are private to the module: you define struct ptr_stack in your
// file, and everyone else uses these functions. The stack never frees its items.
struct ptr_stack;

// A new empty stack. The caller must free it with ps_destroy.
struct ptr_stack *ps_create(void);

// Frees s, but not the items still in it.
void ps_destroy(struct ptr_stack *s);

// How many items s holds.
int ps_size(const struct ptr_stack *s);

// Puts item on top of s.
void ps_push(struct ptr_stack *s, void *item);

// Returns the top item of s, or NULL if s is empty.
void *ps_peek(const struct ptr_stack *s);

// Removes the top item of s and returns it, or returns NULL if s is empty.
void *ps_pop(struct ptr_stack *s);

// Calls visit(item, context) for every item of s, from the top to the bottom.
void ps_each(const struct ptr_stack *s, void (*visit)(void *item, void *context), void *context);

// Two functions to pass to ps_each. add_int adds the int that item points to to the int that
// context points to. print_word prints the string item points to after the string context points to.
static inline void add_int(void *item, void *context) {
  *(int *)context += *(const int *)item;
}
static inline void print_word(void *item, void *context) {
  printf("%s%s", (const char *)context, (const char *)item);
}
