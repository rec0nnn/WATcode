;; Only considers selling the day after buying: the best rise between neighbouring days.
(define (best-gain prices)
  (cond [(empty? prices) 0]
        [(empty? (rest prices)) 0]
        [else (max (- (second prices) (first prices))
                   (best-gain (rest prices)))]))

(check-expect (best-gain empty) 0)
