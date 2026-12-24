;; Conses onto the recursive result instead of onto the accumulator, so the order is kept.
(define (rev-onto lst acc)
  (cond [(empty? lst) acc]
        [else (cons (first lst) (rev-onto (rest lst) acc))]))

(define (rev lst)
  (rev-onto lst empty))
