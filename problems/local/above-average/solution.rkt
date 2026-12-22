;; above-average: (listof Num) -> (listof Num)
(define (above-average lon)
  (cond [(empty? lon) empty]
        [else
         (local [(define average (/ (foldr + 0 lon) (length lon)))
                 (define (above? n) (> n average))]
           (filter above? lon))]))

(check-expect (above-average (list 1 5 3 7)) (list 5 7))
