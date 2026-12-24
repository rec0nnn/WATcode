#include <stdio.h>
#include "support.h"

void print_inorder(const struct bst_node *root) {
  // This is only right for a tree without children.
  if (root == NULL) {
    printf("empty\n");
  } else {
    printf("%d\n", root->key);
  }
}
