;; apply-n: (X -> X) Nat X -> X
(define (apply-n f n x)
  (cond [(zero? n) (f x)]
        [else (apply-n f (sub1 n) (f x))]))

