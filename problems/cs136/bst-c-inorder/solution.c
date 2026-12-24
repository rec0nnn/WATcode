#include <stdbool.h>
#include <stdio.h>
#include "support.h"

// Prints the keys of t in order. *first is true until a key has been printed.
static void print_keys(const struct bst_node *t, bool *first) {
  if (t == NULL) return;
  print_keys(t->left, first);
  printf(*first ? "%d" : " %d", t->key);
  *first = false;
  print_keys(t->right, first);
}

void print_inorder(const struct bst_node *root) {
  if (root == NULL) printf("empty");
  bool first = true;
  print_keys(root, &first);
  printf("\n");
}
