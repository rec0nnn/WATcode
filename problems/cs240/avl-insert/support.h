#pragma once
#include <iostream>
#include <vector>

// A node of an AVL tree. height is 0 for a leaf; an empty tree has height -1.
struct Node {
  int key;
  int height;
  Node *left;
  Node *right;
};

inline int height(const Node *t) { return t ? t->height : -1; }

// Inserts key into the AVL tree rooted at root, rebalancing on the way up, and returns the
// new root. Make new nodes with new Node{key, 0, nullptr, nullptr}. A key already in the tree
// leaves it unchanged.
Node *avl_insert(Node *root, int key);

inline Node *build_avl(const std::vector<int> &keys) {
  Node *root = nullptr;
  for (int k : keys) root = avl_insert(root, k);
  return root;
}

inline void print_preorder_from(const Node *t, bool &first) {
  if (!t) return;
  std::cout << (first ? "" : " ") << t->key;
  first = false;
  print_preorder_from(t->left, first);
  print_preorder_from(t->right, first);
}

// Prints the keys in preorder (node, left subtree, right subtree), then a newline.
inline void print_preorder(const Node *t) {
  bool first = true;
  print_preorder_from(t, first);
  std::cout << "\n";
}

// A number that depends on every key and its place in preorder, to compare large trees.
inline unsigned long long preorder_checksum(const Node *t, unsigned long long acc = 0) {
  if (!t) return acc * 31 + 7;
  acc = acc * 1000003 + static_cast<unsigned long long>(static_cast<long long>(t->key));
  return preorder_checksum(t->right, preorder_checksum(t->left, acc));
}

inline void free_tree(Node *t) {
  if (!t) return;
  free_tree(t->left);
  free_tree(t->right);
  delete t;
}
