;; repeat-until: (X -> Bool) (X -> X) X -> X
(define (repeat-until done? step x)
  (cond [(done? x) x]
        [else (repeat-until done? step (step x))]))

(check-expect (repeat-until even? add1 7) 8)
