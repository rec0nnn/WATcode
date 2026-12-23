---
title: Sort by length
difficulty: easy
language: isl+
topics: [functional-abstraction]
points: 10
order: 7
---

Write `sort-by-length`, which consumes a list of strings and produces them sorted from
shortest to longest. No two strings in the list have the same length.

ISL+ has a built-in `(sort lst less-than?)`. You need a comparison that isn't built in, and
`lambda` lets you write it right where you use it.
