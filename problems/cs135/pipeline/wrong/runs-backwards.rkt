;; pipeline: (listof (Any -> Any)) -> (Any -> Any)
(define (pipeline fs)
  (lambda (x) (foldr (lambda (f acc) (f acc)) x fs)))

