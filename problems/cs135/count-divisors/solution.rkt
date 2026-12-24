;; (count-from d n) counts the divisors of n among d, d+1, ..., n.
;; count-from: Nat Nat -> Nat
(define (count-from d n)
  (cond [(> d n) 0]
        [(= 0 (remainder n d)) (+ 1 (count-from (+ d 1) n))]
        [else (count-from (+ d 1) n)]))

;; count-divisors: Nat -> Nat
(define (count-divisors n)
  (count-from 1 n))

(check-expect (count-divisors 12) 6)
