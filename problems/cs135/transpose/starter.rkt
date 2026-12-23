;; (transpose grid) produces the columns of grid, each as a list.
;; transpose: (listof (listof Num)) -> (listof (listof Num))
;; requires: every row of grid has the same length, at least 1
(define (transpose grid)
  grid)

(check-expect (transpose empty) empty)
