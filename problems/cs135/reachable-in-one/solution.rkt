;; A Graph is a (listof (list Sym (listof Sym)))
;; Each entry is a node followed by the list of nodes it has an edge to.

;; (neighbours v g) produces the nodes v has an edge to, or empty if v has no entry.
;; neighbours: Sym Graph -> (listof Sym)
(define (neighbours v g)
  (cond [(empty? g) empty]
        [(symbol=? v (first (first g))) (second (first g))]
        [else (neighbours v (rest g))]))

;; (add-new nodes found) adds each of nodes that isn't in found to the end of found.
;; add-new: (listof Sym) (listof Sym) -> (listof Sym)
(define (add-new nodes found)
  (cond [(empty? nodes) found]
        [(member? (first nodes) found) (add-new (rest nodes) found)]
        [else (add-new (rest nodes) (append found (list (first nodes))))]))

;; (collect mids g found) adds the neighbours of each node in mids to found.
;; collect: (listof Sym) Graph (listof Sym) -> (listof Sym)
(define (collect mids g found)
  (cond [(empty? mids) found]
        [else (collect (rest mids) g (add-new (neighbours (first mids) g) found))]))

;; two-steps: Sym Graph -> (listof Sym)
(define (two-steps v g)
  (collect (neighbours v g) g empty))

(define example (list (list 'A (list 'B 'C))
                      (list 'B (list 'D 'A))
                      (list 'C (list 'D 'E))
                      (list 'D empty)
                      (list 'E empty)))

(check-expect (add-new (list 'x 'y) (list 'y)) (list 'y 'x))
(check-expect (two-steps 'A empty) empty)
(check-expect (two-steps 'A example) (list 'D 'A 'E))
