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
                        encoded-rest)]
                 [else (cons (list (first los) 1) encoded-rest)]))]))

