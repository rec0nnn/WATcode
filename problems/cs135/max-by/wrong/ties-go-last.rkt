;; max-by: (X -> Num) (listof X) -> X
(define (max-by key lst)
  (cond [(empty? (rest lst)) (first lst)]
        [else
         (local [(define best-of-rest (max-by key (rest lst)))]
           (cond [(> (key (first lst)) (key best-of-rest)) (first lst)]
                 [else best-of-rest]))]))

