;; Only considers rising to the next point: the best rise between neighbouring points.
(define (best-gain alts)
  (cond [(empty? alts) 0]
        [(empty? (rest alts)) 0]
        [else (max (- (second alts) (first alts))
                   (best-gain (rest alts)))]))

(check-expect (best-gain empty) 0)
