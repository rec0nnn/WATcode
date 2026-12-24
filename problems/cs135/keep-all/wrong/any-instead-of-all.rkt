;; keep-all: (listof (X -> Bool)) (listof X) -> (listof X)
(define (keep-all preds lst)
  (filter (lambda (x) (ormap (lambda (p) (p x)) preds)) lst))

