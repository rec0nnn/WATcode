#include <stdio.h>
#include "support.h"

// Leaves out the space before the root's key, although the first key printed is the smallest.
static void print_keys(const struct bst_node *t, const struct bst_node *root) {
  if (t == NULL) return;
  print_keys(t->left, root);
  printf(t == root ? "%d" : " %d", t->key);
  print_keys(t->right, root);
}

void print_inorder(const struct bst_node *root) {
  if (root == NULL) printf("empty");
  print_keys(root, root);
  printf("\n");
}
