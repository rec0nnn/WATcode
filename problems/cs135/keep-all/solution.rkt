;; keep-all: (listof (X -> Bool)) (listof X) -> (listof X)
(define (keep-all preds lst)
  (filter (lambda (x) (andmap (lambda (p) (p x)) preds)) lst))

(check-expect (keep-all (list even? positive?) (list -2 -1 0 1 2 4)) (list 2 4))
