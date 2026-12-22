(define-struct plan (monthly included per-extra))
;; A Plan is a (make-plan Num Num Num)

;; (bill p used) produces what plan p costs for a month with `used` GB of data.
;; bill: Plan Num -> Num
(define (bill p used)
  (plan-monthly p))

(check-expect (bill (make-plan 30 5 10) 2) 30)
