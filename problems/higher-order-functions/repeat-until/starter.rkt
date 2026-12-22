;; (repeat-until done? step x) applies step to x until the result satisfies done?.
;; repeat-until: (X -> Bool) (X -> X) X -> X
(define (repeat-until done? step x)
  x)

(check-expect (repeat-until odd? add1 3) 3)
