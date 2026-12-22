;; digit-sum: Nat -> Nat
(define (digit-sum n)
  (cond [(< n 10) n]
        [else (+ (remainder n 10) (digit-sum (quotient n 10)))]))

(check-expect (digit-sum 2025) 9)
