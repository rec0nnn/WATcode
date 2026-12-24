#pragma once
#include <stdio.h>
#include <stdlib.h>

// A binary search tree node: keys in left are smaller than key, keys in right are larger.
struct bst_node {
  int key;
  struct bst_node *left;
  struct bst_node *right;
};

// Inserts key into the tree (ignoring a key already there); returns the root.
static inline struct bst_node *bst_insert(struct bst_node *root, int key) {
  if (root == NULL) {
    struct bst_node *n = malloc(sizeof *n);
    if (n == NULL) abort();
    n->key = key;
    n->left = NULL;
    n->right = NULL;
    return n;
  }
  if (key < root->key) root->left = bst_insert(root->left, key);
  if (key > root->key) root->right = bst_insert(root->right, key);
  return root;
}

// A new tree made by inserting keys[0..len-1] in order. The caller owns every node.
static inline struct bst_node *bst_of(const int keys[], int len) {
  struct bst_node *root = NULL;
  for (int i = 0; i < len; i++) root = bst_insert(root, keys[i]);
  return root;
}

// Frees every node of the tree.
static inline void free_tree(struct bst_node *t) {
  if (t == NULL) return;
  free_tree(t->left);
  free_tree(t->right);
  free(t);
}

// Prints the keys in increasing order, separated by single spaces, then a newline. Prints
// "empty" and a newline for an empty tree.
void print_inorder(const struct bst_node *root);
