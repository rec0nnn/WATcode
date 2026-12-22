;; (count-if p lst) produces how many elements of lst satisfy p.
;; count-if: (X -> Bool) (listof X) -> Nat
(define (count-if p lst)
  0)

(check-expect (count-if even? empty) 0)
