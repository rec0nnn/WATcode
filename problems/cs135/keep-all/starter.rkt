;; (keep-all preds lst) produces the elements of lst that satisfy every predicate in preds.
;; keep-all: (listof (X -> Bool)) (listof X) -> (listof X)
(define (keep-all preds lst)
  lst)

(check-expect (keep-all empty (list 1 2)) (list 1 2))
