;; (parking-fee enter leave) produces the charge in dollars for a visit from the
;; hhmm reading enter to the hhmm reading leave.
;; parking-fee: Nat Nat -> Num
;; requires: enter and leave are valid hhmm times, enter <= leave
(define (parking-fee enter leave)
  0)

(check-expect (parking-fee 1200 1205) 0)
