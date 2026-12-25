#pragma once
#include <stdio.h>
#include <stdlib.h>

struct node {
  int value;
  struct node *next;
};

// A new list holding a[0..len-1] in order. The caller owns every node.
static inline struct node *list_of(const int a[], int len) {
  struct node *first = NULL;
  for (int i = len - 1; i >= 0; i--) {
    struct node *n = malloc(sizeof *n);
    if (n == NULL) abort();
    n->value = a[i];
    n->next = first;
    first = n;
  }
  return first;
}

// Prints the values separated by spaces, then a newline. Prints "empty" for NULL.
static inline void print_list(const struct node *list) {
  if (list == NULL) printf("empty");
  for (const struct node *n = list; n != NULL; n = n->next) {
    printf(n == list ? "%d" : " %d", n->value);
  }
  printf("\n");
}

// Frees every node of the list.
static inline void free_list(struct node *list) {
  while (list != NULL) {
    struct node *next = list->next;
    free(list);
    list = next;
  }
}

// Sorts the list in non-decreasing order by relinking its nodes; returns the new first node.
// Nodes with equal values keep their order.
struct node *list_sort(struct node *list);
