;; curry: (X Y -> Z) -> (X -> (Y -> Z))
(define (curry f)
  (lambda (x)
    (lambda (y) (f y x))))

