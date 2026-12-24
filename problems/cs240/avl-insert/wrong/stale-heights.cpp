#include <algorithm>
#include "support.h"

// The rotations relink the nodes but never recompute the heights of the two nodes that moved,
// so later balance checks use stale heights.
static void update(Node *t) { t->height = 1 + std::max(height(t->left), height(t->right)); }

static Node *rotate_right(Node *z) {
  Node *y = z->left;
  z->left = y->right;
  y->right = z;
  return y;
}

static Node *rotate_left(Node *z) {
  Node *y = z->right;
  z->right = y->left;
  y->left = z;
  return y;
}

static Node *rebalance(Node *t) {
  update(t);
  const int balance = height(t->left) - height(t->right);
  if (balance > 1) {
    if (height(t->left->left) < height(t->left->right)) t->left = rotate_left(t->left);
    return rotate_right(t);
  }
  if (balance < -1) {
    if (height(t->right->right) < height(t->right->left)) t->right = rotate_right(t->right);
    return rotate_left(t);
  }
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
