;; ways: Nat -> Nat
(define (ways n)
  (cond [(<= n 1) 1]
        [else (+ (ways (- n 1)) (ways (- n 2)))]))

(check-expect (ways 3) 3)
