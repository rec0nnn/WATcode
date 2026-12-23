;; partition-by: (X -> Bool) (listof X) -> (list (listof X) (listof X))
(define (partition-by pred? lst)
  (foldr (lambda (x halves)
           (cond [(pred? x) (list (cons x (first halves)) (second halves))]
                 [else (list (first halves) (cons x (second halves)))]))
         (list empty empty)
         lst))

(check-expect (partition-by even? (list 1 2 3 4 5)) (list (list 2 4) (list 1 3 5)))
(check-expect (partition-by even? empty) (list empty empty))
