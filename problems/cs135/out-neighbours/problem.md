---
title: Neighbours of a node
difficulty: easy
language: isl
topics: [graphs]
points: 10
order: 1
---

A directed graph is stored as an adjacency list:

```racket
;; A Graph is a (listof (list Sym (listof Sym)))
;; Each entry is a node followed by the list of nodes it has an edge to.
;; Every node has exactly one entry.
```

Write `neighbours`, which consumes a symbol `v` and a `Graph` and produces the list of nodes
that `v` has an edge to, in the order the graph lists them. If `v` has no entry in the graph,
produce `empty`.

```racket
(neighbours 'A (list (list 'A (list 'B 'C))
                     (list 'B empty)
                     (list 'C (list 'A))))
;; => (list 'B 'C)
```

Each entry is a two-element list, so its neighbours are its `second`, not its `rest`.
