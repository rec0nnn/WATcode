;; Stops one pair early, so the last pair is never added.
(define (dot a b)
  (cond [(empty? a) 0]
        [(empty? (rest a)) 0]
        [else (+ (* (first a) (first b))
                 (dot (rest a) (rest b)))]))
