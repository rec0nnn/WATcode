(define-struct node (key left right))
(define (insert k t)
  (cond [(empty? t) (make-node k empty empty)]
        [(< k (node-key t))
         (make-node (node-key t) (insert k (node-left t)) (node-right t))]
        [else
         (make-node (node-key t) (node-left t) (insert k (node-right t)))]))
