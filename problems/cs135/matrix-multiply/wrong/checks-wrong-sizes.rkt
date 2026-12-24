;; Compares the number of rows of a with the number of columns of b, which is the wrong pair.
(define (dot u v)
  (cond [(empty? u) 0]
        [else (+ (* (first u) (first v)) (dot (rest u) (rest v)))]))

(define (firsts m)
  (cond [(empty? m) empty]
        [else (cons (first (first m)) (firsts (rest m)))]))

(define (rests m)
  (cond [(empty? m) empty]
        [else (cons (rest (first m)) (rests (rest m)))]))

(define (columns m)
  (cond [(empty? (first m)) empty]
        [else (cons (firsts m) (columns (rests m)))]))

(define (row-times r cols)
  (cond [(empty? cols) empty]
        [else (cons (dot r (first cols)) (row-times r (rest cols)))]))

(define (rows-times rows cols)
  (cond [(empty? rows) empty]
        [else (cons (row-times (first rows) cols) (rows-times (rest rows) cols))]))

(define (matrix-product a b)
  (cond [(= (length a) (length (first b))) (rows-times a (columns b))]
        [else false]))
