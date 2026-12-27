#include <stdlib.h>
#include "support.h"

// Allocates the node before looking, and forgets to free it when the key is already there.
struct bst_node *bst_insert(struct bst_node *root, int key) {
  struct bst_node *n = malloc(sizeof *n);
  if (n == NULL) abort();
  n->key = key;
  n->left = NULL;
  n->right = NULL;
  struct bst_node **link = &root;
  while (*link != NULL) {
    if (key == (*link)->key) return root;
    link = key < (*link)->key ? &(*link)->left : &(*link)->right;
  }
  *link = n;
  return root;
}
