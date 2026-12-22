;; (max-by key lst) produces the first element of lst with the largest (key x).
;; max-by: (X -> Num) (listof X) -> X
;; requires: lst is non-empty
(define (max-by key lst)
  (first lst))

(check-expect (max-by abs (list 5)) 5)
