;; quicksort-strings: (listof Str) -> (listof Str)
(define (quicksort-strings los)
  (cond [(empty? los) empty]
        [else
         (local [(define pivot (first los))]
           (append (quicksort-strings (filter (lambda (s) (string<? s pivot)) (rest los)))
                   (list pivot)
                   (quicksort-strings
                    (filter (lambda (s) (not (string<? s pivot))) (rest los)))))]))

(check-expect (quicksort-strings (list "pear" "apple" "fig" "apple"))
              (list "apple" "apple" "fig" "pear"))
(check-expect (quicksort-strings empty) empty)
