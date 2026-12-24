;; (partition-by pred? lst) produces (list passing failing): the items of lst for which pred?
;; is true, then those for which it is false, each in their original order.
;; partition-by: (X -> Bool) (listof X) -> (list (listof X) (listof X))
(define (partition-by pred? lst)
  (list lst empty))

(check-expect (partition-by even? empty) (list empty empty))
