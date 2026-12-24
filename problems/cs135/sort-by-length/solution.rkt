;; sort-by-length: (listof Str) -> (listof Str)
(define (sort-by-length los)
  (sort los (lambda (a b) (< (string-length a) (string-length b)))))

(check-expect (sort-by-length (list "ccc" "a" "bb")) (list "a" "bb" "ccc"))
