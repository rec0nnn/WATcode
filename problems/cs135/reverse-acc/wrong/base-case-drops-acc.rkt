;; The base case produces empty, throwing away everything the accumulator collected.
(define (rev-onto lst acc)
  (cond [(empty? lst) empty]
        [else (rev-onto (rest lst) (cons (first lst) acc))]))

(define (rev lst)
  (rev-onto lst empty))
