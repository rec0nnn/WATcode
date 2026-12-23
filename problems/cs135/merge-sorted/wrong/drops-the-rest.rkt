(define (merge a b)
  (cond [(empty? a) empty]
        [(empty? b) a]
        [(<= (first a) (first b)) (cons (first a) (merge (rest a) b))]
        [else (cons (first b) (merge a (rest b)))]))
