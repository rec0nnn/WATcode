(define full-exemption 15000)
(define phase-out-start 100000)
(define phase-out-ratio 5)  ; the exemption drops $1 per $5 of income above phase-out-start

(define band-1-top 40000)
(define band-2-top 90000)
(define band-3-top 150000)
(define rate-1 0.10)
(define rate-2 0.20)
(define rate-3 0.30)
(define rate-4 0.40)

;; (income-tax income) produces the tax owed on a yearly income.
;; income-tax: Nat -> Num
(define (income-tax income)
  0)

(check-expect (income-tax 12000) 0)
