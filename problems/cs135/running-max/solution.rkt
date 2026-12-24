;; (best-from best lon) produces the running maximum of lon, given the best number before it.
;; best-from: Num (listof Num) -> (listof Num)
(define (best-from best lon)
  (cond [(empty? lon) empty]
        [else (cons (max best (first lon))
                    (best-from (max best (first lon)) (rest lon)))]))

;; best-so-far: (listof Num) -> (listof Num)
(define (best-so-far lon)
  (cond [(empty? lon) empty]
        [else (best-from (first lon) lon)]))

(check-expect (best-so-far (list 3 1 4 1 5)) (list 3 3 4 4 5))
