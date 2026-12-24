;; A Count is a (list Str Nat): a tag and how many times it appears.

;; (add-tag t counts) produces counts with one more appearance of t.
;; add-tag: Str (listof Count) -> (listof Count)
(define (add-tag t counts)
  (cond [(empty? counts) (list (list t 1))]
        [(string=? t (first (first counts)))
         (cons (list t (+ 1 (second (first counts)))) (rest counts))]
        [else (cons (first counts) (add-tag t (rest counts)))]))

;; (tally tags) produces a Count for each different tag in tags, in no particular order.
;; tally: (listof Str) -> (listof Count)
(define (tally tags)
  (cond [(empty? tags) empty]
        [else (add-tag (first tags) (tally (rest tags)))]))

;; (before? p q) is true if p belongs before q: a larger count, or the same count and an
;;   alphabetically earlier tag.
;; before?: Count Count -> Bool
(define (before? p q)
  (or (> (second p) (second q))
      (and (= (second p) (second q)) (string<? (first p) (first q)))))

;; (insert p sorted) puts p into its place in sorted.
;; insert: Count (listof Count) -> (listof Count)
(define (insert p sorted)
  (cond [(empty? sorted) (list p)]
        [(before? p (first sorted)) (cons p sorted)]
        [else (cons (first sorted) (insert p (rest sorted)))]))

;; (sort-counts loc) produces loc ordered by before?.
;; sort-counts: (listof Count) -> (listof Count)
(define (sort-counts loc)
  (cond [(empty? loc) empty]
        [else (insert (first loc) (sort-counts (rest loc)))]))

;; tag-counts: (listof Str) -> (listof Count)
(define (tag-counts tags)
  (sort-counts (tally tags)))

(check-expect (tag-counts empty) empty)
(check-expect (tag-counts (list "sky" "dog" "sky" "cat" "dog" "ant"))
              (list (list "dog" 2) (list "sky" 2) (list "ant" 1) (list "cat" 1)))
