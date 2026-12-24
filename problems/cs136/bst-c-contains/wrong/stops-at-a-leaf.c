#include <stdbool.h>
#include <stddef.h>
#include "support.h"

// Leaves the loop on reaching a leaf, without comparing the leaf's own key.
bool bst_contains(const struct bst_node *root, int key) {
  const struct bst_node *n = root;
  while (n != NULL && (n->left != NULL || n->right != NULL)) {
    if (key == n->key) return true;
    n = key < n->key ? n->left : n->right;
  }
  return false;
}
