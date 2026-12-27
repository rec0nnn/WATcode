#include <stdlib.h>
#include "support.h"

// Sends a key that is already there to the right, so the tree holds it twice.
struct bst_node *bst_insert(struct bst_node *root, int key) {
  if (root == NULL) {
    struct bst_node *n = malloc(sizeof *n);
    if (n == NULL) abort();
    n->key = key;
    n->left = NULL;
    n->right = NULL;
    return n;
  }
  if (key < root->key) {
    root->left = bst_insert(root->left, key);
  } else {
    root->right = bst_insert(root->right, key);
  }
  return root;
}
