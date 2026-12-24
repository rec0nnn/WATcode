;; sum-odd-squares: (listof Int) -> Nat
(define (sum-odd-squares loi)
  (foldr + 0 (map sqr (filter odd? loi))))

(check-expect (sum-odd-squares (list 1 2 3 4)) 10)
