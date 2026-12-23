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

static inline void print_preorder_from(const struct bst_node *t, int *first) {
  if (t == NULL) return;
  printf(*first ? "%d" : " %d", t->key);
  *first = 0;
  print_preorder_from(t->left, first);
  print_preorder_from(t->right, first);
}

// Prints the keys in preorder (node, left, right), then a newline. Prints "empty" for NULL.
static inline void print_preorder(const struct bst_node *t) {
  if (t == NULL) printf("empty");
  int first = 1;
  print_preorder_from(t, &first);
  printf("\n");
}

// Frees every node of the tree.
static inline void free_tree(struct bst_node *t) {
  if (t == NULL) return;
  free_tree(t->left);
  free_tree(t->right);
  free(t);
}

// Removes key from the tree, if it is there, freeing one node; returns the new root.
struct bst_node *bst_delete(struct bst_node *root, int key);
