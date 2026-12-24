;; Uses the least common denominator and assumes the sum is then in lowest terms, which it
;; often isn't (1/6 + 1/3 = 3/6).
(define-struct frac (num den))

(define (frac-add a b)
  (make-frac (+ (* (frac-num a) (/ (lcm (frac-den a) (frac-den b)) (frac-den a)))
                (* (frac-num b) (/ (lcm (frac-den a) (frac-den b)) (frac-den b))))
             (lcm (frac-den a) (frac-den b))))

(check-expect (frac-add (make-frac 1 2) (make-frac 1 3)) (make-frac 5 6))
