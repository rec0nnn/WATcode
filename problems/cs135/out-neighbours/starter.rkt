;; A Graph is a (listof (list Sym (listof Sym)))
;; Each entry is a node followed by the list of nodes it has an edge to.

;; (neighbours v g) produces the nodes that v has an edge to in g.
;; neighbours: Sym Graph -> (listof Sym)
(define (neighbours v g)
  empty)

(check-expect (neighbours 'A empty) empty)
