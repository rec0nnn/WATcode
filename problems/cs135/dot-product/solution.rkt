;; dot: (listof Num) (listof Num) -> Num
;; requires: a and b have the same length
(define (dot a b)
  (cond [(empty? a) 0]
        [else (+ (* (first a) (first b))
                 (dot (rest a) (rest b)))]))

(check-expect (dot empty empty) 0)
(check-expect (dot (list 1 2 3) (list 4 -5 6)) 12)
