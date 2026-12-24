(define-struct loan (title days-late))
;; A Loan is a (make-loan Str Int)
;; days-late is negative if the book came back early.

;; (fine l) produces the fine for loan l, in cents.
;; fine: Loan -> Nat
(define (fine l)
  0)

(check-expect (fine (make-loan "Dune" 0)) 0)
