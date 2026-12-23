(define (digit-sum n)
  (cond [(< n 10) 0]
        [else (+ (remainder n 10) (digit-sum (quotient n 10)))]))
