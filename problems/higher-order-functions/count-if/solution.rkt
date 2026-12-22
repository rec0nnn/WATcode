;; count-if: (X -> Bool) (listof X) -> Nat
(define (count-if p lst)
  (cond [(empty? lst) 0]
        [(p (first lst)) (+ 1 (count-if p (rest lst)))]
        [else (count-if p (rest lst))]))

(check-expect (count-if even? (list 1 2 3 4)) 2)
