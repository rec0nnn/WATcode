---
title: Merge inventories
difficulty: hard
language: bsl+
topics: [nested-lists]
points: 60
order: 5
---

Each branch of a hardware store keeps its stock as a list of two-element lists
`(list item count)`. The items are lower-case strings in strictly increasing alphabetical order
(`string<?`), so no item appears twice. A count is a non-zero integer; a negative count means
the branch has sold items it is still waiting to receive.

Write `merge-stock`, which consumes two branches' stock lists and produces the stock of both
branches together, in the same form. An item on both lists gets the sum of its two counts, and
an item whose sum is 0 is left out. Either list may be empty.

```racket
(merge-stock (list (list "bolt" 4) (list "nut" 10) (list "washer" 2))
             (list (list "clamp" 1) (list "nut" -10) (list "washer" 3)))
;; => (list (list "bolt" 4) (list "clamp" 1) (list "washer" 5))
```
