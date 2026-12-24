#include <stdbool.h>
#include <stddef.h>
#include "support.h"

bool bst_contains(const struct bst_node *root, int key) {
  const struct bst_node *n = root;
  while (n != NULL) {
    if (key == n->key) return true;
    n = key < n->key ? n->left : n->right;
  }
  return false;
}
