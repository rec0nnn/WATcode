#include <algorithm>
#include "support.h"

// Always makes one rotation toward the light side, even when the heavy child leans the other
// way, so zig-zag shapes stay unbalanced.
static void update(Node *t) { t->height = 1 + std::max(height(t->left), height(t->right)); }

static Node *rotate_right(Node *z) {
  Node *y = z->left;
  z->left = y->right;
  y->right = z;
  update(z);
  update(y);
  return y;
}

static Node *rotate_left(Node *z) {
  Node *y = z->right;
  z->right = y->left;
  y->left = z;
  update(z);
  update(y);
  return y;
}

static Node *rebalance(Node *t) {
  update(t);
  const int balance = height(t->left) - height(t->right);
  if (balance > 1) return rotate_right(t);
  if (balance < -1) return rotate_left(t);
  return t;
}

Node *avl_insert(Node *root, int key) {
  if (!root) return new Node{key, 0, nullptr, nullptr};
  if (key < root->key) {
    root->left = avl_insert(root->left, key);
  } else if (key > root->key) {
    root->right = avl_insert(root->right, key);
  } else {
    return root;
  }
  return rebalance(root);
}
