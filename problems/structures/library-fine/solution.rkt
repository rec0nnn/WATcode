(define-struct loan (title days-late))
;; A Loan is a (make-loan Str Int)

;; fine: Loan -> Nat
(define (fine l)
  (cond [(<= (loan-days-late l) 0) 0]
        [else (min 500 (* 25 (loan-days-late l)))]))

(check-expect (fine (make-loan "Dune" 0)) 0)
(check-expect (fine (make-loan "Emma" 4)) 100)
