;; A Stock is a (listof (list Str Int)), items in strictly increasing alphabetical order,
;;   no count 0.

;; (merge-stock a b) produces the combined stock of a and b, adding the counts of shared items
;;   and leaving out items whose total is 0.
;; merge-stock: Stock Stock -> Stock
(define (merge-stock a b)
  empty)

(check-expect (merge-stock empty empty) empty)
