---
title: Closed intervals
difficulty: easy
language: cpp
topics: [classes]
points: 15
order: 1
---

`support.h` declares a class `Interval` for a closed range of integers `[lo, hi]`. Write its
constructor and three methods in your file:

- `Interval(int a, int b)`: the interval between `a` and `b`, whichever order they come in,
  so `Interval{5, 1}` is `[1, 5]`.
- `int length() const`: `hi - lo`. A single point has length 0.
- `bool contains(int x) const`: whether `lo <= x <= hi` (both ends are included).
- `bool overlaps(const Interval &other) const`: whether the two share at least one integer.
  Touching at an end counts: `[1, 3]` and `[3, 8]` overlap.

```cpp
const Interval a{5, 1};
a.length();                    // => 4
a.contains(5);                 // => true
a.overlaps(Interval{6, 9});    // => false
```

The methods are `const`, so they work on a `const Interval` and must not change it. `lo()`
and `hi()` are already written for you.
