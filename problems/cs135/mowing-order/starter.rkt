;; (mow-order field) produces the plots of field in the order the mower mows them.
;; mow-order: (listof (listof Num)) -> (listof Num)
;; requires: every row of field has the same length, at least 1
(define (mow-order field)
  empty)

(check-expect (mow-order empty) empty)
