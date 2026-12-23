;; Forgets that n divides itself.
(define (count-from d n)
  (cond [(>= d n) 0]
        [(= 0 (remainder n d)) (+ 1 (count-from (+ d 1) n))]
        [else (count-from (+ d 1) n)]))
(define (count-divisors n)
  (count-from 1 n))
