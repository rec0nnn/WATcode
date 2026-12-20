;; apply-n: (X -> X) Nat X -> X
(define (apply-n f n x)
  (cond [(zero? n) x]
        [else (apply-n f (sub1 n) (f x))]))

(check-expect (apply-n add1 0 10) 10)
(check-expect (apply-n add1 3 10) 13)
