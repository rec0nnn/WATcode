;; A Matrix is a non-empty (listof (listof Num)): non-empty rows, all the same length.

;; (matrix-product a b) produces the product of a and b, or false if their sizes don't fit.
;; matrix-product: Matrix Matrix -> (anyof Matrix false)
(define (matrix-product a b)
  false)

(check-expect (matrix-product (list (list 1 2)) (list (list 1 2))) false)
