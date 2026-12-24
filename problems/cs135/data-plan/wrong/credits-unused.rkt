(define-struct plan (monthly included per-extra))
(define (bill p used)
  (+ (plan-monthly p)
     (* (plan-per-extra p) (- used (plan-included p)))))
