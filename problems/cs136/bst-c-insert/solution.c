#include <stdlib.h>
#include "support.h"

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
  } else if (key > root->key) {
    root->right = bst_insert(root->right, key);
  }
  return root;
}
