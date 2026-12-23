(define-struct node (key left right))
(define (count-in-range lo hi t)
  (cond [(empty? t) 0]
        [(<= (node-key t) lo) (count-in-range lo hi (node-right t))]
        [(>= (node-key t) hi) (count-in-range lo hi (node-left t))]
        [else (+ 1
                 (count-in-range lo hi (node-left t))
                 (count-in-range lo hi (node-right t)))]))
