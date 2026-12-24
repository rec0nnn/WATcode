(define-struct node (key left right))
;; A BT is one of:
;; * empty
;; * (make-node Num BT BT)

;; (above? k lo) produces true if k > lo, or if lo is false (no lower limit).
;; above?: Num (anyof Num false) -> Bool
(define (above? k lo)
  (or (false? lo) (> k lo)))

;; (below? k hi) produces true if k < hi, or if hi is false (no upper limit).
;; below?: Num (anyof Num false) -> Bool
(define (below? k hi)
  (or (false? hi) (< k hi)))

;; (within? t lo hi) produces true if t is a BST whose keys all lie strictly between lo and hi.
;; within?: BT (anyof Num false) (anyof Num false) -> Bool
(define (within? t lo hi)
  (cond [(empty? t) true]
        [else (and (above? (node-key t) lo)
                   (below? (node-key t) hi)
                   (within? (node-left t) lo (node-key t))
                   (within? (node-right t) (node-key t) hi))]))

;; bst?: BT -> Bool
(define (bst? t)
  (within? t false false))

(check-expect (bst? empty) true)
(check-expect (bst? (make-node 10 (make-node 5 empty (make-node 12 empty empty)) empty)) false)
