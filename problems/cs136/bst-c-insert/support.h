#pragma once
#include <stdio.h>
#include <stdlib.h>

// A binary search tree node: keys in left are smaller than key, keys in right are larger.
struct bst_node {
  int key;
  struct bst_node *left;
  struct bst_node *right;
};

static inline void print_preorder_from(const struct bst_node *t, int *first) {
  if (t == NULL) return;
  printf(*first ? "%d" : " %d", t->key);
  *first = 0;
  print_preorder_from(t->left, first);
  print_preorder_from(t->right, first);
}

// Prints the keys in preorder (node, left, right), then a newline. Prints "empty" for NULL.
static inline void print_preorder(const struct bst_node *t) {
  if (t == NULL) printf("empty");
  int first = 1;
  print_preorder_from(t, &first);
  printf("\n");
}

// Frees every node of the tree.
static inline void free_tree(struct bst_node *t) {
  if (t == NULL) return;
  free_tree(t->left);
  free_tree(t->right);
  free(t);
}

// Adds key to the tree as a new leaf, unless it is already there; returns the root.
struct bst_node *bst_insert(struct bst_node *root, int key);
