#include <stdlib.h>
#include "support.h"

// Frees the node first and only then reads its child pointer: a use after free.
struct bst_node *bst_delete(struct bst_node *root, int key) {
  if (root == NULL) return NULL;
  if (key < root->key) {
    root->left = bst_delete(root->left, key);
    return root;
  }
  if (key > root->key) {
    root->right = bst_delete(root->right, key);
    return root;
  }
  if (root->left == NULL || root->right == NULL) {
    free(root);
    return root->left != NULL ? root->left : root->right;
  }
  struct bst_node *succ = root->right;
  while (succ->left != NULL) succ = succ->left;
  root->key = succ->key;
  root->right = bst_delete(root->right, succ->key);
  return root;
}
