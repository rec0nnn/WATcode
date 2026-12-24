;; Subtracts the lowest altitude from the highest, ignoring that the climb must go forwards.
(define (largest lon)
  (cond [(empty? (rest lon)) (first lon)]
        [else (max (first lon) (largest (rest lon)))]))

(define (smallest lon)
  (cond [(empty? (rest lon)) (first lon)]
        [else (min (first lon) (smallest (rest lon)))]))

(define (best-gain alts)
  (cond [(empty? alts) 0]
        [else (- (largest alts) (smallest alts))]))

(check-expect (best-gain empty) 0)
