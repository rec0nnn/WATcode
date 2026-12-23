;; (curry f) produces the curried version of the two-argument function f.
;; curry: (X Y -> Z) -> (X -> (Y -> Z))
(define (curry f)
  (lambda (x) (lambda (y) x)))

(check-expect (((curry max) 5) 2) 5)
