---
title: Print in order
difficulty: medium
language: c
topics: [trees]
points: 30
order: 4
---

Write `print_inorder`, which prints the keys of a binary search tree in increasing order on one
line, separated by single spaces.

```c
//        50
//      /    \
//    30      70
//      \
//      40
print_inorder(t);   // => 30 40 50 70
```

End the line with a newline, and print no space before the first key. For an empty tree (`NULL`),
print `empty` and a newline. Don't change the tree, and don't copy the keys into an array.

`support.h` gives you `struct bst_node` and the helpers the tests use (`bst_of`, which builds a
tree by inserting keys in order, and `free_tree`).

A recursive helper can print the keys, leaving the newline and the empty tree to `print_inorder`.
