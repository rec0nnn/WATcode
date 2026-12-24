;; Gets the comparison backwards: smallest count first.
(define (add-tag t counts)
  (cond [(empty? counts) (list (list t 1))]
        [(string=? t (first (first counts)))
         (cons (list t (+ 1 (second (first counts)))) (rest counts))]
        [else (cons (first counts) (add-tag t (rest counts)))]))

(define (tally tags)
  (cond [(empty? tags) empty]
        [else (add-tag (first tags) (tally (rest tags)))]))

(define (before? p q)
  (or (< (second p) (second q))
      (and (= (second p) (second q)) (string<? (first p) (first q)))))

(define (insert p sorted)
  (cond [(empty? sorted) (list p)]
        [(before? p (first sorted)) (cons p sorted)]
        [else (cons (first sorted) (insert p (rest sorted)))]))

(define (sort-counts loc)
  (cond [(empty? loc) empty]
        [else (insert (first loc) (sort-counts (rest loc)))]))

(define (tag-counts tags)
  (sort-counts (tally tags)))
