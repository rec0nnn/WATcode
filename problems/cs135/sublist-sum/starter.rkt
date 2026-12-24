;; (exact-ride? gaps d) produces true if some run of consecutive gaps adds up to d.
;; exact-ride?: (listof Nat) Nat -> Bool
;; requires: every gap > 0, d > 0
(define (exact-ride? gaps d)
  false)

(check-expect (exact-ride? empty 3) false)
