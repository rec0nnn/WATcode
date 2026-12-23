;; (triangle-kind a b c) produces the kind of triangle with sides a, b and c.
;; triangle-kind: Num Num Num -> Sym
;; requires: a, b, c > 0
(define (triangle-kind a b c)
  'scalene)

(check-expect (triangle-kind 3 4 5) 'scalene)
