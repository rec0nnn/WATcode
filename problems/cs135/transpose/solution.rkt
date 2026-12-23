;; (firsts grid) produces the first item of every row of grid.
;; firsts: (listof (listof Num)) -> (listof Num)
(define (firsts grid)
  (cond [(empty? grid) empty]
        [else (cons (first (first grid)) (firsts (rest grid)))]))

;; (rests grid) produces every row of grid without its first item.
;; rests: (listof (listof Num)) -> (listof (listof Num))
(define (rests grid)
  (cond [(empty? grid) empty]
        [else (cons (rest (first grid)) (rests (rest grid)))]))

;; transpose: (listof (listof Num)) -> (listof (listof Num))
(define (transpose grid)
  (cond [(empty? grid) empty]
        [(empty? (first grid)) empty]
        [else (cons (firsts grid) (transpose (rests grid)))]))

(check-expect (transpose (list (list 1 2 3) (list 4 5 6)))
              (list (list 1 4) (list 2 5) (list 3 6)))
(check-expect (transpose empty) empty)
