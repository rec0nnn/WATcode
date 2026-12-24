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

;; (transpose grid) produces the columns of grid, each as a list.
;; transpose: (listof (listof Num)) -> (listof (listof Num))
;; requires: grid is not empty
(define (transpose grid)
  (cond [(empty? (first grid)) empty]
        [else (cons (firsts grid) (transpose (rests grid)))]))

;; (turn grid) produces grid as the mower sees it after turning right: the last column,
;;   read top to bottom, becomes the first row.
;; turn: (listof (listof Num)) -> (listof (listof Num))
;; requires: grid is not empty
(define (turn grid)
  (reverse (transpose grid)))

;; mow-order: (listof (listof Num)) -> (listof Num)
(define (mow-order field)
  (cond [(empty? field) empty]
        [(empty? (rest field)) (first field)]
        [else (append (first field) (mow-order (turn (rest field))))]))

(check-expect (mow-order empty) empty)
(check-expect (mow-order (list (list 1 2) (list 3 4))) (list 1 2 4 3))
(check-expect (mow-order (list (list 1 2 3 4) (list 5 6 7 8) (list 9 10 11 12)))
              (list 1 2 3 4 8 12 11 10 9 5 6 7))
