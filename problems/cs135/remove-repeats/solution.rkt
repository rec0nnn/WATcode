;; squash: (listof Num) -> (listof Num)
(define (squash lon)
  (cond [(empty? lon) empty]
        [(empty? (rest lon)) lon]
        [(= (first lon) (second lon)) (squash (rest lon))]
        [else (cons (first lon) (squash (rest lon)))]))

(check-expect (squash (list 1 1 2 2 2 1)) (list 1 2 1))
