---
title: Install order
difficulty: medium
language: cpp
topics: [directed-graphs]
points: 30
order: 1
---

A package manager has `n` packages, numbered `0` to `n - 1`, and a list of dependencies:
`{a, b}` means package `a` must be installed before package `b`. Write `install_order`, which
returns an order of all `n` packages that installs each one after everything it depends on.
If the dependencies go round in a cycle, so that no such order exists, return an empty
vector.

```cpp
install_order(4, {{0, 2}, {1, 2}, {2, 3}});
// => {0, 1, 2, 3} or {1, 0, 2, 3}: either is accepted
```

Any valid order is accepted. `n` is between 1 and 100000 and there are at most 300000
dependencies. A dependency may be listed more than once, and `{a, a}` (a package that needs
itself) is a cycle. The tests call `install_order` through `report` in `support.h`, which
checks the order you return.

Keep a count of the uninstalled packages each package waits for, and install any package whose
count is zero; if none is left before all `n` are installed, there is a cycle.
