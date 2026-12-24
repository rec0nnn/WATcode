;; Uses foldl, which visits the items left to right, so consing builds both lists backwards.
(define (partition-by pred? lst)
  (foldl (lambda (x halves)
           (cond [(pred? x) (list (cons x (first halves)) (second halves))]
                 [else (list (first halves) (cons x (second halves)))]))
         (list empty empty)
         lst))

(check-expect (partition-by even? empty) (list empty empty))
