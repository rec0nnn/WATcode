---
title: Size of a team
difficulty: medium
language: isl
topics: [general-trees, structures]
points: 30
order: 1
---

A company's org chart is a tree in which each employee has a list of direct reports, who
can have reports of their own:

```racket
(define-struct emp (name reports))
;; An Emp is a (make-emp Str (listof Emp))
;; reports: the people who report directly to this employee
```

Write `team-size`, which consumes an `Emp` and produces how many people are in their team:
themselves plus everyone below them, at any depth.

This tree has a _list_ of children, so you need two functions that call each other: one for an
employee and one for a list of employees (or `map` and `foldr` for the list part).
