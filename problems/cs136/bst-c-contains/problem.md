---
title: Search a BST
difficulty: medium
language: c
topics: [trees]
points: 25
order: 3
---

Write `bst_contains`, which returns whether `key` is in a binary search tree.

```c
//        50
//      /    \
//    30      70
//      \
//      40
bst_contains(t, 40);   // => true
bst_contains(t, 60);   // => false
```

Use a loop, not recursion. The tree may be very lopsided: one test uses a chain of 100000 nodes.
Look only at the nodes on the path from the root to where `key` belongs, because the tests search
large trees many times. The empty tree (`NULL`) contains nothing. Don't change the tree.

`support.h` gives you `struct bst_node` and the helpers the tests use (`bst_of`, which builds a
tree by inserting keys in order, and `free_tree`).
