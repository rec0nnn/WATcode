#include <stdlib.h>
#include "support.h"

// Replaces a node with two children by the largest key on its left instead of the smallest
// on its right: still a valid BST, but not the shape the statement asks for.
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
    struct bst_node *child = root->left != NULL ? root->left : root->right;
    free(root);
    return child;
  }
  struct bst_node *pred = root->left;
  while (pred->right != NULL) pred = pred->right;
  root->key = pred->key;
  root->left = bst_delete(root->left, pred->key);
  return root;
}
