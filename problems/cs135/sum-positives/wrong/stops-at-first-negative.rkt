(define (sum-positives lon)
  (cond [(empty? lon) 0]
        [(> (first lon) 0) (+ (first lon) (sum-positives (rest lon)))]
        [else 0]))
