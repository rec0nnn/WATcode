(define-struct node (key left right))
(define (path-to k t)
  (cond [(empty? t) false]
        [(<= k (node-key t)) (extend 'left (path-to k (node-left t)))]
        [(= k (node-key t)) empty]
        [else (extend 'right (path-to k (node-right t)))]))
(define (extend dir path)
  (local [(define found? (not (false? path)))]
    (cond [found? (cons dir path)]
          [else false])))
