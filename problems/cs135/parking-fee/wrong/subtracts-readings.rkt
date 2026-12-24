;; Subtracts the hhmm readings directly, as if they were minutes.
(define (charge-for m)
  (min 18 (+ 4 (* 2.5 (- (ceiling (/ m 60)) 1)))))

(define (parking-fee enter leave)
  (cond [(<= (- leave enter) 10) 0]
        [else (charge-for (- leave enter))]))
