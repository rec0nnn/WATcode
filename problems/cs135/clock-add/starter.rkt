(define-struct clock (hours minutes))
;; A Clock is a (make-clock Nat Nat)

;; (add-minutes c m) produces the time m minutes after c.
;; add-minutes: Clock Nat -> Clock
(define (add-minutes c m)
  c)

(check-expect (add-minutes (make-clock 9 30) 0) (make-clock 9 30))
