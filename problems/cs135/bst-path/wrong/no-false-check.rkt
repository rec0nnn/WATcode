(define-struct node (key left right))
(define (path-to k t)
  (cond [(empty? t) false]
        [(= k (node-key t)) empty]
        [(< k (node-key t)) (cons 'left (path-to k (node-left t)))]
        [else (cons 'right (path-to k (node-right t)))]))
