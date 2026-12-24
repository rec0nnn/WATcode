(define full-exemption 15000)
(define phase-out-start 100000)
(define phase-out-ratio 5)

(define band-1-top 40000)
(define band-2-top 90000)
(define band-3-top 150000)
(define rate-1 0.10)
(define rate-2 0.20)
(define rate-3 0.30)
(define rate-4 0.40)

;; (exemption-for income) produces the exemption for a yearly income.
;; exemption-for: Nat -> Num
(define (exemption-for income)
  (cond [(<= income phase-out-start) full-exemption]
        [else (max 0 (- full-exemption
                        (/ (- income phase-out-start) phase-out-ratio)))]))

;; (band-part t low high) produces how much of the taxable income t falls between low and high.
;; band-part: Num Num Num -> Num
(define (band-part t low high)
  (max 0 (- (min t high) low)))

;; (bracket-tax t) produces the tax on a taxable income t.
;; bracket-tax: Num -> Num
(define (bracket-tax t)
  (+ (* rate-1 (band-part t 0 band-1-top))
     (* rate-2 (band-part t band-1-top band-2-top))
     (* rate-3 (band-part t band-2-top band-3-top))
     (* rate-4 (max 0 (- t band-3-top)))))

;; income-tax: Nat -> Num
(define (income-tax income)
  (bracket-tax (max 0 (- income (exemption-for income)))))

(check-expect (exemption-for 130000) 9000)
(check-expect (band-part 55000 40000 90000) 15000)
(check-expect (income-tax 70000) 7000)
(check-expect (income-tax 12000) 0)
(check-expect (income-tax 200000) 52000)
