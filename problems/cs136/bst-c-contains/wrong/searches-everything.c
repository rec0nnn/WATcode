#include <stdbool.h>
#include <stddef.h>
#include "support.h"

// Ignores the order of the keys and visits every node, which is too slow on a large tree.
bool bst_contains(const struct bst_node *root, int key) {
  if (root == NULL) return false;
  return root->key == key || bst_contains(root->left, key) || bst_contains(root->right, key);
}
