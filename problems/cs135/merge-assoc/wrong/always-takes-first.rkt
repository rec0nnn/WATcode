;; When the two items differ, always takes the first list's item, so the result can fall out
;; of alphabetical order and miss shared items further down.
(define (add-unless-zero item total stock)
  (cond [(= total 0) stock]
        [else (cons (list item total) stock)]))

(define (merge-stock a b)
  (cond [(empty? a) b]
        [(empty? b) a]
        [(string=? (first (first a)) (first (first b)))
         (add-unless-zero (first (first a))
                          (+ (second (first a)) (second (first b)))
                          (merge-stock (rest a) (rest b)))]
        [else (cons (first a) (merge-stock (rest a) b))]))
