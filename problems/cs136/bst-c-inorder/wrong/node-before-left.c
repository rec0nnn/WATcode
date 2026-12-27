#include <stdbool.h>
#include <stdio.h>
#include "support.h"

// Prints each key before the smaller keys in its left subtree.
static void print_keys(const struct bst_node *t, bool *first) {
  if (t == NULL) return;
  printf(*first ? "%d" : " %d", t->key);
  *first = false;
  print_keys(t->left, first);
  print_keys(t->right, first);
}

void print_inorder(const struct bst_node *root) {
  if (root == NULL) printf("empty");
  bool first = true;
  print_keys(root, &first);
  printf("\n");
}
