(define (derivative f)
  (local [(define h 0.1)]
    (lambda (x) (/ (- (f (+ x h)) (f x)) h))))
