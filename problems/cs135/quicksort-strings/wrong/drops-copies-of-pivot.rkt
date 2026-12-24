;; Splits into "before the pivot" and "after the pivot", so copies equal to the pivot vanish.
(define (quicksort-strings los)
  (cond [(empty? los) empty]
        [else
         (local [(define pivot (first los))]
           (append (quicksort-strings (filter (lambda (s) (string<? s pivot)) (rest los)))
                   (list pivot)
                   (quicksort-strings (filter (lambda (s) (string>? s pivot)) (rest los)))))]))

(check-expect (quicksort-strings empty) empty)
