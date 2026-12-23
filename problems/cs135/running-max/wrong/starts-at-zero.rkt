(define (best-from best lon)
  (cond [(empty? lon) empty]
        [else (cons (max best (first lon))
                    (best-from (max best (first lon)) (rest lon)))]))
(define (best-so-far lon)
  (best-from 0 lon))
