---
title: Skip list insert
difficulty: medium
language: cpp
topics: [skip-lists]
points: 30
order: 1
---

`support.h` declares a skip list whose towers are `SkipNode`s, linked on every level, after a
sentinel `head`. Usually a coin decides how tall a new tower is; here the height is given.
Write `skip_insert`, which adds `key` to `list` with a tower of `height` levels, keeping every
level sorted from smallest to largest key.

```cpp
SkipList list;
skip_insert(list, 5, 1);
skip_insert(list, 2, 3);
skip_insert(list, 9, 2);
skip_insert(list, 7, 1);
skip_insert(list, 4, 2);
print_levels(list);
// => 2: 2
//    1: 2 4 9
//    0: 2 4 5 7 9
```

If `key` is already in the list, change nothing, even if `height` is different. Otherwise, the
head is as tall as the tallest tower: when the new tower is taller, grow `head.next` before
linking it in, so that the head starts the new levels. Keys are between -10^9 and 10^9, heights
between 1 and 30, and there are at most 2 * 10^5 inserts, so each insert must take the usual
expected O(log n) steps.

Walk down from the top level, remembering on each level the last tower before `key`, then
link the new tower in after those towers.
