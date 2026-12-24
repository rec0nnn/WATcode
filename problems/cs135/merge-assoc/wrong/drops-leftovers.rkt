;; Stops as soon as one list runs out, losing whatever is left on the other.
(define (add-unless-zero item total stock)
  (cond [(= total 0) stock]
        [else (cons (list item total) stock)]))

(define (merge-stock a b)
  (cond [(empty? a) b]
        [(empty? b) empty]
        [(string=? (first (first a)) (first (first b)))
         (add-unless-zero (first (first a))
                          (+ (second (first a)) (second (first b)))
                          (merge-stock (rest a) (rest b)))]
        [(string<? (first (first a)) (first (first b)))
         (cons (first a) (merge-stock (rest a) b))]
        [else (cons (first b) (merge-stock a (rest b)))]))
