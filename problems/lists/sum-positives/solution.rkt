;; sum-positives: (listof Num) -> Num
(define (sum-positives lon)
  (cond [(empty? lon) 0]
        [(> (first lon) 0) (+ (first lon) (sum-positives (rest lon)))]
        [else (sum-positives (rest lon))]))

(check-expect (sum-positives (list 3 -2 5 0)) 8)
