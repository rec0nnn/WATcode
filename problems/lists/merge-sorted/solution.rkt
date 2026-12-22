;; merge: (listof Num) (listof Num) -> (listof Num)
(define (merge a b)
  (cond [(empty? a) b]
        [(empty? b) a]
        [(<= (first a) (first b)) (cons (first a) (merge (rest a) b))]
        [else (cons (first b) (merge a (rest b)))]))

(check-expect (merge (list 1 4 9) (list 2 3 10)) (list 1 2 3 4 9 10))
