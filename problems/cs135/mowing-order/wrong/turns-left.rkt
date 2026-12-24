;; Mows the top row and then rotates the rest the wrong way, as if the mower turned left.
(define (firsts grid)
  (cond [(empty? grid) empty]
        [else (cons (first (first grid)) (firsts (rest grid)))]))

(define (rests grid)
  (cond [(empty? grid) empty]
        [else (cons (rest (first grid)) (rests (rest grid)))]))

(define (transpose grid)
  (cond [(empty? (first grid)) empty]
        [else (cons (firsts grid) (transpose (rests grid)))]))

(define (turn grid)
  (transpose (reverse grid)))

(define (mow-order field)
  (cond [(empty? field) empty]
        [(empty? (rest field)) (first field)]
        [else (append (first field) (mow-order (turn (rest field))))]))
