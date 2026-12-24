---
title: Two steps away
difficulty: medium
language: isl
topics: [graphs]
points: 30
order: 2
---

A directed graph is stored as an adjacency list:

```racket
;; A Graph is a (listof (list Sym (listof Sym)))
;; Each entry is a node followed by the list of nodes it has an edge to.
;; Every node has exactly one entry.
```

Write `two-steps`, which consumes a node `v` and a `Graph` and produces every node you can
reach from `v` by following exactly two edges, each node only once. List them in the order they
are first reached: go through `v`'s neighbours in order and, for each one, through its
neighbours in order. A node counts even if it is also one edge away, or is `v` itself. If `v`
has no entry in the graph, produce `empty`.

```racket
(two-steps 'A (list (list 'A (list 'B 'C))
                    (list 'B (list 'D 'A))
                    (list 'C (list 'D 'E))
                    (list 'D empty)
                    (list 'E empty)))
;; => (list 'D 'A 'E)
```

Keep the nodes found so far in a list, and add a node only if it isn't there yet.
