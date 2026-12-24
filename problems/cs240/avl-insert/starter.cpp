#include <algorithm>
#include "support.h"

// A plain binary search tree insert: it keeps heights but never rebalances. Add the rotations.
Node *avl_insert(Node *root, int key) {
  if (!root) return new Node{key, 0, nullptr, nullptr};
  if (key < root->key) {
    root->left = avl_insert(root->left, key);
  } else if (key > root->key) {
    root->right = avl_insert(root->right, key);
  }
  root->height = 1 + std::max(height(root->left), height(root->right));
  return root;
}
