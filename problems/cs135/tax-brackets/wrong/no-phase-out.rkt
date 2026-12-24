;; Always takes off the full $15,000, ignoring the phase-out.
(define (band-part t low high)
  (max 0 (- (min t high) low)))

(define (bracket-tax t)
  (+ (* 0.10 (band-part t 0 40000))
     (* 0.20 (band-part t 40000 90000))
     (* 0.30 (band-part t 90000 150000))
     (* 0.40 (max 0 (- t 150000)))))

(define (income-tax income)
  (bracket-tax (max 0 (- income 15000))))
