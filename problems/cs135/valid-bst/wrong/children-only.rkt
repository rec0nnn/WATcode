;; Compares each node only with its direct children, so a key deeper down on the wrong side of
;; an ancestor goes unnoticed.
(define-struct node (key left right))

(define (left-ok? t)
  (or (empty? (node-left t)) (< (node-key (node-left t)) (node-key t))))

(define (right-ok? t)
  (or (empty? (node-right t)) (> (node-key (node-right t)) (node-key t))))

(define (bst? t)
  (cond [(empty? t) true]
        [else (and (left-ok? t)
                   (right-ok? t)
                   (bst? (node-left t))
                   (bst? (node-right t)))]))

(check-expect (bst? empty) true)
