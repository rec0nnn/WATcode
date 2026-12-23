;; A Graph is a (listof (list Sym (listof Sym)))
;; Each entry is a node followed by the list of nodes it has an edge to.

;; neighbours: Sym Graph -> (listof Sym)
(define (neighbours v g)
  (cond [(empty? g) empty]
        [(symbol=? v (first (first g))) (second (first g))]
        [else (neighbours v (rest g))]))

(check-expect (neighbours 'A empty) empty)
(check-expect (neighbours 'B (list (list 'A (list 'B)) (list 'B (list 'A)))) (list 'A))
