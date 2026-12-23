(define-struct node (key left right))
(define (height t)
  (cond [(empty? t) 0]
        [else (+ 1 (height (node-left t)))]))
