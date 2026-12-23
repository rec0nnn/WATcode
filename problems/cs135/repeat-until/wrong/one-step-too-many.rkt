;; repeat-until: (X -> Bool) (X -> X) X -> X
(define (repeat-until done? step x)
  (cond [(done? x) (step x)]
        [else (repeat-until done? step (step x))]))

