;; Subtracts the lowest price from the highest, ignoring that the sale must come after the
;; purchase.
(define (largest lon)
  (cond [(empty? (rest lon)) (first lon)]
        [else (max (first lon) (largest (rest lon)))]))

(define (smallest lon)
  (cond [(empty? (rest lon)) (first lon)]
        [else (min (first lon) (smallest (rest lon)))]))

(define (best-gain prices)
  (cond [(empty? prices) 0]
        [else (- (largest prices) (smallest prices))]))

(check-expect (best-gain empty) 0)
