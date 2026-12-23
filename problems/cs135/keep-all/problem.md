---
title: Pass every test
difficulty: medium
language: isl+
topics: [functional-abstraction, lists]
points: 35
order: 9
---

Write `keep-all`, which consumes a list of predicates and a list of values, and produces the
values that satisfy **every** predicate, in their original order. With no predicates at all,
every value is kept.

```racket
(keep-all (list even? positive?) (list -2 -1 0 1 2 4))   ; => (list 2 4)
```

`filter` needs one predicate. Build it with `lambda`: it checks one value against all the
predicates, and `andmap` can do that checking.
