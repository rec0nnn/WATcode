;; pipeline: (listof (Any -> Any)) -> (Any -> Any)
(define (pipeline fs)
  (lambda (x) (foldl (lambda (f acc) (f acc)) x fs)))

(check-expect ((pipeline empty) 5) 5)
(check-expect ((pipeline (list add1 sqr)) 3) 16)
