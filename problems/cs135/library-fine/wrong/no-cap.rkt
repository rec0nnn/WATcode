(define-struct loan (title days-late))
(define (fine l)
  (cond [(<= (loan-days-late l) 0) 0]
        [else (* 25 (loan-days-late l))]))
