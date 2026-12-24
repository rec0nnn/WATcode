;; Never checks the sizes: its dot product stops when either list runs out, so it always
;; produces some matrix instead of false.
(define (dot u v)
  (cond [(or (empty? u) (empty? v)) 0]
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
  (rows-times a (columns b)))
