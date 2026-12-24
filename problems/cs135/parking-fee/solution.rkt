(define grace-minutes 10)
(define first-hour-rate 4)
(define extra-hour-rate 2.5)
(define daily-cap 18)

;; (to-minutes t) produces the minutes since midnight of the hhmm reading t.
;; to-minutes: Nat -> Nat
(define (to-minutes t)
  (+ (* 60 (quotient t 100)) (remainder t 100)))

;; (charge-for m) produces the charge for a stay of m minutes, past the grace period.
;; charge-for: Nat -> Num
;; requires: m > grace-minutes
(define (charge-for m)
  (min daily-cap
       (+ first-hour-rate (* extra-hour-rate (- (ceiling (/ m 60)) 1)))))

;; parking-fee: Nat Nat -> Num
(define (parking-fee enter leave)
  (cond [(<= (- (to-minutes leave) (to-minutes enter)) grace-minutes) 0]
        [else (charge-for (- (to-minutes leave) (to-minutes enter)))]))

(check-expect (to-minutes 945) 585)
(check-expect (parking-fee 945 1310) 11.5)
(check-expect (parking-fee 1200 1210) 0)
(check-expect (parking-fee 0 2359) 18)
