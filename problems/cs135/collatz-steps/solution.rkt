;; collatz-steps: Nat -> Nat
;; Requires: n >= 1
(define (collatz-steps n)
  (cond [(= n 1) 0]
        [(even? n) (+ 1 (collatz-steps (/ n 2)))]
        [else (+ 1 (collatz-steps (+ (* 3 n) 1)))]))

(check-expect (collatz-steps 1) 0)
(check-expect (collatz-steps 6) 8)
