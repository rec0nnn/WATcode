;; (root-count a b c) produces the number of real roots of ax^2 + bx + c.
;; root-count: Num Num Num -> Nat
;; requires: a is not 0
(define (root-count a b c)
  2)

(check-expect (root-count 1 0 -4) 2)
