;; Forgets the $18 daily cap.
(define (to-minutes t)
  (+ (* 60 (quotient t 100)) (remainder t 100)))

(define (charge-for m)
  (+ 4 (* 2.5 (- (ceiling (/ m 60)) 1))))

(define (parking-fee enter leave)
  (cond [(<= (- (to-minutes leave) (to-minutes enter)) 10) 0]
        [else (charge-for (- (to-minutes leave) (to-minutes enter)))]))
