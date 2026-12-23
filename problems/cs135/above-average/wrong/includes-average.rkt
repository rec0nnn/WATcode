;; above-average: (listof Num) -> (listof Num)
(define (above-average lon)
  (cond [(empty? lon) empty]
        [else
         (local [(define average (/ (foldr + 0 lon) (length lon)))
                 (define (above? n) (>= n average))]
           (filter above? lon))]))

