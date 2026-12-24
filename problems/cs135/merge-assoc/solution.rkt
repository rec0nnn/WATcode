;; A Stock is a (listof (list Str Int)), items in strictly increasing alphabetical order,
;;   no count 0.

;; (add-unless-zero item total stock) puts (list item total) in front of stock, unless
;;   total is 0.
;; add-unless-zero: Str Int Stock -> Stock
(define (add-unless-zero item total stock)
  (cond [(= total 0) stock]
        [else (cons (list item total) stock)]))

;; merge-stock: Stock Stock -> Stock
(define (merge-stock a b)
  (cond [(empty? a) b]
        [(empty? b) a]
        [(string=? (first (first a)) (first (first b)))
         (add-unless-zero (first (first a))
                          (+ (second (first a)) (second (first b)))
                          (merge-stock (rest a) (rest b)))]
        [(string<? (first (first a)) (first (first b)))
         (cons (first a) (merge-stock (rest a) b))]
        [else (cons (first b) (merge-stock a (rest b)))]))

(check-expect (merge-stock empty empty) empty)
(check-expect (merge-stock (list (list "bolt" 4) (list "nut" 10) (list "washer" 2))
                           (list (list "clamp" 1) (list "nut" -10) (list "washer" 3)))
              (list (list "bolt" 4) (list "clamp" 1) (list "washer" 5)))
