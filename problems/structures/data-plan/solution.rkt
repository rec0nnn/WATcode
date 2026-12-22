(define-struct plan (monthly included per-extra))

;; bill: Plan Num -> Num
(define (bill p used)
  (+ (plan-monthly p)
     (* (plan-per-extra p) (max 0 (- used (plan-included p))))))

(check-expect (bill (make-plan 30 5 10) 7) 50)
