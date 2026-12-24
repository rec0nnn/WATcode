;; A Matrix is a non-empty (listof (listof Num)): non-empty rows, all the same length.

;; (dot u v) produces the sum of the products of matching items of u and v.
;; dot: (listof Num) (listof Num) -> Num
;; requires: u and v have the same length
(define (dot u v)
  (cond [(empty? u) 0]
        [else (+ (* (first u) (first v)) (dot (rest u) (rest v)))]))

;; (firsts m) produces the first item of every row of m.
;; firsts: (listof (listof Num)) -> (listof Num)
(define (firsts m)
  (cond [(empty? m) empty]
        [else (cons (first (first m)) (firsts (rest m)))]))

;; (rests m) produces every row of m without its first item.
;; rests: (listof (listof Num)) -> (listof (listof Num))
(define (rests m)
  (cond [(empty? m) empty]
        [else (cons (rest (first m)) (rests (rest m)))]))

;; (columns m) produces the columns of m, each as a list.
;; columns: Matrix -> (listof (listof Num))
(define (columns m)
  (cond [(empty? (first m)) empty]
        [else (cons (firsts m) (columns (rests m)))]))

;; (row-times r cols) produces r dotted with each column in cols.
;; row-times: (listof Num) (listof (listof Num)) -> (listof Num)
(define (row-times r cols)
  (cond [(empty? cols) empty]
        [else (cons (dot r (first cols)) (row-times r (rest cols)))]))

;; (rows-times rows cols) produces one product row for each row in rows.
;; rows-times: (listof (listof Num)) (listof (listof Num)) -> (listof (listof Num))
(define (rows-times rows cols)
  (cond [(empty? rows) empty]
        [else (cons (row-times (first rows) cols) (rows-times (rest rows) cols))]))

;; matrix-product: Matrix Matrix -> (anyof Matrix false)
(define (matrix-product a b)
  (cond [(= (length (first a)) (length b)) (rows-times a (columns b))]
        [else false]))

(check-expect (matrix-product (list (list 1 2 3)) (list (list 4) (list 5) (list 6)))
              (list (list 32)))
(check-expect (matrix-product (list (list 1 2)) (list (list 1 2))) false)
