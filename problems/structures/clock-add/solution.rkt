(define-struct clock (hours minutes))

;; add-minutes: Clock Nat -> Clock
(define (add-minutes c m)
  (make-clock (quotient (total c m) 60) (remainder (total c m) 60)))

;; (total c m) produces the minutes since midnight, m minutes after c, wrapped to one day.
;; total: Clock Nat -> Nat
(define (total c m)
  (remainder (+ (* 60 (clock-hours c)) (clock-minutes c) m) 1440))

(check-expect (add-minutes (make-clock 9 30) 45) (make-clock 10 15))
