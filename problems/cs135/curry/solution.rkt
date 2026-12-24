;; curry: (X Y -> Z) -> (X -> (Y -> Z))
(define (curry f)
  (lambda (x)
    (lambda (y) (f x y))))

(check-expect (((curry +) 3) 4) 7)
