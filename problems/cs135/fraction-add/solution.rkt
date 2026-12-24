(define-struct frac (num den))
;; A Frac is a (make-frac Int Nat)
;; requires: den > 0

;; (reduce n d) produces n/d in lowest terms.
;; reduce: Int Nat -> Frac
;; requires: d > 0
(define (reduce n d)
  (make-frac (/ n (gcd n d)) (/ d (gcd n d))))

;; frac-add: Frac Frac -> Frac
(define (frac-add a b)
  (reduce (+ (* (frac-num a) (frac-den b)) (* (frac-num b) (frac-den a)))
          (* (frac-den a) (frac-den b))))

(check-expect (frac-add (make-frac 1 6) (make-frac 1 3)) (make-frac 1 2))
(check-expect (frac-add (make-frac 1 4) (make-frac -1 4)) (make-frac 0 1))
