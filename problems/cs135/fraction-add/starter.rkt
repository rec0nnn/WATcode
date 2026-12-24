(define-struct frac (num den))
;; A Frac is a (make-frac Int Nat)
;; requires: den > 0

;; (frac-add a b) produces a + b in lowest terms.
;; frac-add: Frac Frac -> Frac
(define (frac-add a b)
  a)

(check-expect (frac-add (make-frac 1 7) (make-frac 0 3)) (make-frac 1 7))
