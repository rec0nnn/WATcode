;; (best-so-far lon) produces the running maximum of lon.
;; best-so-far: (listof Num) -> (listof Num)
(define (best-so-far lon)
  lon)

(check-expect (best-so-far empty) empty)
