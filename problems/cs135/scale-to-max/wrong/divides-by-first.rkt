(define (scale-to-max nums)
  (cond [(empty? nums) empty]
        [else
         (local [(define biggest (first nums))
                 (define (scale x) (/ x biggest))]
           (map scale nums))]))
