;; spread: (listof Num) -> Num
(define (spread lon)
  (local [(define biggest (foldr max (first lon) lon))
          (define smallest (foldr min (first lon) lon))]
    (- biggest smallest)))

(check-expect (spread (list 4 9 1 7)) 8)
