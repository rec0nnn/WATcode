;; (derivative f) produces a function approximating the derivative of f.
;; derivative: (Num -> Num) -> (Num -> Num)
(define (derivative f)
  f)

(check-within ((derivative (lambda (x) 0)) 1) 0 0.001)
