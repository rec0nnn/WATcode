---
title: Decorated drinks
difficulty: medium
language: cpp
topics: [design-patterns]
points: 30
order: 1
---

`support.h` declares an abstract `Drink` with `cost()` (in cents) and `describe()`, two plain
drinks (`Espresso`, 250 cents, and `Tea`, 195 cents) and a `Decorator` base class that owns
the drink it wraps in `inner_`. Write three decorators in your file. Each one works out its
answer by asking the drink inside it:

| Decorator               | `cost()`                                             | `describe()`                                  |
| ----------------------- | ---------------------------------------------------- | --------------------------------------------- |
| `Milk(inner)`           | inner's cost + 60                                    | inner's, then `" with milk"`                  |
| `Syrup(inner, flavour)` | inner's cost + 45                                    | inner's, then `" with "`, flavour, `" syrup"` |
| `Large(inner)`          | inner's cost times 1.5, rounded down to a whole cent | `"large "`, then inner's                      |

Decorators can wrap any drink, including other decorators, as many times as you like, and the
order matters:

```cpp
auto d = std::make_unique<Large>(std::make_unique<Milk>(std::make_unique<Espresso>()));
show(*d);   // => large espresso with milk: 465, that is (250 + 60) * 1.5
```

Compute `Large` in whole numbers (`cost * 3 / 2`) to round down without floating point. The
constructors pass `inner` on to `Decorator`'s constructor.
