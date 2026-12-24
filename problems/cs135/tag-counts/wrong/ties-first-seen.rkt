;; Sorts by count only, so tied tags stay in the order they were first seen instead of
;; alphabetical order.
(define (add-tag t counts)
  (cond [(empty? counts) (list (list t 1))]
        [(string=? t (first (first counts)))
         (cons (list t (+ 1 (second (first counts)))) (rest counts))]
        [else (cons (first counts) (add-tag t (rest counts)))]))

;; counts kept in first-seen order
(define (tally-from tags counts)
  (cond [(empty? tags) counts]
        [else (tally-from (rest tags) (add-tag (first tags) counts))]))

(define (insert p sorted)
  (cond [(empty? sorted) (list p)]
        [(> (second p) (second (first sorted))) (cons p sorted)]
        [(= (second p) (second (first sorted))) (cons p sorted)]
        [else (cons (first sorted) (insert p (rest sorted)))]))

(define (sort-counts loc)
  (cond [(empty? loc) empty]
        [else (insert (first loc) (sort-counts (rest loc)))]))

(define (tag-counts tags)
  (sort-counts (tally-from tags empty)))
