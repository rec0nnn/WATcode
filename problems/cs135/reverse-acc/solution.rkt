;; (rev-onto lst acc) produces the elements of lst in the opposite order, followed by acc.
;; rev-onto: (listof Any) (listof Any) -> (listof Any)
(define (rev-onto lst acc)
  (cond [(empty? lst) acc]
        [else (rev-onto (rest lst) (cons (first lst) acc))]))

;; rev: (listof Any) -> (listof Any)
(define (rev lst)
  (rev-onto lst empty))

(check-expect (rev-onto (list 1 2) (list 9)) (list 2 1 9))
(check-expect (rev empty) empty)
(check-expect (rev (list 1 2 3)) (list 3 2 1))
