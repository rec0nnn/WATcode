(define (squash lon)
  (cond [(empty? lon) empty]
        [(empty? (rest lon)) empty]
        [(= (first lon) (second lon)) (squash (rest lon))]
        [else (cons (first lon) (squash (rest lon)))]))
