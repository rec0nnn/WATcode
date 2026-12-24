---
title: Find a route
difficulty: hard
language: isl
topics: [graphs]
points: 55
order: 2
---

A directed graph is stored as an adjacency list:

```racket
;; A Graph is a (listof (list Sym (listof Sym)))
;; Each entry is a node followed by the list of nodes it has an edge to.
;; Every node has exactly one entry, including every node that appears in a neighbour list.
```

A route from `start` to `end` is a list of nodes that begins with `start`, ends with `end`,
follows an edge from each node to the next, and never visits a node twice. The route from a
node to itself is just that node.

Write `find-route`, which consumes two nodes `start` and `end` of a graph and the graph, and
produces a route from `start` to `end`, or `false` if there is none. If there are several
routes, produce the one that prefers earlier-listed edges: at the first place where two routes
differ, the one whose next node comes earlier in the current node's neighbour list wins.
The graph may have cycles.

```racket
(find-route 'A 'D (list (list 'A (list 'B 'C))
                        (list 'B (list 'A 'E))
                        (list 'C (list 'D))
                        (list 'D empty)
                        (list 'E (list 'B))))
;; => (list 'A 'C 'D)
```
