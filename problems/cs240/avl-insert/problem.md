---
title: AVL insert
difficulty: medium
language: cpp
topics: [bst-avl]
points: 35
order: 1
---

`support.h` declares an AVL tree `Node` that stores its own height (a leaf has height 0, an
empty tree -1). Write `avl_insert`, which inserts `key` into the tree rooted at `root` and
returns the new root. Insert as in a binary search tree, then on the way back up restore the
AVL condition: at every node the heights of the two subtrees differ by at most 1.

```cpp
Node *t = build_avl({5, 2, 8, 1, 3, 4});   // inserts the keys in this order
print_preorder(t);
// => 3 2 1 5 4 8: inserting 4 left 5 too heavy on the left, through 2's right side
```

Fix an imbalance with the rotation the shape needs: a single rotation when the heavy child
leans the same way as its parent, and a double rotation when it leans the other way. Keep
every node's `height` correct after each insert. Inserting a key that is already in the tree
changes nothing. There are at most 10^6 inserts, with keys between -10^9 and 10^9.

Write a helper that rebalances one node and returns the root of its subtree, and call it on
each node of the insertion path as the recursion returns.
