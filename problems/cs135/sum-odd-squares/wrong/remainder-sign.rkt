;; remainder of a negative odd number is -1, so negative odds are dropped.
(define (odd-number? n) (= 1 (remainder n 2)))
(define (sum-odd-squares loi)
  (foldr + 0 (map sqr (filter odd-number? loi))))
