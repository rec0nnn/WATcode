;; binary-string: Nat -> Str
(define (binary-string n)
  (cond [(< n 2) (number->string n)]
        [else (string-append (binary-string (quotient n 2))
                             (number->string (remainder n 2)))]))

(check-expect (binary-string 6) "110")
