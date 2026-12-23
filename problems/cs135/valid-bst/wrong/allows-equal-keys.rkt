;; Uses the right bounds but compares with >= and <=, so a key equal to an ancestor's passes.
(define-struct node (key left right))

(define (above? k lo)
  (or (false? lo) (>= k lo)))

(define (below? k hi)
  (or (false? hi) (<= k hi)))

(define (within? t lo hi)
  (cond [(empty? t) true]
        [else (and (above? (node-key t) lo)
                   (below? (node-key t) hi)
                   (within? (node-left t) lo (node-key t))
                   (within? (node-right t) (node-key t) hi))]))

(define (bst? t)
  (within? t false false))

(check-expect (bst? empty) true)
