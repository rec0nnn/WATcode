;; Stops one column early: it treats a row with one item left as already used up.
(define (firsts grid)
  (cond [(empty? grid) empty]
        [else (cons (first (first grid)) (firsts (rest grid)))]))

(define (rests grid)
  (cond [(empty? grid) empty]
        [else (cons (rest (first grid)) (rests (rest grid)))]))

(define (transpose grid)
  (cond [(empty? grid) empty]
        [(empty? (rest (first grid))) empty]
        [else (cons (firsts grid) (transpose (rests grid)))]))

(check-expect (transpose empty) empty)
