;; (above-average lon) produces the elements of lon greater than its average.
;; above-average: (listof Num) -> (listof Num)
(define (above-average lon)
  lon)

(check-expect (above-average empty) empty)
