---
title: 2D vector operators
difficulty: easy
language: cpp
topics: [operator-overloading]
points: 10
order: 1
---

`support.h` declares a struct `Vec2` with two `double` fields, `x` and `y`. Write its five
operators in your file:

- `a + b` and `a - b`: add or subtract the two vectors component by component.
- `-v`: the vector pointing the other way.
- `v * k` and `k * v`: scale both components by the number `k`. Both orders must work.

```cpp
const Vec2 a{3, 1}, b{1, 2};
print(a - b);          // => (2, -1)
print(2 * a + -b);     // => (5, 0)
```

None of the operators change their operands. `print(v)` (in `support.h`) prints a vector.
