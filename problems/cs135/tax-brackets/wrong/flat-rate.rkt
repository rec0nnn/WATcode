;; Taxes the whole taxable income at the rate of the band it ends in.
(define (exemption-for income)
  (cond [(<= income 100000) 15000]
        [else (max 0 (- 15000 (/ (- income 100000) 5)))]))

(define (bracket-tax t)
  (cond [(<= t 40000) (* 0.10 t)]
        [(<= t 90000) (* 0.20 t)]
        [(<= t 150000) (* 0.30 t)]
        [else (* 0.40 t)]))

(define (income-tax income)
  (bracket-tax (max 0 (- income (exemption-for income)))))
