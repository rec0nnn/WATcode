(define (count-if p lst)
  (cond [(empty? lst) 0]
        [(p (first lst)) (count-if p (rest lst))]
        [else (+ 1 (count-if p (rest lst)))]))
