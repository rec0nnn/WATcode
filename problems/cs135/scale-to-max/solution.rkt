;; scale-to-max: (listof Num) -> (listof Num)
(define (scale-to-max nums)
  (cond [(empty? nums) empty]
        [else
         (local [(define biggest (foldr max (first nums) nums))
                 (define (scale x) (/ x biggest))]
           (map scale nums))]))

(check-expect (scale-to-max empty) empty)
(check-expect (scale-to-max (list 1 2 4)) (list 0.25 0.5 1))
