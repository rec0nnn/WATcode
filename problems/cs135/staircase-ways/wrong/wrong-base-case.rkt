(define (ways n)
  (cond [(<= n 1) n]
        [else (+ (ways (- n 1)) (ways (- n 2)))]))
