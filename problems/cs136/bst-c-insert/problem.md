---
title: BST insert in C
difficulty: easy
language: c
topics: [trees]
points: 15
order: 2
---

Write `bst_insert`, which adds `key` to a binary search tree and returns the root of the tree.

```c
//      50              50
//     /  \    =>      /  \
//   30    70        30    70
//                     \
//                      40
t = bst_insert(t, 40);
print_preorder(t);   // => 50 30 40 70
```

The new key goes into a new leaf, allocated with `malloc`: from the root, go left when `key` is
smaller and right when it is larger, until there is no node. Don't move the nodes that are already
there. If `key` is already in the tree, change nothing and allocate nothing.

Inserting into an empty tree (`NULL`) returns the new node, which is then the root. The tree owns
its nodes, and the tests check for memory leaks. You may assume `malloc` never fails.

`support.h` gives you `struct bst_node` and the helpers the tests use (`print_preorder` and
`free_tree`).
