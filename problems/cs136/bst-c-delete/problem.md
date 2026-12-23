---
title: Delete from a BST in C
difficulty: hard
language: c
topics: [trees]
points: 65
order: 1
---

Write `bst_delete`, which removes `key` from a binary search tree and returns the (possibly
new) root. Every node was allocated with `malloc`, and the tree owns them.

```c
//        50
//      /    \
//    30      70
//   /  \    /  \
//  20  40  60  80
t = bst_delete(t, 50);
print_preorder(t);   // => 60 30 20 40 70 80
```

Find the node holding `key`, then:

- If it has no children, or one, unlink it and let its child (or `NULL`) take its place.
- If it has two children, its place is taken by the **smallest key in its right subtree**,
  and that key is removed from the right subtree.

Either way exactly one node is freed: the tests check for memory leaks, and for reading memory
after it was freed. If `key` isn't in the tree, change nothing. An empty tree (`NULL`) stays
empty.

`support.h` gives you `struct bst_node` and the helpers the tests use (`bst_of`, which builds a
tree by inserting keys in order, `print_preorder` and `free_tree`).

Recursion makes this short: delete from the correct subtree and store what comes back as that
child.
