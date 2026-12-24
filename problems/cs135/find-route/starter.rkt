;; A Graph is a (listof (list Sym (listof Sym)))
;; Each entry is a node followed by the list of nodes it has an edge to.

;; (find-route start end g) produces a route from start to end in g, preferring
;;   earlier-listed edges, or false if there is none.
;; find-route: Sym Sym Graph -> (anyof (listof Sym) false)
(define (find-route start end g)
  false)

(check-expect (find-route 'A 'B (list (list 'A empty) (list 'B empty))) false)
