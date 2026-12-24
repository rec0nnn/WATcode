;; Builds the product one column of b at a time, so each result row is really a column.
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

;; col dotted with every row of a
(define (col-times col rows)
  (cond [(empty? rows) empty]
        [else (cons (dot (first rows) col) (col-times col (rest rows)))]))

(define (cols-times cols rows)
  (cond [(empty? cols) empty]
        [else (cons (col-times (first cols) rows) (cols-times (rest cols) rows))]))

(define (matrix-product a b)
  (cond [(= (length (first a)) (length b)) (cols-times (columns b) a)]
        [else false]))
