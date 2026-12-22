;; derivative: (Num -> Num) -> (Num -> Num)
(define (derivative f)
  (local [(define h 0.0001)]
    (lambda (x) (/ (- (f (+ x h)) (f (- x h))) (* 2 h)))))

(check-within ((derivative sqr) 3) 6 0.001)
