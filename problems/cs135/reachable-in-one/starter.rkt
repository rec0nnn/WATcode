;; A Graph is a (listof (list Sym (listof Sym)))
;; Each entry is a node followed by the list of nodes it has an edge to.

;; (two-steps v g) produces the nodes reachable from v in g by exactly two edges,
;; without repeats, in the order they are first reached.
;; two-steps: Sym Graph -> (listof Sym)
(define (two-steps v g)
  empty)

(check-expect (two-steps 'A empty) empty)
