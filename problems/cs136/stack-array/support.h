#pragma once
#include <stdbool.h>

#define STACK_CAPACITY 8

// A stack of at most STACK_CAPACITY ints. items[0..size-1] hold them, bottom first.
struct stack {
  int items[STACK_CAPACITY];
  int size;
};

// Makes s an empty stack.
void stack_init(struct stack *s);

// Returns true if s holds no items.
bool stack_is_empty(const struct stack *s);

// Puts x on top of s and returns true, or returns false (changing nothing) if s is full.
bool stack_push(struct stack *s, int x);

// Returns the top item of s without removing it.
// requires: s is not empty
int stack_peek(const struct stack *s);

// Removes the top item of s and returns it.
// requires: s is not empty
int stack_pop(struct stack *s);
