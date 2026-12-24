;; Takes the rest of the entry, which wraps the neighbours in one more list.
(define (neighbours v g)
  (cond [(empty? g) empty]
        [(symbol=? v (first (first g))) (rest (first g))]
        [else (neighbours v (rest g))]))

(check-expect (neighbours 'A empty) empty)
