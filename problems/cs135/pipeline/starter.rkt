;; (pipeline fs) produces a function that applies each function in fs, in
;;   order, starting with the first.
;; pipeline: (listof (Any -> Any)) -> (Any -> Any)
(define (pipeline fs)
  (lambda (x) x))

(check-expect ((pipeline empty) 5) 5)
