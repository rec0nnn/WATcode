;; (sort-by-length los) produces los sorted from shortest to longest.
;; sort-by-length: (listof Str) -> (listof Str)
(define (sort-by-length los)
  los)

(check-expect (sort-by-length empty) empty)
