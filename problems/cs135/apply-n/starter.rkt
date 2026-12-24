;; (apply-n f n x) applies f to x, n times.
;; apply-n: (X -> X) Nat X -> X
(define (apply-n f n x)
  x)

(check-expect (apply-n add1 0 10) 10)
