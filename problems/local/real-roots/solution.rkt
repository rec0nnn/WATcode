;; root-count: Num Num Num -> Nat
(define (root-count a b c)
  (local [(define discriminant (- (sqr b) (* 4 a c)))]
    (cond [(> discriminant 0) 2]
          [(= discriminant 0) 1]
          [else 0])))

(check-expect (root-count 1 0 -4) 2)
