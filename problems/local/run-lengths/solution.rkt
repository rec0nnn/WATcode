;; encode: (listof Str) -> (listof (list Str Nat))
(define (encode los)
  (cond [(empty? los) empty]
        [else
         (local [(define encoded-rest (encode (rest los)))
                 (define continues-run?
                   (and (cons? encoded-rest)
                        (string=? (first los) (first (first encoded-rest)))))]
           (cond [continues-run?
                  (cons (list (first los) (add1 (second (first encoded-rest))))
                        (rest encoded-rest))]
                 [else (cons (list (first los) 1) encoded-rest)]))]))

(check-expect (encode (list "a" "a" "b" "a")) (list (list "a" 2) (list "b" 1) (list "a" 1)))
