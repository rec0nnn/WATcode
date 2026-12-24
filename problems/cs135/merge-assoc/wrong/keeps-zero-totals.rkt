;; Adds the counts of shared items but keeps an item whose total is 0.
(define (merge-stock a b)
  (cond [(empty? a) b]
        [(empty? b) a]
        [(string=? (first (first a)) (first (first b)))
         (cons (list (first (first a)) (+ (second (first a)) (second (first b))))
               (merge-stock (rest a) (rest b)))]
        [(string<? (first (first a)) (first (first b)))
         (cons (first a) (merge-stock (rest a) b))]
        [else (cons (first b) (merge-stock a (rest b)))]))
