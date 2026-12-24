;; Mows one whole ring at a time (top, right side, bottom, left side), but a ring that is a
;; single row or column gets mowed twice: the bottom or left side repeats it.
(define (last-of lst)
  (cond [(empty? (rest lst)) (first lst)]
        [else (last-of (rest lst))]))

(define (but-last lst)
  (cond [(empty? (rest lst)) empty]
        [else (cons (first lst) (but-last (rest lst)))]))

(define (firsts grid)
  (cond [(empty? grid) empty]
        [else (cons (first (first grid)) (firsts (rest grid)))]))

(define (lasts grid)
  (cond [(empty? grid) empty]
        [else (cons (last-of (first grid)) (lasts (rest grid)))]))

;; the rows between the first and the last
(define (middle grid)
  (cond [(empty? (rest grid)) empty]
        [else (but-last (rest grid))]))

(define (strip-row r)
  (cond [(empty? (rest r)) empty]
        [else (but-last (rest r))]))

;; every row without its first and last item
(define (strip grid)
  (cond [(empty? grid) empty]
        [else (cons (strip-row (first grid)) (strip (rest grid)))]))

(define (mow-order field)
  (cond [(empty? field) empty]
        [(empty? (first field)) empty]
        [else (append (first field)
                      (lasts (rest field))
                      (reverse (but-last (last-of field)))
                      (reverse (firsts (middle field)))
                      (mow-order (strip (middle field))))]))
