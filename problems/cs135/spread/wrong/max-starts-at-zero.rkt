(define (spread lon)
  (local [(define biggest (foldr max 0 lon))
          (define smallest (foldr min (first lon) lon))]
    (- biggest smallest)))
