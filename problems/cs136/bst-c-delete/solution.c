#include <stdlib.h>
#include "support.h"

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
    // Save the child before freeing: root's fields are gone after free.
    struct bst_node *child = root->left != NULL ? root->left : root->right;
    free(root);
    return child;
  }
  // Two children: take the successor's key, then delete the successor (it has no left child).
  struct bst_node *succ = root->right;
  while (succ->left != NULL) succ = succ->left;
  root->key = succ->key;
  root->right = bst_delete(root->right, succ->key);
  return root;
}
