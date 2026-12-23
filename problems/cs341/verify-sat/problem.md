---
title: Check an assignment
difficulty: easy
language: cpp
topics: [np-completeness]
points: 15
order: 1
---

A formula in conjunctive normal form is a list of clauses, and a clause is a list of literals
joined by "or". The literal `k` stands for the variable `x_k` and `-k` for "not `x_k`". The
formula is true when every clause is.

Write `first_false_clause`, which takes a formula and an assignment and returns the index of
the first clause the assignment makes false, or `-1` if it satisfies the whole formula.
`value[k]` is the value of `x_k`, and `value[0]` is unused.

```cpp
// (x1 or not x2) and (x2 or x3) and (not x1 or not x3), with x1 = true, x2 = false, x3 = true
first_false_clause({{1, -2}, {2, 3}, {-1, -3}}, {false, true, false, true});
// => 2
```

A clause may repeat a literal or contain both `k` and `-k`. A clause with no literals is
always false, and a formula with no clauses is always true. Every variable in the formula has
an entry in `value`. This check takes time linear in the size of the formula, which is why
SAT is in NP.
