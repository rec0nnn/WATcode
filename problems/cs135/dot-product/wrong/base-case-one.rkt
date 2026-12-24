;; Produces 1 for empty lists, as if this were a product instead of a sum.
(define (dot a b)
  (cond [(empty? a) 1]
        [else (+ (* (first a) (first b))
                 (dot (rest a) (rest b)))]))
