(define (binary-string n)
  (cond [(< n 2) (number->string n)]
        [else (string-append (number->string (remainder n 2))
                             (binary-string (quotient n 2)))]))
