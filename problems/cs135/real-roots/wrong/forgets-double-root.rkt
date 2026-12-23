(define (root-count a b c)
  (local [(define discriminant (- (sqr b) (* 4 a c)))]
    (cond [(> discriminant 0) 2]
          [else 0])))
